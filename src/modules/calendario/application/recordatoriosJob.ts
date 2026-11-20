import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { DbTx } from '../../../shared/kernel/db';
import type { IEventoRepository } from '../domain/ports';
import { textoRecordatorio, type RecordatorioPendiente } from '../domain/evento';
import type {
  INotificadorInApp,
  IProveedorTokens,
  IPushService,
} from '../../../shared/kernel/notificacion';

/**
 * Job en background que envía recordatorios estándar de eventos próximos.
 *
 * Todos los eventos disparan dos hitos automáticos (`DIA_ANTES` y `PROXIMO`):
 *  - Con hora (`dia_completo = false`): 24 h antes y 2 h antes.
 *  - Todo el día (`dia_completo = true`): día anterior 9:00 a. m. y mismo día
 *    8:00 a. m. hora Venezuela (`America/Caracas`, UTC-4).
 *
 * Fase DENTRO del tx (modo sistema, sin claims — `uow.run`):
 *  1. Buscar pares `(evento, hito)` cuyo disparo haya caído en la ventana
 *     `[now() - ventanaSegundos, now()]`.
 *  2. Resolver destinatarios: dueño (PERSONAL), participantes + audiencia
 *     de decanato (OFICIAL con decanatoIds) o solo participantes (OFICIAL
 *     global), y audiencia completa (INSTITUCIONAL/FERIADO).
 *  3. Filtrar los que ya recibieron ese hito (idempotencia vía
 *     `evento_recordatorios_enviados` con PK `(evento_id, hito, usuario_id)`).
 *  4. Insertar UNA notificación in-app por destinatario.
 *  5. Marcar como enviados.
 *
 * Fase POST-COMMIT (best-effort): enviar push a los dispositivos
 * registrados. Errores del proveedor no se propagan (el `IPushService` ya
 * implementa swallow + log).
 *
 * Deuda técnica: usar `setInterval` simple sin lock. En producción esto se
 * sustituiría por un scheduler externo (pg_cron, BullMQ, etc.) que
 * soporte múltiples instancias del BFF sin duplicar envíos.
 */
export interface RecordatoriosJobOptions {
  /** Cada cuánto se ejecuta. Por defecto: 60s. */
  intervalMs?: number;
  /** Ventana hacia atrás para considerar "vencido". Por defecto: 120s. */
  ventanaSegundos?: number;
  logger?: { error: (...args: unknown[]) => void };
}

export class RecordatoriosJob {
  private timer: NodeJS.Timeout | null = null;
  private readonly logger: { error: (...args: unknown[]) => void };

  constructor(
    private readonly eventoRepo: IEventoRepository,
    private readonly notifRepo: INotificadorInApp,
    private readonly dispRepo: IProveedorTokens,
    private readonly push: IPushService,
    private readonly uow: UnitOfWork,
    private readonly options: RecordatoriosJobOptions = {},
  ) {
    this.logger = options.logger ?? console;
  }

  iniciar(): void {
    const interval = this.options.intervalMs ?? 60_000;
    this.timer = setInterval(() => {
      this.ejecutarUnaVez().catch((err) =>
        this.logger.error('[calendario:recordatorios] tick falló:', err),
      );
    }, interval);
    // No bloquear el shutdown del proceso por este timer.
    this.timer.unref?.();
  }

  detener(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async ejecutarUnaVez(): Promise<void> {
    const ventanaSegundos = this.options.ventanaSegundos ?? 120;
    await this.uow.run(async (tx) => {
      const candidatos = await this.eventoRepo.eventosConRecordatorioPendiente(
        tx,
        ventanaSegundos,
      );
      for (const candidato of candidatos) {
        await this.procesarRecordatorio(tx, candidato);
      }
    });
  }

  private async procesarRecordatorio(
    tx: DbTx,
    { evento, hito }: RecordatorioPendiente,
  ): Promise<void> {
    const destinatarios = await this.eventoRepo.destinatariosDeEvento(tx, evento);
    const nuevos = await this.eventoRepo.filtrarYaEnviados(tx, evento.id, hito, destinatarios);
    if (nuevos.length === 0) return;

    const { titulo, cuerpo } = textoRecordatorio(evento, hito);

    await this.notifRepo.crearMasivo(tx, {
      usuarioIds: nuevos,
      tipo: 'EVENTO_RECORDATORIO',
      titulo,
      cuerpo,
      referenciaId: evento.id,
    });

    const data = { tipo: 'EVENTO_RECORDATORIO', referencia_id: evento.id };
    const tokens = await this.dispRepo.tokensDeUsuarios(tx, nuevos);
    if (tokens.length > 0) {
      await this.push.enviar(
        tokens.map((to) => ({ to, title: titulo, body: cuerpo, data })),
      );
    }

    await this.eventoRepo.marcarRecordatoriosEnviados(tx, evento.id, hito, nuevos);
  }
}
