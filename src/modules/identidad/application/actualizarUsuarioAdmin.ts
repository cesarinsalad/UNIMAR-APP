import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { validarPerfilesAsignacion } from '../domain/administracion';
import type {
  ActualizarUsuarioAdminInput,
  IAdminUsuariosRepository,
  PerfilAsignacionInput,
  UsuarioAdmin,
} from '../domain/ports';

function mismosPerfiles(
  actuales: readonly PerfilAsignacionInput[],
  nuevos: readonly PerfilAsignacionInput[],
): boolean {
  if (actuales.length !== nuevos.length) return false;
  const mapa = new Map(actuales.map((p) => [p.rol, p]));
  for (const n of nuevos) {
    const a = mapa.get(n.rol);
    if (!a || a.decanatoId !== n.decanatoId || a.esPrincipal !== n.esPrincipal) {
      return false;
    }
  }
  return true;
}

/**
 * Caso de uso: actualizar perfiles (roles/decanatos/principal) o datos de
 * identidad de un usuario existente (solo ADMIN_SISTEMA), con protección
 * anti-autodegradación y preservación de al menos un ADMIN_SISTEMA activo.
 */
export class ActualizarUsuarioAdmin {
  constructor(
    private readonly repo: IAdminUsuariosRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(
    claims: Claims,
    usuarioId: string,
    input: ActualizarUsuarioAdminInput,
  ): Promise<UsuarioAdmin> {
    if (claims.role !== 'ADMIN_SISTEMA') {
      throw new ForbiddenError('Se requiere rol ADMIN_SISTEMA');
    }

    return this.uow.runAs(claims, async (tx) => {
      const actual = await this.repo.obtenerUsuarioPorId(tx, usuarioId);
      if (!actual) {
        throw new NotFoundError('Usuario no encontrado');
      }

      const perfilesActuales: PerfilAsignacionInput[] =
        actual.perfiles.length > 0
          ? actual.perfiles.map((p) => ({
              rol: p.rol,
              decanatoId: p.decanatoId,
              esPrincipal: p.esPrincipal,
            }))
          : [{ rol: actual.rol, decanatoId: actual.decanatoId, esPrincipal: true }];

      const nuevosPerfiles = input.perfiles ?? perfilesActuales;

      if (usuarioId === claims.sub && !mismosPerfiles(perfilesActuales, nuevosPerfiles)) {
        throw new ForbiddenError(
          'No puedes cambiar tu propio rol de administrador del sistema',
        );
      }

      validarPerfilesAsignacion(nuevosPerfiles);

      const teniaAdminSistema = perfilesActuales.some((p) => p.rol === 'ADMIN_SISTEMA');
      const tendraAdminSistema = nuevosPerfiles.some((p) => p.rol === 'ADMIN_SISTEMA');

      if (teniaAdminSistema && !tendraAdminSistema) {
        const totalAdmins = await this.repo.contarUsuariosPorRol(tx, 'ADMIN_SISTEMA');
        if (totalAdmins <= 1) {
          throw new ConflictError(
            'Debe existir al menos un administrador del sistema activo',
          );
        }
      }

      const decanatoIds = new Set<number>();
      for (const perfil of nuevosPerfiles) {
        if (perfil.decanatoId !== null) {
          decanatoIds.add(perfil.decanatoId);
        }
      }
      for (const decanatoId of decanatoIds) {
        const existe = await this.repo.existeDecanato(tx, decanatoId);
        if (!existe) {
          throw new BadRequestError('El decanato seleccionado no existe');
        }
      }

      const nuevoNombre = input.nombre !== undefined ? input.nombre.trim() : actual.nombre;
      const emailLimpio = input.email?.trim();
      const nuevoEmail =
        input.email !== undefined
          ? emailLimpio
            ? emailLimpio.toLowerCase()
            : null
          : actual.email;

      return this.repo.actualizarUsuario(tx, usuarioId, {
        perfiles: nuevosPerfiles,
        nombre: nuevoNombre,
        email: nuevoEmail,
      });
    });
  }
}
