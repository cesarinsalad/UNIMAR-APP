import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { TrabajoPostCommit, EventoComunicadoPublicado } from '../../../shared/kernel/eventos';
import type { TrimestreSegmentacion } from '../../../shared/kernel/segmentacion';
import type { INotificacionRepository, IDispositivoRepository, IPushService } from '../domain/ports';

/**
 * Handler del evento `COMUNICADO_PUBLICADO`.
 *
 * Fase DENTRO del tx (con claims del publicador):
 *  1. Resolver destinatarios evaluando todos sus perfiles (`usuario_perfiles`)
 *     y deduplicando por usuario (excluyendo al autor).
 *  2. Insertar UNA fila de notificación en `notificaciones` por destinatario.
 *     Los avisos de decanato guardan `rolDestino = 'ESTUDIANTE'`.
 *
 * Fase POST-COMMIT (job diferido):
 *  1. Resolver tokens de destinatarios en modo sistema (`uow.run`).
 *  2. Enviar push best-effort.
 */
export class FanOutComunicadoPublicado {
  constructor(
    private readonly notificacionRepo: INotificacionRepository,
    private readonly dispositivoRepo: IDispositivoRepository,
    private readonly push: IPushService,
    private readonly uow: UnitOfWork,
  ) {}

  async manejar(evento: EventoComunicadoPublicado): Promise<TrabajoPostCommit | null> {
    const esAviso = evento.tipoComunicado === 'AVISO_DECANATO';
    const destinatarios = await this.resolveDestinatarios(
      evento.tx,
      evento.autorId,
      evento.decanatoIds,
      evento.carreraIds ?? [],
      evento.pensumIds ?? [],
      evento.trimestres ?? [],
      esAviso,
    );

    if (destinatarios.length === 0) return null;

    const titulo = esAviso
      ? 'Tu decanato tiene un aviso'
      : 'Hay un comunicado nuevo para ti';
    const cuerpo = evento.titulo;
    const rolDestino = esAviso ? ('ESTUDIANTE' as const) : null;

    await this.notificacionRepo.crearMasivo(evento.tx, {
      usuarioIds: destinatarios,
      tipo: 'COMUNICADO_PUBLICADO',
      titulo,
      cuerpo,
      referenciaId: evento.comunicadoId,
      rolDestino,
    });

    const data: Record<string, unknown> = {
      tipo: 'COMUNICADO_PUBLICADO',
      referencia_id: evento.comunicadoId,
      ...(rolDestino ? { rol_destino: rolDestino } : {}),
    };

    return async () => {
      const tokens = await this.uow.run((tx) =>
        this.dispositivoRepo.tokensDeUsuarios(tx, destinatarios),
      );
      if (tokens.length === 0) return;
      await this.push.enviar(
        tokens.map((to) => ({ to, title: titulo, body: cuerpo, data })),
      );
    };
  }

  /**
   * GLOBAL (decanatoIds vacío) → todos los usuarios excepto el autor.
   * Con segmentación (Nivel 1 decanatos, Nivel 2 carreras, Nivel 3 trimestres/
   * egresados) evalúa todos los perfiles de `usuario_perfiles` y deduplica por
   * `usuario_id`.
   */
  private async resolveDestinatarios(
    tx: DbTx,
    autorId: string,
    decanatoIds: number[],
    carreraIds: number[],
    pensumIds: number[],
    trimestres: TrimestreSegmentacion[],
    soloEstudiantes: boolean,
  ): Promise<string[]> {
    if (carreraIds.length === 0 && pensumIds.length === 0 && trimestres.length === 0) {
      if (soloEstudiantes) {
        const r = await tx.query<{ id: string }>(
          `SELECT DISTINCT up.usuario_id AS id
             FROM usuario_perfiles up
             JOIN roles r ON r.id = up.rol_id
            WHERE up.usuario_id <> $1
              AND up.decanato_id = ANY($2::int[])
              AND r.nombre = 'ESTUDIANTE'`,
          [autorId, decanatoIds],
        );
        return r.rows.map((row) => row.id);
      }
      if (decanatoIds.length === 0) {
        const r = await tx.query<{ id: string }>(
          'SELECT id FROM usuarios WHERE id <> $1',
          [autorId],
        );
        return r.rows.map((row) => row.id);
      }
      const r = await tx.query<{ id: string }>(
        `SELECT DISTINCT up.usuario_id AS id
           FROM usuario_perfiles up
          WHERE up.usuario_id <> $1
            AND up.decanato_id = ANY($2::int[])`,
        [autorId, decanatoIds],
      );
      return r.rows.map((row) => row.id);
    }

    const params: unknown[] = [autorId];
    const where: string[] = ['up.usuario_id <> $1'];
    let joins = '';

    if (soloEstudiantes) {
      joins = ' JOIN roles r ON r.id = up.rol_id';
      where.push("r.nombre = 'ESTUDIANTE'");
    }

    if (decanatoIds.length > 0) {
      params.push(decanatoIds);
      where.push(`up.decanato_id = ANY($${params.length}::int[])`);
    }

    if (carreraIds.length > 0) {
      params.push(carreraIds);
      const cParam = `$${params.length}::int[]`;
      if (soloEstudiantes) {
        where.push(`up.carrera_id = ANY(${cParam})`);
      } else {
        // Refinamiento por decanato: si el comunicado eligió carreras del
        // decanato de ese perfil, exige pertenecer a una de ellas; si ese
        // decanato no tiene carreras seleccionadas, pasa íntegro.
        where.push(
          `(
            NOT EXISTS (
              SELECT 1 FROM carreras car
               WHERE car.id = ANY(${cParam})
                 AND car.decanato_id = up.decanato_id
            )
            OR up.carrera_id = ANY(${cParam})
          )`,
        );
      }
    }

    if (trimestres.length > 0) {
      params.push(trimestres);
      where.push(
        `(CASE WHEN up.es_egresado THEN 'EGRESADO' ELSE up.trimestre::text END) = ANY($${params.length}::text[])`,
      );
    }

    if (pensumIds.length > 0) {
      params.push(pensumIds);
      const pParam = `$${params.length}::int[]`;
      if (soloEstudiantes) {
        where.push(`up.pensum_id = ANY(${pParam})`);
      } else {
        // Refinamiento por decanato: si el comunicado eligió planes del
        // decanato de ese perfil, exige coincidir con uno; si ese decanato no
        // tiene planes seleccionados, pasa íntegro.
        where.push(
          `(
            NOT EXISTS (
              SELECT 1
                FROM pensums p
                JOIN carreras car ON car.id = p.carrera_id
               WHERE p.id = ANY(${pParam})
                 AND car.decanato_id = up.decanato_id
            )
            OR up.pensum_id = ANY(${pParam})
          )`,
        );
      }
    }

    const r = await tx.query<{ id: string }>(
      `SELECT DISTINCT up.usuario_id AS id
         FROM usuario_perfiles up${joins}
        WHERE ${where.join(' AND ')}`,
      params,
    );
    return r.rows.map((row) => row.id);
  }
}
