import type { DbTx } from '../../../shared/kernel/db';
import type { IEventoRepository } from '../domain/ports';
import {
  formatearOrganizadorEvento,
  type Evento,
  type HitoRecordatorio,
  type RecordatorioPendiente,
  type TipoEvento,
} from '../domain/evento';

interface EventoRow {
  id: string;
  titulo: string;
  descripcion: string | null;
  tipo: 'OFICIAL' | 'PERSONAL' | 'INSTITUCIONAL' | 'FERIADO';
  usuario_id: string;
  inicio_at: Date;
  fin_at: Date | null;
  dia_completo: boolean;
  lugar: string | null;
  organizador_decanato: string | null;
  created_at: Date;
  decanato_ids: number[];
}

interface RecordatorioPendienteRow extends EventoRow {
  hito: HitoRecordatorio;
}

function mapRow(row: EventoRow, participo = false): Evento {
  return {
    id: row.id,
    titulo: row.titulo,
    descripcion: row.descripcion,
    tipo: row.tipo,
    usuarioId: row.usuario_id,
    inicioAt: row.inicio_at,
    finAt: row.fin_at,
    diaCompleto: row.dia_completo,
    lugar: row.lugar,
    organizadorNombre: formatearOrganizadorEvento(row.organizador_decanato),
    createdAt: row.created_at,
    decanatoIds: row.decanato_ids ?? [],
    participo,
  };
}

// `organizador_decanato` viene de una subquery escalar contra usuarios/roles/decanatos
// (tablas de Identidad — misma DB, lectura pura sin cruce de código entre módulos).
// Subquery en vez de JOIN en el FROM para no alterar el GROUP BY e.id.
const BASE_SELECT = `
  SELECT
    e.*,
    (SELECT d.nombre
       FROM usuario_perfiles up
       JOIN roles r ON r.id = up.rol_id
       JOIN decanatos d ON d.id = up.decanato_id
      WHERE up.usuario_id = e.usuario_id
        AND r.nombre = 'COMUNICADOR'
        AND e.tipo = 'OFICIAL'
        AND EXISTS (
          SELECT 1
            FROM evento_audiencias ea2
           WHERE ea2.evento_id = e.id
             AND ea2.decanato_id = up.decanato_id
        )
      LIMIT 1) AS organizador_decanato,
    COALESCE(array_agg(ea.decanato_id) FILTER (WHERE ea.decanato_id IS NOT NULL), '{}') AS decanato_ids
  FROM eventos e
  LEFT JOIN evento_audiencias ea ON ea.evento_id = e.id
`;

/**
 * Implementación de IEventoRepository sobre PostgreSQL.
 *
 * Disciplina de transacción: cada método recibe una `DbTx` explícita porque
 * la política RLS del componente evalúa los claims del usuario autenticado
 * dentro del UnitOfWork del BFF (nunca fuera de él). Los datos se mapean
 * de snake_case (DB) a camelCase (dominio), y las audiencias se agregan
 * con `array_agg` en la misma consulta para devolver el evento completo.
 */
export class PostgresEventoRepository implements IEventoRepository {
  async crear(
    tx: DbTx,
    input: {
      titulo: string;
      descripcion: string | null;
      tipo: 'OFICIAL' | 'PERSONAL' | 'INSTITUCIONAL' | 'FERIADO';
      usuarioId: string;
      inicioAt: string;
      finAt: string | null;
      diaCompleto: boolean;
      lugar: string | null;
    },
  ): Promise<Evento> {
    const result = await tx.query<{ id: string }>(
      `INSERT INTO eventos (titulo, descripcion, tipo, usuario_id, inicio_at, fin_at, dia_completo, lugar)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        input.titulo,
        input.descripcion,
        input.tipo,
        input.usuarioId,
        input.inicioAt,
        input.finAt,
        input.diaCompleto,
        input.lugar,
      ],
    );
    const id = result.rows[0]?.id;
    if (!id) throw new Error('No se pudo crear el evento');
    const fetched = await this.buscarPorId(tx, id);
    if (!fetched) throw new Error('No se pudo recuperar el evento recién creado');
    return fetched;
  }

  async agregarAudiencias(tx: DbTx, eventoId: string, decanatoIds: number[]): Promise<void> {
    if (decanatoIds.length === 0) return;
    await tx.query(
      'INSERT INTO evento_audiencias (evento_id, decanato_id) SELECT $1, unnest($2::int[])',
      [eventoId, decanatoIds],
    );
  }

  async buscarPorId(tx: DbTx, id: string): Promise<Evento | null> {
    const result = await tx.query<EventoRow>(
      `${BASE_SELECT} WHERE e.id = $1 GROUP BY e.id`,
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  async listar(
    tx: DbTx,
    filtro: {
      desde: Date;
      hasta: Date;
      limit: number;
      offset: number;
      usuarioId: string;
      decanatoId: number | null;
      incluirOficiales: 'todos' | 'agregados';
      /** Recorte por naturaleza (consola de gestión). */
      tipo?: TipoEvento;
      /** Búsqueda textual título O lugar (consola de gestión). */
      q?: string;
    },
  ): Promise<Evento[]> {
    const { whereSql, params } = this.construirWhere(filtro);
    params.push(filtro.limit, filtro.offset);

    const rows = await tx.query<EventoRow>(
      `${BASE_SELECT}
        ${whereSql}
        GROUP BY e.id
        ORDER BY e.inicio_at ASC
        LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );

    return this.decorarParticipaciones(tx, filtro.usuarioId, rows.rows);
  }

