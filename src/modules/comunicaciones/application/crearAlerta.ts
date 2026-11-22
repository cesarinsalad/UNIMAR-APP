import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { EventBus } from '../../../shared/kernel/eventos';
import { ForbiddenError } from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';
import {
  validarExpiraAtAlerta,
  type Alerta,
  type CrearAlertaInput,
} from '../domain/alerta';

/**
 * Caso de uso: emitir y publicar una alerta urgente en un paso.
 *
 * Solo ADMIN (Dirección de Comunicación) puede emitirla. No pasa por borrador
 * ni revisión: queda activa de inmediato y dispara push prioritario +
 * notificación in-app global vía EventBus (post-COMMIT best-effort).
 */
export class CrearAlerta {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
    private readonly eventos?: EventBus,
  ) {}

  async ejecutar(claims: Claims, input: CrearAlertaInput): Promise<Alerta> {
    if (claims.role !== 'ADMIN') {
      throw new ForbiddenError('Solo el administrador puede emitir alertas urgentes');
    }

    const expiraAt = validarExpiraAtAlerta(input.expiraAt);

    const { alerta, jobs } = await this.uow.runAs(claims, async (tx) => {
      const creada = await this.repo.crear(tx, {
        titulo: input.titulo.trim(),
        mensaje: input.mensaje.trim(),
        autorId: claims.sub,
        expiraAt,
      });

      const jobs = this.eventos
        ? await this.eventos.publicar({
            tipo: 'ALERTA_URGENTE_PUBLICADA',
            tx,
            alertaId: creada.id,
            titulo: creada.titulo,
            mensaje: creada.mensaje,
            autorId: claims.sub,
          })
        : [];

      return { alerta: creada, jobs };
    });

    for (const job of jobs) {
      try {
        await job();
      } catch (err) {
        console.error('[comunicaciones:alerta] job post-commit falló:', err);
      }
    }

    return alerta;
  }
}
