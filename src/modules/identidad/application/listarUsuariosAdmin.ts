import { ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type {
  FiltroUsuariosAdmin,
  IAdminUsuariosRepository,
  ListaUsuariosAdmin,
} from '../domain/ports';

/**
 * Caso de uso: listar y filtrar usuarios del sistema (solo ADMIN_SISTEMA).
 */
export class ListarUsuariosAdmin {
  constructor(
    private readonly repo: IAdminUsuariosRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, filtro: FiltroUsuariosAdmin): Promise<ListaUsuariosAdmin> {
    if (claims.role !== 'ADMIN_SISTEMA') {
      throw new ForbiddenError('Se requiere rol ADMIN_SISTEMA');
    }
    return this.uow.runAs(claims, (tx) => this.repo.listarUsuarios(tx, filtro));
  }
}
