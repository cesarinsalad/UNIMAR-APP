import type { DbTx } from '../../../shared/kernel/db';
import { FiltroListadoComunicados } from '../domain/ports';
import type { IComunicadoRepository } from '../domain/ports';
import type {
  AlcanceComunicado,
  Comunicado,
  Estado,
  EstadisticasComunicado,
  TipoComunicado,
  TrimestreSegmentacion,
} from '../domain/comunicado';
import { ESTADOS } from '../domain/comunicado';

interface ComunicadoRow {
  id: string;
  titulo: string;
  cuerpo: string;
  autor_id: string;
  autor_nombre: string;
  /** ?? 'COMUNICADO': tolera una DB todavía sin la migración de avisos. */
  tipo?: TipoComunicado;
  decanato_emisor_id?: number | null;
  estado: Estado;
  aprobado_por: string | null;
  motivo_rechazo: string | null;
  publicado_at: Date | null;
  programado_para: Date | null;
  expira_at: Date | null;
  imagen_path: string | null;
  imagen_pie: string | null;
  categoria: string | null;
  created_at: Date;
  updated_at: Date;
  decanato_ids: number[];
  carrera_ids?: number[];
  pensum_ids?: number[];
  trimestres?: string[];
  lecturas_count?: number;
}

function mapRow(row: ComunicadoRow): Comunicado {
  return {
    id: row.id,
    titulo: row.titulo,
    cuerpo: row.cuerpo,
    autorId: row.autor_id,
    tipo: row.tipo ?? 'COMUNICADO',
    decanatoEmisorId: row.decanato_emisor_id ?? null,
    estado: row.estado,
    aprobadoPor: row.aprobado_por,
    motivoRechazo: row.motivo_rechazo,
    publicadoAt: row.publicado_at,
    programadoPara: row.programado_para,
    expiraAt: row.expira_at,
    // ?? null: tolera DB sin migrar (columnas nuevas ausentes en c.*) —
    // undefined rompería el gate `!== null` del cliente y las puertas lógicas.
    imagenPath: row.imagen_path ?? null,
    imagenPie: row.imagen_pie ?? null,
    categoria: row.categoria as Comunicado['categoria'],
    autorNombre: row.autor_nombre,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    // El aviso no usa la tabla pivote: su emisor ES su audiencia. Derivarlo
    // aquí mantiene también el fan-out y el destacado del cliente.
    decanatoIds:
      (row.tipo ?? 'COMUNICADO') === 'AVISO_DECANATO' && row.decanato_emisor_id
        ? [row.decanato_emisor_id]
        : row.decanato_ids ?? [],
    carreraIds: row.carrera_ids ?? [],
    pensumIds: row.pensum_ids ?? [],
    trimestres: (row.trimestres ?? []) as TrimestreSegmentacion[],
    // ?? 0: tolera DB sin la subquery (o comunicado_lecturas vacía).
    lecturasCount: row.lecturas_count ?? 0,
  };
}

// `autor_nombre`, `lecturas_count` y los 3 niveles de audiencia vienen como
// subconsultas correlacionadas sobre `c`: evita el producto cartesiano de
// múltiples LEFT JOINs con GROUP BY y mantiene el WHERE compartido con `contar`.
const BASE_SELECT = `
  SELECT
    c.*,
    (SELECT u.nombre FROM usuarios u WHERE u.id = c.autor_id) AS autor_nombre,
    (SELECT count(*)::int FROM comunicado_lecturas l WHERE l.comunicado_id = c.id) AS lecturas_count,
    COALESCE(
      ARRAY(
        SELECT ca.decanato_id
          FROM comunicado_audiencias ca
         WHERE ca.comunicado_id = c.id
         ORDER BY ca.decanato_id
      ),
      '{}'
    ) AS decanato_ids,
    COALESCE(
      ARRAY(
        SELECT cac.carrera_id
          FROM comunicado_audiencia_carreras cac
         WHERE cac.comunicado_id = c.id
         ORDER BY cac.carrera_id
      ),
      '{}'
    ) AS carrera_ids,
    COALESCE(
      ARRAY(
        SELECT cap.pensum_id
          FROM comunicado_audiencia_pensums cap
         WHERE cap.comunicado_id = c.id
         ORDER BY cap.pensum_id
      ),
      '{}'
    ) AS pensum_ids,
    COALESCE(
      ARRAY(
        SELECT cat.trimestre
          FROM comunicado_audiencia_trimestres cat
         WHERE cat.comunicado_id = c.id
         ORDER BY CASE WHEN cat.trimestre = 'EGRESADO' THEN 99 ELSE cat.trimestre::int END
      ),
      '{}'
    ) AS trimestres
  FROM comunicados c
`;

