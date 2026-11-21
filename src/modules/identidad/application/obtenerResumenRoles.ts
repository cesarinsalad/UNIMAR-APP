import { ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IAdminUsuariosRepository, ResumenRolesAdmin } from '../domain/ports';

/**
 * Caso de uso: obtener conteos de usuarios agrupados por rol (solo ADMIN_SISTEMA).
 */
export class ObtenerResumenRoles {
  constructor(
    private readonly repo: IAdminUsuariosRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims): Promise<ResumenRolesAdmin> {
    if (claims.role !== 'ADMIN_SISTEMA') {
      throw new ForbiddenError('Se requiere rol ADMIN_SISTEMA');
    }
    const porRol = await this.uow.runAs(claims, (tx) => this.repo.contarPorRol(tx));
    const totalUsuarios = porRol.reduce((acum, item) => acum + item.total, 0);
    return { totalUsuarios, porRol };
  }
}
