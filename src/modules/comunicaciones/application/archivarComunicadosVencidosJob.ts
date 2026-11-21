import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { IComunicadoRepository } from '../domain/ports';

export interface ArchivarComunicadosVencidosJobOptions {
  /** Cada cuánto se ejecuta. Por defecto: 5 minutos. */
  intervalMs?: number;
  logger?: { error: (...args: unknown[]) => void };
}

/**
 * Job de mantenimiento: pasa a ARCHIVADO los comunicados PUBLICADO cuya
 * fecha `expira_at` ya pasó.
 *
 * La RLS ya los oculta al instante (`expira_at > now()`), así que este job
 * NO controla la visibilidad del feed: solo mantiene coherente el estado
 * editorial que ve la consola de gestión. Tampoco borra nada: la fila,
 * lecturas, adjuntos y portada se conservan íntegros.
 *
 * Se ejecuta con `uow.run` (modo sistema, sin claims); el repositorio delega
 * en una función SQL SECURITY DEFINER porque la política de UPDATE de
 * `comunicados` exige ADMIN o autor.
 *
 * Deuda técnica compartida con los demás jobs: `setInterval` sin lock entre
 * instancias. El UPDATE es idempotente (solo toca PUBLICADO vencido), así
 * que varias instancias no duplican trabajo real.
 */
export class ArchivarComunicadosVencidosJob {
  private timer: NodeJS.Timeout | null = null;
  private readonly logger: { error: (...args: unknown[]) => void };

  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
    private readonly options: ArchivarComunicadosVencidosJobOptions = {},
  ) {
    this.logger = options.logger ?? console;
  }

  iniciar(): void {
    const interval = this.options.intervalMs ?? 5 * 60_000;
    this.timer = setInterval(() => {
      this.ejecutarUnaVez().catch((err) =>
        this.logger.error('[comunicaciones:caducidad] tick falló:', err),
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

  /** Devuelve cuántos comunicados se archivaron en este tick (tests y logs). */
  async ejecutarUnaVez(): Promise<number> {
    return this.uow.run((tx) => this.repo.archivarVencidos(tx));
  }
}