// Filtro del repositorio = el del puerto (documentado en domain/ports.ts).
type FiltroComunicados = FiltroListadoComunicados;

/**
 * Constructor de WHERE compartido entre `listar` y `contar`: el total y los
 * items se calculan con exactamente el mismo filtro, así la paginación
 * nunca desincroniza. Referencias solo a `c.*` (sin JOIN de audiencias),
 * lo que permite que `contar` no necesite el LEFT JOIN.
 */
function construirWhere(filtro: FiltroComunicados): {
  whereSql: string;
  params: (string | number)[];
} {
  const params: (string | number)[] = [];
  const where: string[] = [
    'c.deleted_at IS NULL',
    "(c.estado <> 'BORRADOR' OR c.autor_id = (auth.jwt() ->> 'sub')::uuid)",
  ];

  if (filtro.estado) {
    params.push(filtro.estado);
    where.push(`c.estado = $${params.length}`);
  }
  if (filtro.categoria) {
    params.push(filtro.categoria);
    where.push(`c.categoria = $${params.length}`);
  }
  if (filtro.q) {
    params.push(`%${filtro.q}%`);
    where.push(`(c.titulo ILIKE $${params.length} OR c.cuerpo ILIKE $${params.length})`);
  }
  if (filtro.decanatoId !== undefined) {
    params.push(filtro.decanatoId);
    where.push(
      // Un aviso pertenece al decanato emisor; un comunicado normal alcanza
      // al decanato por audiencia o por ser GLOBAL (sin filas pivote).
      `((c.tipo = 'AVISO_DECANATO' AND c.decanato_emisor_id = $${params.length})
       OR (c.tipo = 'COMUNICADO' AND (
         NOT EXISTS (
           SELECT 1 FROM comunicado_audiencias cag
           WHERE cag.comunicado_id = c.id
         )
         OR EXISTS (
           SELECT 1 FROM comunicado_audiencias cad
           WHERE cad.comunicado_id = c.id AND cad.decanato_id = $${params.length}
         )
       )))`,
    );
  }
  if (filtro.carreraId !== undefined) {
    params.push(filtro.carreraId);
    where.push(
      // Coincidencia estricta por segmentación declarada: solo publicaciones
      // dirigidas explícitamente a esa carrera (excluye las dirigidas a todas).
      `EXISTS (
        SELECT 1 FROM comunicado_audiencia_carreras cac
         WHERE cac.comunicado_id = c.id AND cac.carrera_id = $${params.length}
      )`,
    );
  }
  if (filtro.pensumId !== undefined) {
    params.push(filtro.pensumId);
    where.push(
      // Coincidencia estricta por segmentación declarada: solo publicaciones
      // dirigidas explícitamente a ese plan (excluye las dirigidas a todos).
      `EXISTS (
        SELECT 1 FROM comunicado_audiencia_pensums cap
         WHERE cap.comunicado_id = c.id AND cap.pensum_id = $${params.length}
      )`,
    );
  }
  if (filtro.trimestre !== undefined) {
    params.push(filtro.trimestre);
    where.push(
      // Coincidencia estricta por segmentación declarada: solo publicaciones
      // dirigidas explícitamente a ese trimestre/egresados (excluye las generales).
      `EXISTS (
        SELECT 1 FROM comunicado_audiencia_trimestres cat
         WHERE cat.comunicado_id = c.id AND cat.trimestre = $${params.length}
      )`,
    );
  }
  if (filtro.autorId) {
    params.push(filtro.autorId);
    where.push(`c.autor_id = $${params.length}`);
  }
  if (filtro.excluirAvisos) {
    where.push(`c.tipo = 'COMUNICADO'`);
  }
  if (filtro.gestion) {
    params.push(filtro.gestion.autorId);
    const autorParam = params.length;
    if (filtro.gestion.decanatoId !== null) {
      params.push(filtro.gestion.decanatoId);
      where.push(
        `(c.autor_id = $${autorParam}
          OR c.autor_id IN (
            SELECT up.usuario_id
              FROM usuario_perfiles up
              JOIN roles r ON r.id = up.rol_id
             WHERE up.decanato_id = $${params.length}
               AND r.nombre = 'COMUNICADOR'
          ))`,
      );
    } else {
      where.push(`c.autor_id = $${autorParam}`);
    }
  }

  return { whereSql: where.length > 0 ? `WHERE ${where.join(' AND ')}` : '', params };
}

