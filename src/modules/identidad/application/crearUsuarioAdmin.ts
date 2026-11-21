import { BadRequestError, ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { validarAsignacionRolDecanato } from '../domain/administracion';
import type {
  CrearUsuarioAdminInput,
  IAdminUsuariosRepository,
  UsuarioAdmin,
} from '../domain/ports';

/**
 * Caso de uso: pre-aprovisionar un usuario antes de su primer login
 * (solo ADMIN_SISTEMA).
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

    const cedula = input.cedula.trim();
    const nombre = input.nombre.trim();
    const emailLimpio = input.email?.trim();
    const email = emailLimpio ? emailLimpio.toLowerCase() : null;

    validarAsignacionRolDecanato(input.rol, input.decanatoId);

    return this.uow.runAs(claims, async (tx) => {
      if (input.decanatoId !== null) {
        const existe = await this.repo.existeDecanato(tx, input.decanatoId);
        if (!existe) {
          throw new BadRequestError('El decanato seleccionado no existe');
        }
      }
      return this.repo.crearUsuario(tx, {
        cedula,
        nombre,
        email,
        rol: input.rol,
        decanatoId: input.decanatoId,
      });
    });
  }
}
