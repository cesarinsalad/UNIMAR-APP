import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Carrera } from '../domain/carrera';
import type { ICarreraRepository } from '../domain/ports';

/**
 * Caso de uso: listar el catálogo de carreras para los selectores de
 * segmentación (Nivel 2 en comunicados y avisos).
 */
export class ListarCarreras {
  constructor(
    private readonly repo: ICarreraRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, decanatoId?: number): Promise<Carrera[]> {
    return this.uow.runAs(claims, async (tx) => this.repo.listar(tx, decanatoId));
  }
}