/**
 * Implementación de IComunicadoRepository sobre PostgreSQL.
 *
 * Disciplina de transacción: cada método recibe una `DbTx` explícita porque la
 * política RLS del componente evalúa los claims del usuario autenticado dentro
 * del UnitOfWork del BFF (nunca fuera de él). Los datos se mapean de
 * snake_case (DB) a camelCase (dominio), y las audiencias se agregan con
 * `array_agg` en la misma consulta para devolver el comunicado completo.
 */
export class PostgresComunicadoRepository implements IComunicadoRepository {
  async crear(
    tx: DbTx,
    input: {
      titulo: string;
      cuerpo: string;
      autorId: string;
      tipo: TipoComunicado;
      decanatoEmisorId: number | null;
      programadoPara: string | null;
      expiraAt: string | null;
      categoria: string;
    },
  ): Promise<Comunicado> {
    const insert = await tx.query<{ id: string }>(
      `INSERT INTO comunicados
         (titulo, cuerpo, autor_id, tipo, decanato_emisor_id,
          programado_para, expira_at, categoria)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        input.titulo,
        input.cuerpo,
        input.autorId,
        input.tipo,
        input.decanatoEmisorId,
        input.programadoPara,
        input.expiraAt,
        input.categoria,
      ],
    );
    const id = insert.rows[0]?.id;
    if (!id) {
      throw new Error('No se pudo crear el comunicado');
    }
    const result = await tx.query<ComunicadoRow>(
      `${BASE_SELECT} WHERE c.id = $1`,
      [id],
    );
    const row = result.rows[0];
    if (!row) {
      throw new Error('No se pudo recuperar el comunicado recién creado');
    }
    return mapRow(row);
  }

  async agregarAudiencias(
    tx: DbTx,
    comunicadoId: string,
    decanatoIds: number[],
  ): Promise<void> {
    if (decanatoIds.length === 0) return;
    await tx.query(
      'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) SELECT $1, unnest($2::int[])',
      [comunicadoId, decanatoIds],
    );
  }

  async agregarAudienciaCarreras(
    tx: DbTx,
    comunicadoId: string,
    carreraIds: number[],
  ): Promise<void> {
    if (carreraIds.length === 0) return;
    await tx.query(
      'INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) SELECT $1, unnest($2::int[]) ON CONFLICT DO NOTHING',
      [comunicadoId, carreraIds],
    );
  }

  async agregarAudienciaTrimestres(
    tx: DbTx,
    comunicadoId: string,
    trimestres: TrimestreSegmentacion[],
  ): Promise<void> {
    if (trimestres.length === 0) return;
    await tx.query(
      'INSERT INTO comunicado_audiencia_trimestres (comunicado_id, trimestre) SELECT $1, unnest($2::text[]) ON CONFLICT DO NOTHING',
      [comunicadoId, trimestres],
    );
  }

  async agregarAudienciaPensums(
    tx: DbTx,
    comunicadoId: string,
    pensumIds: number[],
  ): Promise<void> {
    if (pensumIds.length === 0) return;
    await tx.query(
      'INSERT INTO comunicado_audiencia_pensums (comunicado_id, pensum_id) SELECT $1, unnest($2::int[]) ON CONFLICT DO NOTHING',
      [comunicadoId, pensumIds],
    );
  }

  async obtenerDecanatosDeCarreras(tx: DbTx, carreraIds: number[]): Promise<Map<number, number>> {
    const mapa = new Map<number, number>();
    if (carreraIds.length === 0) return mapa;
    const result = await tx.query<{ id: number; decanato_id: number }>(
      'SELECT id, decanato_id FROM carreras WHERE id = ANY($1::int[])',
      [carreraIds],
    );
    for (const row of result.rows) {
      mapa.set(row.id, row.decanato_id);
    }
    return mapa;
  }

  async obtenerCarrerasDePensums(
    tx: DbTx,
    pensumIds: number[],
  ): Promise<Map<number, { carreraId: number; decanatoId: number }>> {
    const mapa = new Map<number, { carreraId: number; decanatoId: number }>();
    if (pensumIds.length === 0) return mapa;
    const result = await tx.query<{ id: number; carrera_id: number; decanato_id: number }>(
      `SELECT p.id, p.carrera_id, car.decanato_id
         FROM pensums p
         JOIN carreras car ON car.id = p.carrera_id
        WHERE p.id = ANY($1::int[])`,
      [pensumIds],
    );
    for (const row of result.rows) {
      mapa.set(row.id, { carreraId: row.carrera_id, decanatoId: row.decanato_id });
    }
    return mapa;
  }

  async buscarPorId(tx: DbTx, id: string): Promise<Comunicado | null> {
    const result = await tx.query<ComunicadoRow>(
      `${BASE_SELECT} WHERE c.id = $1 AND c.deleted_at IS NULL`,
      [id],
    );
    return result.rows[0] ? mapRow(result.rows[0]) : null;
  }

  async listar(
    tx: DbTx,
    filtro: FiltroComunicados & {
      limit: number;
      offset: number;
    },
  ): Promise<Comunicado[]> {
    const { whereSql, params } = construirWhere(filtro);
    params.push(filtro.limit, filtro.offset);

    const result = await tx.query<ComunicadoRow>(
      `${BASE_SELECT} ${whereSql} ORDER BY c.created_at DESC LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params,
    );
    return result.rows.map(mapRow);
  }

