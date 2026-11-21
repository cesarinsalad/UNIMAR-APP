import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { BadRequestError, NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';

/**
 * Caso de uso: confirmar que un comunicado resultó interesante o relevante.
 *
 * Es una señal positiva, explícita y opcional — no un "like" ni un sistema
 * de reacciones. Reglas:
 *  - La visibilidad la decide RLS: si el comunicado no es visible para el
 *    usuario, `buscarPorId` devuelve `null` → 404.
 *  - Solo publicaciones PUBLICADAS: un borrador no se está leyendo.
 *  - El autor no se auto-confirma: contaminaría la métrica de lectores.
 *  - Idempotente: repetir la confirmación no es error (PK + ON CONFLICT).
 */
export class MarcarInteresComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string): Promise<void> {
    await this.uow.runAs(claims, async (tx) => {
      const comunicado = await this.repo.buscarPorId(tx, id);
      if (!comunicado) throw new NotFoundError('Comunicado no encontrado');
      if (comunicado.tipo === 'AVISO_DECANATO' && claims.role === 'ADMIN') {
        throw new NotFoundError('Comunicado no encontrado');
      }
      if (comunicado.estado !== 'PUBLICADO') {
        throw new BadRequestError('Solo se puede confirmar interés en publicaciones publicadas');
      }
      if (comunicado.autorId === claims.sub) {
        throw new BadRequestError('El autor no puede confirmar interés en su propio comunicado');
      }

      await this.repo.marcarInteres(tx, comunicado.id, claims.sub);
    });
  }
}
