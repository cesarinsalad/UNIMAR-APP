import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { ForbiddenError } from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';
import type { Alerta } from '../domain/alerta';

/**
 * Caso de uso: historial completo y métricas agregadas de alertas (solo ADMIN).
 * Devuelve activas primero y luego históricas ordenadas por emisión descendente.
 */
export class ListarAlertasHistorial {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(
    claims: Claims,
    filtro: { limit: number; offset: number },
  ): Promise<{ items: Alerta[]; total: number; audienciaTotal: number }> {
    if (claims.role !== 'ADMIN') {
      throw new ForbiddenError('Solo el administrador puede consultar el historial de alertas');
    }
    return this.uow.runAs(claims, (tx) => this.repo.listarHistorial(tx, filtro));
  }
}
