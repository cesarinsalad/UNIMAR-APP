import type { DbTx } from '../../../shared/kernel/db';
import type { IAlertaRepository } from '../domain/ports';
import { calcularEstadoAlerta, type Alerta } from '../domain/alerta';

interface AlertaRow {
  id: string;
  titulo: string;
  mensaje: string;
  autor_id: string;
  autor_nombre: string;
  expira_at: Date;
  resuelta_at: Date | null;
  resuelta_por: string | null;
  created_at: Date;
  updated_at: Date;
  confirmada?: boolean;
  confirmaciones_count?: number;
  audiencia_total?: number;
}

function mapRow(row: AlertaRow): Alerta {
  const alerta: Alerta = {
    id: row.id,
    titulo: row.titulo,
    mensaje: row.mensaje,
    autorId: row.autor_id,
    autorNombre: row.autor_nombre,
    expiraAt: row.expira_at,
    resueltaAt: row.resuelta_at,
    resueltaPor: row.resuelta_por,
    estado: calcularEstadoAlerta({
      resueltaAt: row.resuelta_at,
      expiraAt: row.expira_at,
    }),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
  if (row.confirmada !== undefined) {
    alerta.confirmada = row.confirmada;
  }
  if (row.confirmaciones_count !== undefined) {
    alerta.confirmacionesCount = row.confirmaciones_count;
  }
  if (row.audiencia_total !== undefined) {
    alerta.audienciaTotal = row.audiencia_total;
  }
  return alerta;
}

export class PostgresAlertaRepository implements IAlertaRepository {
  async crear(
    tx: DbTx,
    input: { titulo: string; mensaje: string; autorId: string; expiraAt: Date },
  ): Promise<Alerta> {
    const r = await tx.query<AlertaRow>(
      `WITH creada AS (
         INSERT INTO alertas (titulo, mensaje, autor_id, expira_at)
         VALUES ($1, $2, $3, $4)
         RETURNING *
       )
       SELECT c.*, u.nombre AS autor_nombre
         FROM creada c
         JOIN usuarios u ON u.id = c.autor_id`,
      [input.titulo, input.mensaje, input.autorId, input.expiraAt],
    );
    return mapRow(r.rows[0]!);
  }

  async obtenerPorId(tx: DbTx, id: string): Promise<Alerta | null> {
    const r = await tx.query<AlertaRow>(
      `SELECT a.*, u.nombre AS autor_nombre
         FROM alertas a
         JOIN usuarios u ON u.id = a.autor_id
        WHERE a.id = $1`,
      [id],
    );
    const row = r.rows[0];
    return row ? mapRow(row) : null;
  }

  async listarActivas(tx: DbTx, usuarioId: string): Promise<Alerta[]> {
    const r = await tx.query<AlertaRow>(
      `SELECT
         a.*,
         u.nombre AS autor_nombre,
         EXISTS (
           SELECT 1
             FROM alerta_confirmaciones ac
            WHERE ac.alerta_id = a.id
              AND ac.usuario_id = $1
         ) AS confirmada
         FROM alertas a
         JOIN usuarios u ON u.id = a.autor_id
        WHERE a.resuelta_at IS NULL
          AND a.expira_at > now()
        ORDER BY a.created_at DESC`,
      [usuarioId],
    );
    return r.rows.map(mapRow);
  }

  async listarHistorial(
    tx: DbTx,
    filtro: { limit: number; offset: number },
  ): Promise<{ items: Alerta[]; total: number; audienciaTotal: number }> {
    const [itemsRes, metaRes] = await Promise.all([
      tx.query<AlertaRow>(
        `SELECT
           a.*,
           u.nombre AS autor_nombre,
           (
             SELECT count(*)::int
               FROM alerta_confirmaciones ac
              WHERE ac.alerta_id = a.id
           ) AS confirmaciones_count,
           GREATEST((SELECT count(*)::int FROM usuarios) - 1, 0) AS audiencia_total
           FROM alertas a
           JOIN usuarios u ON u.id = a.autor_id
          ORDER BY
            CASE WHEN a.resuelta_at IS NULL AND a.expira_at > now() THEN 0 ELSE 1 END,
            a.created_at DESC
          LIMIT $1 OFFSET $2`,
        [filtro.limit, filtro.offset],
      ),
      tx.query<{ total: number; audiencia_total: number }>(
        `SELECT
           (SELECT count(*)::int FROM alertas) AS total,
           GREATEST((SELECT count(*)::int FROM usuarios) - 1, 0) AS audiencia_total`,
      ),
    ]);

    const meta = metaRes.rows[0] ?? { total: 0, audiencia_total: 0 };
    return {
      items: itemsRes.rows.map(mapRow),
      total: meta.total,
      audienciaTotal: meta.audiencia_total,
    };
  }

  async editar(
    tx: DbTx,
    id: string,
    input: { titulo?: string; mensaje?: string; expiraAt?: Date },
  ): Promise<Alerta | null> {
    const sets: string[] = [];
    const params: unknown[] = [id];

    if (input.titulo !== undefined) {
      params.push(input.titulo);
      sets.push(`titulo = $${params.length}`);
    }
    if (input.mensaje !== undefined) {
      params.push(input.mensaje);
      sets.push(`mensaje = $${params.length}`);
    }
    if (input.expiraAt !== undefined) {
      params.push(input.expiraAt);
      sets.push(`expira_at = $${params.length}`);
    }

    if (sets.length === 0) {
      return this.obtenerPorId(tx, id);
    }

    sets.push('updated_at = now()');

    const r = await tx.query<AlertaRow>(
      `WITH actualizada AS (
         UPDATE alertas
            SET ${sets.join(', ')}
          WHERE id = $1
            AND resuelta_at IS NULL
            AND expira_at > now()
          RETURNING *
       )
       SELECT a.*, u.nombre AS autor_nombre
         FROM actualizada a
         JOIN usuarios u ON u.id = a.autor_id`,
      params,
    );
    const row = r.rows[0];
    return row ? mapRow(row) : null;
  }

  async resolver(tx: DbTx, id: string, resueltaPor: string): Promise<Alerta | null> {
    const r = await tx.query<AlertaRow>(
      `WITH resuelta AS (
         UPDATE alertas
            SET resuelta_at = now(),
                resuelta_por = $2,
                updated_at = now()
          WHERE id = $1
            AND resuelta_at IS NULL
            AND expira_at > now()
          RETURNING *
       )
       SELECT a.*, u.nombre AS autor_nombre
         FROM resuelta a
         JOIN usuarios u ON u.id = a.autor_id`,
      [id, resueltaPor],
    );
    const row = r.rows[0];
    return row ? mapRow(row) : null;
  }

  async confirmar(tx: DbTx, alertaId: string, usuarioId: string): Promise<boolean> {
    const activa = await tx.query<{ id: string }>(
      `SELECT id
         FROM alertas
        WHERE id = $1
          AND resuelta_at IS NULL
          AND expira_at > now()`,
      [alertaId],
    );
    if (activa.rows.length === 0) {
      return false;
    }

    await tx.query(
      `INSERT INTO alerta_confirmaciones (alerta_id, usuario_id)
       VALUES ($1, $2)
       ON CONFLICT (alerta_id, usuario_id) DO NOTHING`,
      [alertaId, usuarioId],
    );
    return true;
  }
}
