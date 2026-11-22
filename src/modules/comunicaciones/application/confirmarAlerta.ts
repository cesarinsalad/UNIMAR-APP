import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { NotFoundError } from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';

/**
 * Caso de uso: confirmar lectura ("Entendido") de una alerta activa.
 * Idempotente por usuario y alerta; falla con 404 si ya no está vigente.
 */
export class ConfirmarAlerta {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string): Promise<{ confirmada: boolean }> {
    const confirmada = await this.uow.runAs(claims, (tx) =>
      this.repo.confirmar(tx, id, claims.sub),
    );
    if (!confirmada) {
      throw new NotFoundError('Alerta activa no encontrada');
    }
    return { confirmada: true };
  }
}
