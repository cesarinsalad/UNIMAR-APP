import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { TrabajoPostCommit, EventoComunicadoPublicado } from '../../../shared/kernel/eventos';
import type { TrimestreSegmentacion } from '../../../shared/kernel/segmentacion';
import type { INotificacionRepository, IDispositivoRepository, IPushService } from '../domain/ports';

/**
 * Handler del evento `COMUNICADO_PUBLICADO`.
 *
 * Fase DENTRO del tx (con claims del publicador):
 *  1. Resolver destinatarios por audiencia (excluyendo al autor).
 *  2. Insertar UNA fila de notificación en `notificaciones` por destinatario.
 *     La política de INSERT es `WITH CHECK(true)` precisamente para que el
 *     fan-out pueda crear filas para otros usuarios.
 *
 * Fase POST-COMMIT (job diferido):
 *  1. Resolver tokens de destinatarios en modo sistema (`uow.run`, sin claims)
 *     porque la política `dispositivos_select_sistema` solo aplica ahí.
 *  2. Enviar push best-effort. Errores del proveedor no se propagan al
 *     cliente que originó la publicación: el comunicado ya está en BD.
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
      evento.trimestres ?? [],
      esAviso,
    );

    if (destinatarios.length === 0) return null;

    const titulo = esAviso ? 'Nuevo aviso de decanato' : 'Nuevo comunicado publicado';
    const cuerpo = evento.titulo;

    await this.notificacionRepo.crearMasivo(evento.tx, {
      usuarioIds: destinatarios,
      tipo: 'COMUNICADO_PUBLICADO',
      titulo,
      cuerpo,
      referenciaId: evento.comunicadoId,
    });

    const data = { tipo: 'COMUNICADO_PUBLICADO', referencia_id: evento.comunicadoId };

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
   * egresados) filtra respetando el refinamiento por decanato en multi-decanato.
   */
  private async resolveDestinatarios(
    tx: DbTx,
    autorId: string,
    decanatoIds: number[],
    carreraIds: number[],
    trimestres: TrimestreSegmentacion[],
    soloEstudiantes: boolean,
  ): Promise<string[]> {
    // Sin Nivel 2 ni Nivel 3 conserva las consultas base simples.
    if (carreraIds.length === 0 && trimestres.length === 0) {
      if (soloEstudiantes) {
        // Los avisos hablan a la comunidad estudiantil del decanato emisor.
        const r = await tx.query<{ id: string }>(
          `SELECT u.id
             FROM usuarios u
             JOIN roles r ON r.id = u.rol_id
            WHERE u.id <> $1
              AND u.decanato_id = ANY($2::int[])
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
        'SELECT id FROM usuarios WHERE id <> $1 AND decanato_id = ANY($2::int[])',
        [autorId, decanatoIds],
      );
      return r.rows.map((row) => row.id);
    }

    const params: unknown[] = [autorId];
    const where: string[] = ['u.id <> $1'];
    let joins = '';

    if (soloEstudiantes) {
      joins = ' JOIN roles r ON r.id = u.rol_id';
      where.push("r.nombre = 'ESTUDIANTE'");
    }

    if (decanatoIds.length > 0) {
      params.push(decanatoIds);
      where.push(`u.decanato_id = ANY($${params.length}::int[])`);
    }

    if (carreraIds.length > 0) {
      params.push(carreraIds);
      const cParam = `$${params.length}::int[]`;
      if (soloEstudiantes) {
        where.push(`u.carrera_id = ANY(${cParam})`);
      } else {
        // Refinamiento por decanato: si el comunicado eligió carreras de su
        // decanato, el usuario debe pertenecer a una de ellas; si su decanato
        // no tiene carreras seleccionadas en este comunicado, pasa íntegro.
        where.push(
          `(
            NOT EXISTS (
              SELECT 1 FROM carreras car
               WHERE car.id = ANY(${cParam})
                 AND car.decanato_id = u.decanato_id
            )
            OR u.carrera_id = ANY(${cParam})
          )`,
        );
      }
    }

    if (trimestres.length > 0) {
      params.push(trimestres);
      where.push(
        `(CASE WHEN u.es_egresado THEN 'EGRESADO' ELSE u.trimestre::text END) = ANY($${params.length}::text[])`,
      );
    }

    const r = await tx.query<{ id: string }>(
      `SELECT u.id FROM usuarios u${joins} WHERE ${where.join(' AND ')}`,
      params,
    );
    return r.rows.map((row) => row.id);
  }
}
