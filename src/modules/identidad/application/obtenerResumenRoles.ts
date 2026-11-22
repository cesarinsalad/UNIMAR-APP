import { ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IAdminUsuariosRepository, ResumenRolesAdmin } from '../domain/ports';

/**
 * Caso de uso: obtener conteos de personas únicas y usuarios agrupados por rol
 * (solo ADMIN_SISTEMA). Con roles mixtos, `totalUsuarios` cuenta personas y
 * `porRol` refleja cuántas personas poseen cada rol.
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
    return this.uow.runAs(claims, async (tx) => {
      const [porRol, totalUsuarios] = await Promise.all([
        this.repo.contarPorRol(tx),
        this.repo.contarTotalUsuarios(tx),
      ]);
      return { totalUsuarios, porRol };
    });
  }
}