  async contar(
    tx: DbTx,
    filtro: {
      desde: Date;
      hasta: Date;
      usuarioId: string;
      decanatoId: number | null;
      incluirOficiales: 'todos' | 'agregados';
      /** Recorte por naturaleza (consola de gestión). */
      tipo?: TipoEvento;
      /** Búsqueda textual título O lugar (consola de gestión). */
      q?: string;
    },
  ): Promise<number> {
    const { whereSql, params } = this.construirWhere(filtro);
    // Sin LEFT JOIN de audiencias (el WHERE no lo usa) ni LIMIT: el total
    // del rango completo. RLS recorta con las mismas claims que listar.
    const result = await tx.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM eventos e ${whereSql}`,
      params,
    );
    return result.rows[0]?.n ?? 0;
  }

  private construirWhere(
    filtro: {
      desde: Date;
      hasta: Date;
      usuarioId: string;
      decanatoId: number | null;
      incluirOficiales: 'todos' | 'agregados';
      tipo?: TipoEvento;
      q?: string;
    },
  ): { whereSql: string; params: (Date | string | number)[] } {
    const params: (Date | string | number)[] = [filtro.desde, filtro.hasta];
    const where: string[] = ['e.inicio_at >= $1', 'e.inicio_at <= $2'];

    // Agenda: los OFICIALES entran si el usuario los agregó
    // (`evento_participantes`) o si su decanato está en la audiencia del
    // evento (evento de decanato = automático y fijo). Los OFICIALES globales
    // (sin audiencia) siguen siendo opt-in. PERSONAL, INSTITUCIONAL y
    // FERIADO entran según los deje RLS.
    if (filtro.incluirOficiales === 'agregados') {
      params.push(filtro.usuarioId);
      const usuarioParam = `$${params.length}`;
      let audienciaSql = '';
      if (filtro.decanatoId !== null) {
        params.push(filtro.decanatoId);
        audienciaSql = `
          OR EXISTS (
            SELECT 1 FROM evento_audiencias ea
            WHERE ea.evento_id = e.id AND ea.decanato_id = $${params.length}
          )`;
      }
      where.push(
        `(
          e.tipo <> 'OFICIAL'
          OR EXISTS (
            SELECT 1 FROM evento_participantes ep
            WHERE ep.evento_id = e.id AND ep.usuario_id = ${usuarioParam}
          )${audienciaSql}
        )`,
      );
    }

    // Filtros del staff (consola de gestión): recorte por naturaleza y
    // búsqueda título O lugar. Con el FILTER de array_agg intacto, el
    // GROUP BY e.id tolera el extra sin inflar filas.
    if (filtro.tipo) {
      params.push(filtro.tipo);
      where.push(`e.tipo = $${params.length}`);
    }
    if (filtro.q) {
      params.push(`%${filtro.q}%`);
      const marcador = `$${params.length}`;
      where.push(`(e.titulo ILIKE ${marcador} OR e.lugar ILIKE ${marcador})`);
    }

    return { whereSql: `WHERE ${where.join(' AND ')}`, params };
  }

  async participar(tx: DbTx, eventoId: string, usuarioId: string): Promise<void> {
    await tx.query(
      `INSERT INTO evento_participantes (evento_id, usuario_id)
       VALUES ($1, $2)
       ON CONFLICT (evento_id, usuario_id) DO NOTHING`,
      [eventoId, usuarioId],
    );
  }

  async abandonar(tx: DbTx, eventoId: string, usuarioId: string): Promise<void> {
    await tx.query(
      'DELETE FROM evento_participantes WHERE evento_id = $1 AND usuario_id = $2',
      [eventoId, usuarioId],
    );
  }

  async participacionIds(tx: DbTx, usuarioId: string, eventoIds: string[]): Promise<string[]> {
    if (eventoIds.length === 0) return [];
    const r = await tx.query<{ evento_id: string }>(
      'SELECT evento_id FROM evento_participantes WHERE usuario_id = $1 AND evento_id = ANY($2::uuid[])',
      [usuarioId, eventoIds],
    );
    return r.rows.map((row) => row.evento_id);
  }

  /** Conteo de la agenda (`evento_participantes`) de un evento. Stats de staff. */
  async contarParticipantes(tx: DbTx, eventoId: string): Promise<number> {
    const r = await tx.query<{ total: string }>(
      'SELECT count(*)::text AS total FROM evento_participantes WHERE evento_id = $1',
      [eventoId],
    );
    return Number(r.rows[0]?.total ?? 0);
  }

  /** Decora rows de eventos con `participo` (una sola consulta extra). */
  private async decorarParticipaciones(
    tx: DbTx,
    usuarioId: string,
    rows: EventoRow[],
  ): Promise<Evento[]> {
    const eventos = rows.map((row) => mapRow(row, false));
    const ids = new Set(eventos.map((e) => e.id));
    const participantes = await this.participacionIds(tx, usuarioId, [...ids]);
    const set = new Set(participantes);
    for (const evento of eventos) {
      evento.participo = set.has(evento.id);
    }
    return eventos;
  }

  async actualizar(
    tx: DbTx,
    id: string,
    input: {
      titulo?: string;
      descripcion?: string | null;
      inicioAt?: string;
      finAt?: string | null;
      diaCompleto?: boolean;
      lugar?: string | null;
      decanatoIds?: number[];
    },
  ): Promise<Evento | null> {
    const sets: string[] = [];
    const values: (string | number | boolean | null)[] = [];

    if (input.titulo !== undefined) {
      sets.push(`titulo = $${sets.length + 1}`);
      values.push(input.titulo);
    }
    if (input.descripcion !== undefined) {
      sets.push(`descripcion = $${sets.length + 1}`);
      values.push(input.descripcion);
    }
    if (input.inicioAt !== undefined) {
      sets.push(`inicio_at = $${sets.length + 1}`);
      values.push(input.inicioAt);
    }
    if (input.finAt !== undefined) {
      sets.push(`fin_at = $${sets.length + 1}`);
      values.push(input.finAt);
    }
    if (input.diaCompleto !== undefined) {
      sets.push(`dia_completo = $${sets.length + 1}`);
      values.push(input.diaCompleto);
    }
    if (input.lugar !== undefined) {
      sets.push(`lugar = $${sets.length + 1}`);
      values.push(input.lugar);
    }

    if (sets.length > 0) {
      values.push(id);
      await tx.query(
        `UPDATE eventos SET ${sets.join(', ')} WHERE id = $${values.length}`,
        values,
      );
    }

    if (input.decanatoIds !== undefined) {
      await tx.query('DELETE FROM evento_audiencias WHERE evento_id = $1', [id]);
      await this.agregarAudiencias(tx, id, input.decanatoIds);
    }

    return this.buscarPorId(tx, id);
  }

  async eliminar(tx: DbTx, id: string): Promise<boolean> {
    const result = await tx.query<{ id: string }>(
      'DELETE FROM eventos WHERE id = $1 RETURNING id',
      [id],
    );
    return result.rows.length > 0;
  }

  async eventosConRecordatorioPendiente(
    tx: DbTx,
    ventanaSegundos: number,
  ): Promise<RecordatorioPendiente[]> {
    // Calculamos ambos disparos estándar (DIA_ANTES y PROXIMO) según si el
    // evento es de todo el día (09:00 del día anterior / 08:00 del mismo día
    // en America/Caracas) o con hora (-24 h / -2 h sobre inicio_at). El filtro
    // previo sobre e.inicio_at acota el escaneo al índice de fechas.
    const result = await tx.query<RecordatorioPendienteRow>(
      `WITH disparos AS (
         SELECT
           e.id,
           h.hito,
           CASE
             WHEN h.hito = 'DIA_ANTES' AND e.dia_completo THEN
               (((e.inicio_at AT TIME ZONE 'America/Caracas')::date - 1) + TIME '09:00:00') AT TIME ZONE 'America/Caracas'
             WHEN h.hito = 'DIA_ANTES' THEN
               e.inicio_at - interval '24 hours'
             WHEN h.hito = 'PROXIMO' AND e.dia_completo THEN
               ((e.inicio_at AT TIME ZONE 'America/Caracas')::date + TIME '08:00:00') AT TIME ZONE 'America/Caracas'
             ELSE
               e.inicio_at - interval '2 hours'
           END AS disparo_at
         FROM eventos e
         CROSS JOIN (VALUES ('DIA_ANTES'), ('PROXIMO')) AS h(hito)
         WHERE e.inicio_at >= now() - ($1 || ' seconds')::interval - interval '2 days'
           AND e.inicio_at <= now() + interval '2 days'
       )
       SELECT
         e.*,
         d.hito,
         (SELECT dec.nombre
            FROM usuario_perfiles up
            JOIN roles r ON r.id = up.rol_id
            JOIN decanatos dec ON dec.id = up.decanato_id
           WHERE up.usuario_id = e.usuario_id
             AND r.nombre = 'COMUNICADOR'
             AND e.tipo = 'OFICIAL'
             AND EXISTS (
               SELECT 1
                 FROM evento_audiencias ea2
                WHERE ea2.evento_id = e.id
                  AND ea2.decanato_id = up.decanato_id
             )
           LIMIT 1) AS organizador_decanato,
         COALESCE(array_agg(ea.decanato_id) FILTER (WHERE ea.decanato_id IS NOT NULL), '{}') AS decanato_ids
       FROM disparos d
       JOIN eventos e ON e.id = d.id
       LEFT JOIN evento_audiencias ea ON ea.evento_id = e.id
       WHERE d.disparo_at BETWEEN now() - ($1 || ' seconds')::interval AND now()
       GROUP BY e.id, d.hito`,
      [String(ventanaSegundos)],
    );
    return result.rows.map((row) => ({ evento: mapRow(row, false), hito: row.hito }));
  }

  async destinatariosDeEvento(tx: DbTx, evento: Evento): Promise<string[]> {
    if (evento.tipo === 'PERSONAL') {
      return [evento.usuarioId];
    }
    // OFICIAL con audiencia de decanato: participantes explícitos + todos los
    // usuarios de esos decanatos (la agenda de decanato es automática). El
    // OFICIAL global sigue siendo opt-in: solo participantes. La notificación
    // de "nuevo evento oficial" la maneja el fan-out de EVENTO_OFICIAL_CREADO.
    if (evento.tipo === 'OFICIAL') {
      if (evento.decanatoIds.length === 0) {
        const r = await tx.query<{ usuario_id: string }>(
          'SELECT usuario_id FROM evento_participantes WHERE evento_id = $1',
          [evento.id],
        );
        return r.rows.map((row) => row.usuario_id);
      }
      const r = await tx.query<{ usuario_id: string }>(
        `SELECT usuario_id FROM evento_participantes WHERE evento_id = $1
         UNION
         SELECT DISTINCT usuario_id FROM usuario_perfiles WHERE decanato_id = ANY($2::int[])`,
        [evento.id, evento.decanatoIds],
      );
      return r.rows.map((row) => row.usuario_id);
    }
    // INSTITUCIONAL/FERIADO: audiencia GLOBAL = todos los usuarios;
    // específica = usuarios de esos decanatos. Excluye al creador (patrón
    // preexistente para no duplicar notificaciones con el fan-out inicial).
    if (evento.decanatoIds.length === 0) {
      const r = await tx.query<{ id: string }>(
        'SELECT id FROM usuarios WHERE id <> $1',
        [evento.usuarioId],
      );
      return r.rows.map((row) => row.id);
    }
    const r = await tx.query<{ id: string }>(
      `SELECT DISTINCT usuario_id AS id
         FROM usuario_perfiles
        WHERE usuario_id <> $1
          AND decanato_id = ANY($2::int[])`,
      [evento.usuarioId, evento.decanatoIds],
    );
    return r.rows.map((row) => row.id);
  }

  async filtrarYaEnviados(
    tx: DbTx,
    eventoId: string,
    hito: HitoRecordatorio,
    usuarioIds: string[],
  ): Promise<string[]> {
    if (usuarioIds.length === 0) return [];
    const r = await tx.query<{ usuario_id: string }>(
      'SELECT usuario_id FROM evento_recordatorios_enviados WHERE evento_id = $1 AND hito = $2 AND usuario_id = ANY($3::uuid[])',
      [eventoId, hito, usuarioIds],
    );
    const yaEnviados = new Set(r.rows.map((row) => row.usuario_id));
    return usuarioIds.filter((id) => !yaEnviados.has(id));
  }

  async marcarRecordatoriosEnviados(
    tx: DbTx,
    eventoId: string,
    hito: HitoRecordatorio,
    usuarioIds: string[],
  ): Promise<void> {
    if (usuarioIds.length === 0) return;
    await tx.query(
      'INSERT INTO evento_recordatorios_enviados (evento_id, usuario_id, hito) SELECT $1, unnest($2::uuid[]), $3 ON CONFLICT DO NOTHING',
      [eventoId, usuarioIds, hito],
    );
  }
}
