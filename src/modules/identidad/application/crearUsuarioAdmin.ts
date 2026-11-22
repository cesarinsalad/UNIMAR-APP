import { BadRequestError, ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { normalizarCedula } from '../../../shared/validation/identidad';
import { validarPerfilesAsignacion } from '../domain/administracion';
import type {
  CrearUsuarioAdminInput,
  IAdminUsuariosRepository,
  UsuarioAdmin,
} from '../domain/ports';

/**
 * Caso de uso: pre-aprovisionar un usuario antes de su primer login
 * (solo ADMIN_SISTEMA), asignando uno o varios perfiles.
 */
export class CrearUsuarioAdmin {
  constructor(
    private readonly repo: IAdminUsuariosRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, input: CrearUsuarioAdminInput): Promise<UsuarioAdmin> {
    if (claims.role !== 'ADMIN_SISTEMA') {
      throw new ForbiddenError('Se requiere rol ADMIN_SISTEMA');
    }

    const cedula = normalizarCedula(input.cedula);
    const nombre = input.nombre.trim();
    const email = input.email.trim().toLowerCase();

    validarPerfilesAsignacion(input.perfiles);

    const decanatoIds = new Set<number>();
    for (const perfil of input.perfiles) {
      if (perfil.decanatoId !== null) {
        decanatoIds.add(perfil.decanatoId);
      }
    }

    return this.uow.runAs(claims, async (tx) => {
      for (const decanatoId of decanatoIds) {
        const existe = await this.repo.existeDecanato(tx, decanatoId);
        if (!existe) {
          throw new BadRequestError('El decanato seleccionado no existe');
        }
      }
      return this.repo.crearUsuario(tx, {
        cedula,
        nombre,
        email,
        perfiles: input.perfiles,
      });
    });
  }
}
