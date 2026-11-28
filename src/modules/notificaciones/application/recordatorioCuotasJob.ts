import type { DbTx } from '../../../shared/kernel/db';
import type { ISuscriptoresRecordatorioCuotas } from '../../../shared/kernel/recordatorioCuotas';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  IDispositivoRepository,
  INotificacionRepository,
  IPushService,
  IRecordatorioCuotasRepository,
} from '../domain/ports';

export const DIA_RECORDATORIO_CUOTA = 15;
export const HORA_RECORDATORIO_CUOTA = 9;
export const TITULO_RECORDATORIO_CUOTA = 'Hoy toca tu cuota universitaria';
export const CUERPO_RECORDATORIO_CUOTA =
  'Es día 15. Si aún no has pagado tu cuota, este es buen momento para hacerlo.';

const CARACAS_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Caracas',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export function fechaEnCaracas(fecha: Date): {
  anio: string;
  mes: string;
  dia: number;
  hora: number;
} {
  const parts = CARACAS_FORMATTER.formatToParts(fecha);
  const part = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '';

  return {
    anio: part('year'),
    mes: part('month'),
    dia: Number(part('day')),
    hora: Number(part('hour')),
  };
}

/**
 * Devuelve el periodo `'YYYY-MM'` si en Venezuela (`America/Caracas`, UTC-4)
 * es día 15 y son las 9:00 a. m. o más; en caso contrario retorna `null`.
 */
export function periodoRecordatorioCuota(ahora: Date): string | null {
  const { anio, mes, dia, hora } = fechaEnCaracas(ahora);
  if (dia !== DIA_RECORDATORIO_CUOTA || hora < HORA_RECORDATORIO_CUOTA) {
    return null;
  }
  return `${anio}-${mes}`;
}

export interface RecordatorioCuotasJobOptions {
  intervalMs?: number;
  now?: () => Date;
  logger?: { error: (...args: unknown[]) => void };
}

/**
 * Job en background que envía el recordatorio mensual de pago de cuota a los
 * estudiantes que activaron la preferencia.
 *
 * Dispara el día 15 de cada mes a partir de las 9:00 a. m. (`America/Caracas`)
 * con idempotencia por `(usuario_id, periodo)` en `cuota_recordatorios_enviados`:
 * inserta la notificación in-app y marca el envío dentro de la transacción, y
 * envía el push post-commit de forma best-effort.
 */
export class RecordatorioCuotasJob {
  private timer: NodeJS.Timeout | null = null;
  private readonly now: () => Date;
  private readonly logger: { error: (...args: unknown[]) => void };

  constructor(
    private readonly suscriptores: ISuscriptoresRecordatorioCuotas,
    private readonly recordatorioRepo: IRecordatorioCuotasRepository,
    private readonly notifRepo: INotificacionRepository,
    private readonly dispRepo: IDispositivoRepository,
    private readonly push: IPushService,
    private readonly uow: UnitOfWork,
    private readonly options: RecordatorioCuotasJobOptions = {},
  ) {
    this.now = options.now ?? (() => new Date());
    this.logger = options.logger ?? console;
  }

  iniciar(): void {
    const interval = this.options.intervalMs ?? 60_000;
    this.timer = setInterval(() => {
      this.ejecutarUnaVez().catch((err) =>
        this.logger.error('[notificaciones:cuotas] tick falló:', err),
      );
    }, interval);
    this.timer.unref?.();
  }

  detener(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  async ejecutarUnaVez(ahora: Date = this.now()): Promise<void> {
    const periodo = periodoRecordatorioCuota(ahora);
    if (!periodo) return;

    const tokens = await this.uow.run(async (tx: DbTx) => {
      const suscritos = await this.suscriptores.listarEstudiantesConRecordatorioCuotas(tx);
      if (suscritos.length === 0) return [];

      const pendientes = await this.recordatorioRepo.filtrarYaEnviados(tx, periodo, suscritos);
      if (pendientes.length === 0) return [];

      await this.notifRepo.crearMasivo(tx, {
        usuarioIds: pendientes,
        tipo: 'CUOTA_RECORDATORIO',
        titulo: TITULO_RECORDATORIO_CUOTA,
        cuerpo: CUERPO_RECORDATORIO_CUOTA,
        referenciaId: null,
        rolDestino: 'ESTUDIANTE',
      });

      const pushTokens = await this.dispRepo.tokensDeUsuarios(tx, pendientes);
      await this.recordatorioRepo.marcarEnviados(tx, periodo, pendientes);
      return pushTokens;
    });

    if (tokens.length > 0) {
      const data = { tipo: 'CUOTA_RECORDATORIO', rol_destino: 'ESTUDIANTE' };
      await this.push.enviar(
        tokens.map((to) => ({
          to,
          title: TITULO_RECORDATORIO_CUOTA,
          body: CUERPO_RECORDATORIO_CUOTA,
          data,
        })),
      );
    }
  }
}
