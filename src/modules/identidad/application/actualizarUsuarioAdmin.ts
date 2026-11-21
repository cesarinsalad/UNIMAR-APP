import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { requiereDecanato, validarAsignacionRolDecanato } from '../domain/administracion';
import type {
  ActualizarUsuarioAdminInput,
  IAdminUsuariosRepository,
  UsuarioAdmin,
} from '../domain/ports';

/**
 * Caso de uso: actualizar rol, decanato o datos de identidad de un usuario
 * existente (solo ADMIN_SISTEMA), con protección anti-autodegradación y
 * preservación de al menos un ADMIN_SISTEMA activo.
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

      const nuevoRol = input.rol ?? actual.rol;
      const nuevoDecanatoId =
        input.decanatoId !== undefined
          ? input.decanatoId
          : nuevoRol !== actual.rol && !requiereDecanato(nuevoRol)
            ? null
            : actual.decanatoId;

      if (usuarioId === claims.sub && nuevoRol !== actual.rol) {
        throw new ForbiddenError(
          'No puedes cambiar tu propio rol de administrador del sistema',
        );
      }

      if (actual.rol === 'ADMIN_SISTEMA' && nuevoRol !== 'ADMIN_SISTEMA') {
        const totalAdmins = await this.repo.contarUsuariosPorRol(tx, 'ADMIN_SISTEMA');
        if (totalAdmins <= 1) {
          throw new ConflictError(
            'Debe existir al menos un administrador del sistema activo',
          );
        }
      }

      validarAsignacionRolDecanato(nuevoRol, nuevoDecanatoId);

      if (nuevoDecanatoId !== null) {
        const existe = await this.repo.existeDecanato(tx, nuevoDecanatoId);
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
        rol: nuevoRol,
        decanatoId: nuevoDecanatoId,
        nombre: nuevoNombre,
        email: nuevoEmail,
      });
    });
  }
}
