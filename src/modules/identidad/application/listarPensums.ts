import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Pensum } from '../domain/pensum';
import type { IPensumRepository } from '../domain/ports';

/**
 * Caso de uso: listar el catálogo de pensums para los selectores de
 * segmentación. El filtro por carrera es opcional; la app móvil descarga el
 * catálogo completo (17 filas) y agrupa por carrera en cliente.
 */
export class ListarPensums {
  constructor(
    private readonly repo: IPensumRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, carreraId?: number): Promise<Pensum[]> {
    return this.uow.runAs(claims, async (tx) => this.repo.listar(tx, carreraId));
  }
}
