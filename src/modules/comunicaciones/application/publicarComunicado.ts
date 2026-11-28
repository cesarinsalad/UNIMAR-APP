import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { EventBus } from '../../../shared/kernel/eventos';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';
import {
  calcularExpiraAvisoAt,
  resolverExpiraAt,
  type Comunicado,
} from '../domain/comunicado';

/**
 * Caso de uso: publicación directa.
 *
 * El ADMIN puede publicar un comunicado normal desde BORRADOR, saltando la
 * revisión porque no tiene un aprobador superior. El autor COMUNICADOR solo
 * puede publicar directamente un AVISO_DECANATO de su propio decanato.
 *
 * Si se inyecta un `EventBus`, emite `COMUNICADO_PUBLICADO` igual que
 * `AprobarComunicado`; el push se ejecuta post-COMMIT (best-effort).
 */
export class PublicarComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
    private readonly eventos?: EventBus,
  ) {}

  async ejecutar(
    claims: Claims,
    id: string,
    input: { programadoPara?: string | null; expiraAt?: string | null },
  ): Promise<Comunicado> {
    if (claims.role !== 'ADMIN' && claims.role !== 'COMUNICADOR') {
      throw new ForbiddenError('No tienes permiso para publicar esta publicación');
    }

    const { comunicado, jobs } = await this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.buscarPorId(tx, id);
      if (!existente) {
        throw new NotFoundError('Comunicado no encontrado');
      }

      if (existente.estado !== 'BORRADOR') {
        throw new BadRequestError('Solo se puede publicar directamente desde BORRADOR');
      }

      const esAviso = existente.tipo === 'AVISO_DECANATO';
      if (esAviso) {
        if (
          claims.role !== 'COMUNICADOR' ||
          existente.autorId !== claims.sub ||
          claims.decanato_id === null ||
          existente.decanatoEmisorId !== claims.decanato_id
        ) {
          throw new ForbiddenError('Solo el autor puede publicar el aviso de su decanato');
        }
        if (input.programadoPara != null || input.expiraAt != null) {
          throw new BadRequestError(
            'Los avisos se publican de inmediato y tienen una vigencia fija de 14 días',
          );
        }
      } else if (claims.role !== 'ADMIN') {
        throw new ForbiddenError('Solo el administrador puede publicar comunicados');
      }

      const ahora = new Date();
      const programadoPara = esAviso
        ? null
        : input.programadoPara !== undefined
          ? input.programadoPara
          : existente.programadoPara?.toISOString() ?? null;
      const expiraAt = esAviso
        ? calcularExpiraAvisoAt(ahora).toISOString()
        : resolverExpiraAt({
            expiraAt:
              input.expiraAt !== undefined
                ? input.expiraAt
                : existente.expiraAt?.toISOString() ?? null,
            programadoPara,
            ahora,
          });

      const actualizado = await this.repo.transicionarEstado(tx, id, {
        estado: 'PUBLICADO',
        // Un aviso no tuvo aprobación: atribuírsela al autor falsearía la
        // trazabilidad editorial.
        aprobadoPor: esAviso ? null : claims.sub,
        publicadoAt: ahora,
        motivoRechazo: null,
        programadoPara,
        expiraAt,
      });

      if (!actualizado) {
        throw new NotFoundError('Comunicado no encontrado tras publicar');
      }

      const jobs = this.eventos
        ? await this.eventos.publicar({
            tipo: 'COMUNICADO_PUBLICADO',
            tx,
            comunicadoId: actualizado.id,
            titulo: actualizado.titulo,
            autorId: actualizado.autorId,
            tipoComunicado: actualizado.tipo,
            decanatoIds: actualizado.decanatoIds,
            carreraIds: actualizado.carreraIds,
            pensumIds: actualizado.pensumIds,
            trimestres: actualizado.trimestres,
          })
        : [];

      return { comunicado: actualizado, jobs };
    });

    for (const job of jobs) {
      try {
        await job();
      } catch (err) {
        console.error('[comunicaciones:publicar] job post-commit falló:', err);
      }
    }

    return comunicado;
  }
}