  async contar(tx: DbTx, filtro: FiltroComunicados): Promise<number> {
    const { whereSql, params } = construirWhere(filtro);
    // Sin LEFT JOIN de audiencias (el WHERE no lo usa): un JOIN agrupado
    // inflaría filas sin COUNT(DISTINCT). RLS recorta el count con las
    // mismas claims que el listado (misma tx del UnitOfWork).
    const result = await tx.query<{ n: number }>(
      `SELECT count(*)::int AS n FROM comunicados c ${whereSql}`,
      params,
    );
    return result.rows[0]?.n ?? 0;
  }

  async archivarVencidos(tx: DbTx): Promise<number> {
    // SECURITY DEFINER: el job corre sin claims (uow.run), así que la RLS de
    // UPDATE no dejaría archivar filas de otros autores. La función solo toca
    // PUBLICADO con expira_at <= now() y devuelve el conteo archivado.
    const result = await tx.query<{ n: number }>(
      'SELECT public.archivar_comunicados_vencidos() AS n',
    );
    return result.rows[0]?.n ?? 0;
  }

  async contarPorEstado(tx: DbTx): Promise<Record<Estado, number>> {
    const conteos = Object.fromEntries(ESTADOS.map((e) => [e, 0])) as Record<Estado, number>;
    const result = await tx.query<{ estado: Estado; n: number }>(
      `SELECT estado, count(*)::int AS n
         FROM comunicados c
        WHERE c.deleted_at IS NULL
          AND (c.estado <> 'BORRADOR' OR c.autor_id = (auth.jwt() ->> 'sub')::uuid)
          AND (c.tipo = 'COMUNICADO' OR COALESCE(auth.jwt() ->> 'role', '') <> 'ADMIN')
        GROUP BY estado`,
    );
    for (const row of result.rows) {
      conteos[row.estado] = row.n;
    }
    return conteos;
  }

