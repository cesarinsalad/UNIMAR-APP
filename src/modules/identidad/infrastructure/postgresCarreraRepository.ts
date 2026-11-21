import type { DbTx } from '../../../shared/kernel/db';
import type { Carrera } from '../domain/carrera';
import type { ICarreraRepository } from '../domain/ports';

interface CarreraRow {
  id: number;
  decanato_id: number;
  nombre: string;
}

/**
 * Implementación de ICarreraRepository sobre PostgreSQL.
 *
 * La tabla `carreras` es de sistema para app_bff (`carreras_select USING(true)`):
 * legible bajo claims activos con filtro opcional por decanato.
 */
export class PostgresCarreraRepository implements ICarreraRepository {
  async listar(tx: DbTx, decanatoId?: number): Promise<Carrera[]> {
    const params: number[] = [];
    const whereSql =
      decanatoId !== undefined ? `WHERE decanato_id = $${params.push(decanatoId)}` : '';

    const result = await tx.query<CarreraRow>(
      `SELECT id, decanato_id, nombre
         FROM carreras
        ${whereSql}
        ORDER BY decanato_id, id`,
      params,
    );

    return result.rows.map((row) => ({
      id: row.id,
      decanatoId: row.decanato_id,
      nombre: row.nombre,
    }));
  }
}
