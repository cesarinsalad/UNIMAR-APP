import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { ConflictError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';
import type { Alerta } from '../domain/alerta';

/**
 * Caso de uso: resolver/cerrar una alerta activa antes de su expiración (solo ADMIN).
 * Retira de inmediato el banner y el modal bloqueante para todos los usuarios.
 */
export class ResolverAlerta {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string): Promise<Alerta> {
    if (claims.role !== 'ADMIN') {
      throw new ForbiddenError('Solo el administrador puede resolver alertas urgentes');
    }

    return this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.obtenerPorId(tx, id);
      if (!existente) {
        throw new NotFoundError('Alerta no encontrada');
      }
      if (existente.estado !== 'ACTIVA') {
        throw new ConflictError('La alerta ya no está activa');
      }

      const resuelta = await this.repo.resolver(tx, id, claims.sub);
      if (!resuelta) {
        throw new ConflictError('La alerta ya no está activa');
      }
      return resuelta;
    });
  }
}
