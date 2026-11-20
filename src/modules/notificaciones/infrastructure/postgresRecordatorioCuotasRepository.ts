import type { DbTx } from '../../../shared/kernel/db';
import type { IRecordatorioCuotasRepository } from '../domain/ports';

/**
 * Implementación de IRecordatorioCuotasRepository sobre PostgreSQL.
 *
 * Opera exclusivamente en modo sistema (`uow.run`, sin claims): la tabla
 * `cuota_recordatorios_enviados` tiene política RLS fail-closed bajo claims.
 */
export class PostgresRecordatorioCuotasRepository implements IRecordatorioCuotasRepository {
  async filtrarYaEnviados(tx: DbTx, periodo: string, usuarioIds: string[]): Promise<string[]> {
    if (usuarioIds.length === 0) return [];
    const r = await tx.query<{ usuario_id: string }>(
      `SELECT usuario_id
         FROM cuota_recordatorios_enviados
        WHERE periodo = $1
          AND usuario_id = ANY($2::uuid[])`,
      [periodo, usuarioIds],
    );
    const yaEnviados = new Set(r.rows.map((row) => row.usuario_id));
    return usuarioIds.filter((id) => !yaEnviados.has(id));
  }

  async marcarEnviados(tx: DbTx, periodo: string, usuarioIds: string[]): Promise<void> {
    if (usuarioIds.length === 0) return;
    await tx.query(
      `INSERT INTO cuota_recordatorios_enviados (usuario_id, periodo)
       SELECT unnest($1::uuid[]), $2
       ON CONFLICT DO NOTHING`,
      [usuarioIds, periodo],
    );
  }
}
