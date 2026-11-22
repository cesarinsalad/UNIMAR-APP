import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  EventoAlertaUrgentePublicada,
  TrabajoPostCommit,
} from '../../../shared/kernel/eventos';
import type {
  IDispositivoRepository,
  INotificacionRepository,
  IPushService,
} from '../domain/ports';

/**
 * Handler del evento `ALERTA_URGENTE_PUBLICADA`.
 *
 * Emite una notificación in-app (`ALERTA_URGENTE`, `rolDestino = null`) a
 * toda la comunidad excepto el autor, y post-COMMIT dispara un push con
 * prioridad alta, canal Android `alertas-urgentes` e `interruptionLevel`
 * `time-sensitive` en iOS.
 */
export class FanOutAlertaUrgente {
  constructor(
    private readonly notificacionRepo: INotificacionRepository,
    private readonly dispositivoRepo: IDispositivoRepository,
    private readonly push: IPushService,
    private readonly uow: UnitOfWork,
  ) {}

  async manejar(
    evento: EventoAlertaUrgentePublicada,
  ): Promise<TrabajoPostCommit | null> {
    const res = await evento.tx.query<{ id: string }>(
      'SELECT id FROM usuarios WHERE id <> $1',
      [evento.autorId],
    );
    const destinatarios = res.rows.map((r) => r.id);
    if (destinatarios.length === 0) return null;

    await this.notificacionRepo.crearMasivo(evento.tx, {
      usuarioIds: destinatarios,
      tipo: 'ALERTA_URGENTE',
      titulo: evento.titulo,
      cuerpo: evento.mensaje,
      referenciaId: evento.alertaId,
      rolDestino: null,
    });

    const tituloPush = `Alerta urgente: ${evento.titulo}`;
    const data: Record<string, unknown> = {
      tipo: 'ALERTA_URGENTE',
      referencia_id: evento.alertaId,
    };

    return async () => {
      const tokens = await this.uow.run((tx) =>
        this.dispositivoRepo.tokensDeUsuarios(tx, destinatarios),
      );
      if (tokens.length === 0) return;
      await this.push.enviar(
        tokens.map((to) => ({
          to,
          title: tituloPush,
          body: evento.mensaje,
          sound: 'default',
          priority: 'high',
          channelId: 'alertas-urgentes',
          interruptionLevel: 'time-sensitive',
          data,
        })),
      );
    };
  }
}
