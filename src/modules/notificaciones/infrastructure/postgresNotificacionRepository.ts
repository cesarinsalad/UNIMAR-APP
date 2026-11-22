import type { DbTx } from '../../../shared/kernel/db';
import type { DestinatarioNotificacion } from '../../../shared/kernel/notificacion';
import type { Role } from '../../../shared/security/rbac';
import type { Notificacion, TipoNotificacion } from '../domain/notificacion';
import type { INotificacionRepository } from '../domain/ports';

interface NotificacionRow {
  id: string;
  usuario_id: string;
  tipo: TipoNotificacion;
  titulo: string;
  cuerpo: string;
  referencia_id: string | null;
  rol_destino: Role | null;
  leida: boolean;
  created_at: Date;
}

function mapRow(row: NotificacionRow): Notificacion {
  return {
    id: row.id,
    usuarioId: row.usuario_id,
    tipo: row.tipo,
    titulo: row.titulo,
    cuerpo: row.cuerpo,
    referenciaId: row.referencia_id,
    rolDestino: row.rol_destino ?? null,
    leida: row.leida,
    createdAt: row.created_at,
  };
}

/**
 * Implementación de INotificacionRepository sobre PostgreSQL.
 *
 * Disciplina de transacción: cada método recibe un `DbTx` explícito porque la
 * política RLS evalúa los claims del usuario autenticado dentro del UnitOfWork
 * del BFF (nunca fuera de él). Los datos se mapean de snake_case (DB) a
 * camelCase (dominio).
 */
export class PostgresNotificacionRepository implements INotificacionRepository {
  async listar(
    tx: DbTx,
    filtro: { soloNoLeidas: boolean; limit: number; offset: number },
  ): Promise<Notificacion[]> {
    const where = filtro.soloNoLeidas ? 'WHERE leida = false' : '';
    const result = await tx.query<NotificacionRow>(
      `SELECT id, usuario_id, tipo, titulo, cuerpo, referencia_id, rol_destino, leida, created_at
         FROM notificaciones
         ${where}
         ORDER BY created_at DESC
         LIMIT $1 OFFSET $2`,
      [filtro.limit, filtro.offset],
    );
    return result.rows.map(mapRow);
  }

  async contarNoLeidas(tx: DbTx): Promise<number> {
    const result = await tx.query<{ n: number }>(
      'SELECT count(*)::int AS n FROM notificaciones WHERE leida = false',
    );
    return result.rows[0]?.n ?? 0;
  }

  async marcarLeida(tx: DbTx, id: string): Promise<Notificacion | null> {
    const result = await tx.query<NotificacionRow>(
      `UPDATE notificaciones
          SET leida = true
        WHERE id = $1
        RETURNING id, usuario_id, tipo, titulo, cuerpo, referencia_id, rol_destino, leida, created_at`,
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  async marcarTodasLeidas(tx: DbTx): Promise<number> {
    const result = await tx.query(
      'UPDATE notificaciones SET leida = true WHERE leida = false',
    );
    return result.rowCount ?? 0;
  }

  async eliminarPorIds(tx: DbTx, ids: string[]): Promise<number> {
    if (ids.length === 0) return 0;
    const result = await tx.query(
      'DELETE FROM notificaciones WHERE id = ANY($1::uuid[])',
      [ids],
    );
    return result.rowCount ?? 0;
  }

  async crearMasivo(
    tx: DbTx,
    input: {
      usuarioIds: string[];
      tipo: TipoNotificacion;
      titulo: string;
      cuerpo: string;
      referenciaId: string | null;
      rolDestino?: Role | null;
      destinatariosConRol?: DestinatarioNotificacion[];
    },
  ): Promise<void> {
    if (input.destinatariosConRol && input.destinatariosConRol.length > 0) {
      const ids = input.destinatariosConRol.map((d) => d.usuarioId);
      const roles = input.destinatariosConRol.map((d) => d.rolDestino);
      await tx.query(
        `INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id, rol_destino)
         SELECT u_id, $2, $3, $4, $5, rol_dest
           FROM unnest($1::uuid[], $6::text[]) AS t(u_id, rol_dest)`,
        [ids, input.tipo, input.titulo, input.cuerpo, input.referenciaId, roles],
      );
      return;
    }

    if (input.usuarioIds.length === 0) return;
    // Un solo INSERT con `unnest` por cada columna variable; es eficiente y se
    // ejecuta bajo la misma transacción con los claims del publicador.
    // La política de INSERT es `WITH CHECK(true)` a propósito, así el fan-out
    // puede crear filas para usuarios que no son el publicador.
    await tx.query(
      `INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id, rol_destino)
       SELECT unnest($1::uuid[]), $2, $3, $4, $5, $6`,
      [
        input.usuarioIds,
        input.tipo,
        input.titulo,
        input.cuerpo,
        input.referenciaId,
        input.rolDestino ?? null,
      ],
    );
  }
}