  async actualizar(
    tx: DbTx,
    id: string,
    input: {
      titulo?: string;
      cuerpo?: string;
      programadoPara?: string | null;
      expiraAt?: string | null;
      categoria?: string;
      decanatoIds?: number[];
      carreraIds?: number[];
      pensumIds?: number[];
      trimestres?: TrimestreSegmentacion[];
      motivoRechazo?: string | null;
    },
  ): Promise<Comunicado | null> {
    const sets: string[] = [];
    const values: (string | Date | null)[] = [];

    if (input.titulo !== undefined) {
      sets.push(`titulo = $${sets.length + 1}`);
      values.push(input.titulo);
    }
    if (input.cuerpo !== undefined) {
      sets.push(`cuerpo = $${sets.length + 1}`);
      values.push(input.cuerpo);
    }
    if (input.programadoPara !== undefined) {
      sets.push(`programado_para = $${sets.length + 1}`);
      values.push(input.programadoPara);
    }
    if (input.expiraAt !== undefined) {
      sets.push(`expira_at = $${sets.length + 1}`);
      values.push(input.expiraAt);
    }
    if (input.categoria !== undefined) {
      sets.push(`categoria = $${sets.length + 1}`);
      values.push(input.categoria);
    }
    if (input.motivoRechazo !== undefined) {
      sets.push(`motivo_rechazo = $${sets.length + 1}`);
      values.push(input.motivoRechazo);
    }

    if (sets.length > 0) {
      values.push(id);
      await tx.query(
        `UPDATE comunicados SET ${sets.join(', ')} WHERE id = $${values.length} AND deleted_at IS NULL`,
        values,
      );
    }

    // Orden estricto para respetar los triggers de coherencia:
    // pensums → carreras → decanatos (borrado) y decanatos → carreras →
    // pensums (inserción).
    if (input.pensumIds !== undefined) {
      await tx.query('DELETE FROM comunicado_audiencia_pensums WHERE comunicado_id = $1', [id]);
    }

    if (input.carreraIds !== undefined) {
      await tx.query('DELETE FROM comunicado_audiencia_carreras WHERE comunicado_id = $1', [id]);
    }

    if (input.decanatoIds !== undefined) {
      await tx.query('DELETE FROM comunicado_audiencias WHERE comunicado_id = $1', [id]);
      await this.agregarAudiencias(tx, id, input.decanatoIds);
    }

    if (input.carreraIds !== undefined) {
      await this.agregarAudienciaCarreras(tx, id, input.carreraIds);
    }

    if (input.pensumIds !== undefined) {
      await this.agregarAudienciaPensums(tx, id, input.pensumIds);
    }

    if (input.trimestres !== undefined) {
      await tx.query('DELETE FROM comunicado_audiencia_trimestres WHERE comunicado_id = $1', [id]);
      await this.agregarAudienciaTrimestres(tx, id, input.trimestres);
    }

    return this.buscarPorId(tx, id);
  }

  async transicionarEstado(
    tx: DbTx,
    id: string,
    input: {
      estado: Estado;
      aprobadoPor?: string | null;
      motivoRechazo?: string | null;
      publicadoAt?: Date | null;
      programadoPara?: string | null;
      expiraAt?: string | null;
    },
  ): Promise<Comunicado | null> {
    const sets: string[] = [];
    const values: (string | Date | null)[] = [];

    sets.push(`estado = $${sets.length + 1}`);
    values.push(input.estado);

    if (input.aprobadoPor !== undefined) {
      sets.push(`aprobado_por = $${sets.length + 1}`);
      values.push(input.aprobadoPor);
    }
    if (input.motivoRechazo !== undefined) {
      sets.push(`motivo_rechazo = $${sets.length + 1}`);
      values.push(input.motivoRechazo);
    }
    if (input.publicadoAt !== undefined) {
      sets.push(`publicado_at = $${sets.length + 1}`);
      values.push(input.publicadoAt);
    }
    if (input.programadoPara !== undefined) {
      sets.push(`programado_para = $${sets.length + 1}`);
      values.push(input.programadoPara);
    }
    if (input.expiraAt !== undefined) {
      sets.push(`expira_at = $${sets.length + 1}`);
      values.push(input.expiraAt);
    }

    values.push(id);
    await tx.query(
      `UPDATE comunicados SET ${sets.join(', ')} WHERE id = $${values.length} AND deleted_at IS NULL`,
      values,
    );

    return this.buscarPorId(tx, id);
  }

  async marcarEliminado(tx: DbTx, id: string, eliminadoPor: string): Promise<boolean> {
    // Borrado lógico: la fila se conserva (trazabilidad y adjuntos intactos)
    // y la RLS de SELECT la oculta al público. El UPDATE está cubierto por
    // `comunicados_update` (autor o ADMIN): si RLS no lo permite, 0 filas.
    const result = await tx.query<{ id: string }>(
      `UPDATE comunicados
          SET deleted_at = now(), deleted_by = $2
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id`,
      [id, eliminadoPor],
    );
    return result.rows.length > 0;
  }

  async registrarLectura(
    tx: DbTx,
    comunicadoId: string,
    usuarioId: string,
  ): Promise<void> {
    // Best-effort: si el usuario del token ya no existe (sesión huérfana tras
    // un `db reset`), la FK de `usuario_id` fallaría y rompería la lectura del
    // comunicado con un 500. Sin fila no hay estadística, pero el detalle
    // sigue siendo legible.
    await tx.query(
      `INSERT INTO comunicado_lecturas (comunicado_id, usuario_id)
       SELECT $1, $2
       WHERE EXISTS (SELECT 1 FROM usuarios WHERE id = $2)
       ON CONFLICT DO NOTHING`,
      [comunicadoId, usuarioId],
    );
  }

