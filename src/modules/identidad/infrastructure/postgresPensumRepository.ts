import type { DbTx } from '../../../shared/kernel/db';
import type { Pensum } from '../domain/pensum';
import type { IPensumRepository } from '../domain/ports';

interface PensumRow {
  id: number;
  carrera_id: number;
  codigo: string;
  nombre: string;
}

/**
 * Implementación de IPensumRepository sobre PostgreSQL.
 *
 * La tabla `pensums` es de sistema para app_bff (`pensums_select USING(true)`):
 * legible bajo claims activos con filtro opcional por carrera.
 */
export class PostgresPensumRepository implements IPensumRepository {
  async listar(tx: DbTx, carreraId?: number): Promise<Pensum[]> {
    const params: number[] = [];
    const whereSql =
      carreraId !== undefined ? `WHERE carrera_id = $${params.push(carreraId)}` : '';

    const result = await tx.query<PensumRow>(
      `SELECT id, carrera_id, codigo, nombre
         FROM pensums
        ${whereSql}
        ORDER BY carrera_id, codigo`,
      params,
    );

    return result.rows.map((row) => ({
      id: row.id,
      carreraId: row.carrera_id,
      codigo: row.codigo,
      nombre: row.nombre,
    }));
  }
}
