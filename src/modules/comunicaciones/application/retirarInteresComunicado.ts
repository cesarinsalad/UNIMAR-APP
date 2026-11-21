import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';

/**
 * Caso de uso: retirar la confirmación de interés del propio usuario.
 *
 * Idempotente: si no había confirmación, el DELETE no afecta filas y la
 * respuesta sigue siendo 204. La RLS de DELETE solo permite la fila propia.
 */
export class RetirarInteresComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string): Promise<void> {
    await this.uow.runAs(claims, async (tx) => {
      const comunicado = await this.repo.buscarPorId(tx, id);
      if (!comunicado) throw new NotFoundError('Comunicado no encontrado');

      await this.repo.retirarInteres(tx, comunicado.id, claims.sub);
    });
  }
}