  async contarLecturas(tx: DbTx, comunicadoId: string): Promise<number> {
    const result = await tx.query<{ n: number }>(
      'SELECT count(*)::int AS n FROM comunicado_lecturas WHERE comunicado_id = $1',
      [comunicadoId],
    );
    return result.rows[0]?.n ?? 0;
  }

  async marcarInteres(
    tx: DbTx,
    comunicadoId: string,
    usuarioId: string,
  ): Promise<void> {
    // Mismo guard que `registrarLectura`: una sesión huérfana (usuario
    // borrado por un reset) no debe romper la acción con un 500 por FK.
    // La RLS de INSERT revalida comunicado PUBLICADO + fila propia.
    await tx.query(
      `INSERT INTO comunicado_interes (comunicado_id, usuario_id)
       SELECT $1, $2
       WHERE EXISTS (SELECT 1 FROM usuarios WHERE id = $2)
       ON CONFLICT (comunicado_id, usuario_id) DO NOTHING`,
      [comunicadoId, usuarioId],
    );
  }

  async retirarInteres(
    tx: DbTx,
    comunicadoId: string,
    usuarioId: string,
  ): Promise<void> {
    // La política DELETE acota a la fila propia como segunda barrera.
    await tx.query(
      'DELETE FROM comunicado_interes WHERE comunicado_id = $1 AND usuario_id = $2',
      [comunicadoId, usuarioId],
    );
  }

  async estaInteresado(
    tx: DbTx,
    comunicadoId: string,
    usuarioId: string,
  ): Promise<boolean> {
    const result = await tx.query<{ marcado: boolean }>(
      `SELECT EXISTS (
         SELECT 1 FROM comunicado_interes
          WHERE comunicado_id = $1 AND usuario_id = $2
       ) AS marcado`,
      [comunicadoId, usuarioId],
    );
    return result.rows[0]?.marcado ?? false;
  }

  async contarInteresados(tx: DbTx, comunicadoId: string): Promise<number> {
    // Bajo RLS solo autor/ADMIN obtienen el total real; el resto ve 0.
    const result = await tx.query<{ n: number }>(
      'SELECT count(*)::int AS n FROM comunicado_interes WHERE comunicado_id = $1',
      [comunicadoId],
    );
    return result.rows[0]?.n ?? 0;
  }

  async obtenerEstadisticas(
    tx: DbTx,
    comunicadoId: string,
  ): Promise<EstadisticasComunicado | null> {
    // SECURITY DEFINER: cuenta lecturas/interés/audiencia sin chocar con la
    // RLS de filas propias y revalida el alcance del staff en la DB.
    const result = await tx.query<EstadisticasComunicado>(
      'SELECT lecturas, interesados, audiencia FROM public.estadisticas_comunicado($1)',
      [comunicadoId],
    );
    const row = result.rows[0];
    return row
      ? { lecturas: row.lecturas, interesados: row.interesados, audiencia: row.audiencia }
      : null;
  }

  async listarAlcanceComunicados(tx: DbTx, dias: number): Promise<AlcanceComunicado[]> {
    // Agregados bajo una función SECURITY DEFINER: valida claims y alcance
    // por rol sin exponer las filas de `comunicado_lecturas`.
    const result = await tx.query<{
      comunicado_id: string;
      titulo: string;
      publicado_at: Date;
      lecturas: number;
      audiencia: number;
    }>('SELECT * FROM public.alcance_comunicados($1)', [dias]);

    return result.rows.map((row) => ({
      id: row.comunicado_id,
      titulo: row.titulo,
      publicadoAt: row.publicado_at,
      lecturas: row.lecturas,
      audiencia: row.audiencia,
    }));
  }

  async asignarPortada(
    tx: DbTx,
    id: string,
    imagenPath: string | null,
    imagenPie: string | null,
  ): Promise<Comunicado | null> {
    await tx.query(
      'UPDATE comunicados SET imagen_path = $1, imagen_pie = $2 WHERE id = $3 AND deleted_at IS NULL',
      [imagenPath, imagenPie, id],
    );
    return this.buscarPorId(tx, id);
  }
}
