import type { DbTx } from '../../../shared/kernel/db';
import type { ISuscriptoresRecordatorioCuotas } from '../../../shared/kernel/recordatorioCuotas';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import type { Role } from '../../../shared/security/rbac';
import type {
  CrearUsuarioAdminInput,
  FiltroUsuariosAdmin,
  IAdminUsuariosRepository,
  IPreferenciasRepository,
  IUsuarioRepository,
  ListaUsuariosAdmin,
  PerfilUniversitario,
  PreferenciasUsuario,
  ResumenRol,
  Usuario,
  UsuarioAdmin,
} from '../domain/ports';

interface UsuarioRow {
  id: string;
  cedula: string;
  nombre: string;
  rol_nombre: string;
  decanato_id: number | null;
  carrera_id: number | null;
  trimestre: number | null;
  es_egresado: boolean;
  preferencias: Record<string, unknown>;
}

interface UsuarioAdminRow {
  id: string;
  cedula: string;
  nombre: string;
  email: string | null;
  rol: Role;
  decanato_id: number | null;
  decanato_nombre: string | null;
  created_at: Date | string;
}

const SELECT_USUARIO_ADMIN = `
  SELECT
    u.id,
    u.cedula,
    u.nombre,
    u.email,
    r.nombre AS rol,
    u.decanato_id,
    d.nombre AS decanato_nombre,
    u.created_at
  FROM usuarios u
  JOIN roles r ON r.id = u.rol_id
  LEFT JOIN decanatos d ON d.id = u.decanato_id
`;

function mapUsuarioAdmin(row: UsuarioAdminRow): UsuarioAdmin {
  return {
    id: row.id,
    cedula: row.cedula,
    nombre: row.nombre,
    email: row.email,
    rol: row.rol,
    decanatoId: row.decanato_id,
    decanatoNombre: row.decanato_nombre,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

/**
 * Implementación de IUsuarioRepository sobre PostgreSQL.
 *
 * Detalle clave del upsert: `ON CONFLICT (cedula) DO UPDATE` actualiza nombre,
 * decanato (solo si el usuario es ESTUDIANTE) y email, pero **nunca toca `rol_id`**.
 * Los roles distintos de ESTUDIANTE (PROFESOR, PERSONAL, COMUNICADOR, ADMIN,
 * ADMIN_SISTEMA) los pre-aprovisiona el sistema (seed o administración), y también
 * conservan su `decanato_id` asignado ante un login posterior.
 */
export class PostgresUsuarioRepository
  implements
    IUsuarioRepository,
    IPreferenciasRepository,
    ISuscriptoresRecordatorioCuotas,
    IAdminUsuariosRepository
{
  async upsertDesdePerfil(tx: DbTx, perfil: PerfilUniversitario): Promise<Usuario> {
    const esEgresado = perfil.esEgresado ?? null;
    const trimestre = esEgresado === true ? null : (perfil.trimestre ?? null);
    const carreraId = perfil.carreraId ?? null;

    const result = await tx.query<UsuarioRow>(
      `
      INSERT INTO usuarios (cedula, nombre, decanato_id, email, rol_id, carrera_id, trimestre, es_egresado)
      VALUES ($1, $2, $3, $4, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), $5, $6, COALESCE($7::boolean, false))
      ON CONFLICT (cedula) DO UPDATE
        SET nombre = EXCLUDED.nombre,
            decanato_id = CASE
              WHEN (SELECT nombre FROM roles WHERE id = usuarios.rol_id) = 'ESTUDIANTE'
                THEN COALESCE(EXCLUDED.decanato_id, usuarios.decanato_id)
              ELSE usuarios.decanato_id
            END,
            carrera_id = CASE
              WHEN (SELECT nombre FROM roles WHERE id = usuarios.rol_id) = 'ESTUDIANTE'
                THEN COALESCE(EXCLUDED.carrera_id, usuarios.carrera_id)
              ELSE usuarios.carrera_id
            END,
            trimestre = CASE
              WHEN (SELECT nombre FROM roles WHERE id = usuarios.rol_id) = 'ESTUDIANTE'
                THEN CASE
                  WHEN COALESCE($7::boolean, usuarios.es_egresado) THEN NULL
                  ELSE COALESCE(EXCLUDED.trimestre, usuarios.trimestre)
                END
              ELSE usuarios.trimestre
            END,
            es_egresado = CASE
              WHEN (SELECT nombre FROM roles WHERE id = usuarios.rol_id) = 'ESTUDIANTE'
                THEN COALESCE($7::boolean, usuarios.es_egresado)
              ELSE usuarios.es_egresado
            END,
            email = COALESCE(EXCLUDED.email, usuarios.email)
      RETURNING
        id,
        cedula,
        nombre,
        (SELECT nombre FROM roles WHERE id = usuarios.rol_id) AS rol_nombre,
        decanato_id,
        carrera_id,
        trimestre,
        es_egresado,
        preferencias
      `,
      [
        perfil.cedula,
        perfil.nombre,
        perfil.decanatoId,
        perfil.email ?? null,
        carreraId,
        trimestre,
        esEgresado,
      ],
    );

    const row = result.rows[0];
    if (!row) {
      throw new Error('upsertDesdePerfil no devolvió fila');
    }

    return {
      id: row.id,
      cedula: row.cedula,
      nombre: row.nombre,
      rolNombre: row.rol_nombre,
      decanatoId: row.decanato_id,
      carreraId: row.carrera_id,
      trimestre: row.trimestre,
      esEgresado: row.es_egresado,
      preferencias: row.preferencias,
    };
  }

  /**
   * Implementación de `ICedulaResolver` del shared kernel. El módulo Académico
   * la usa para resolver el `usuarioId` del JWT a la cédula institucional que
   * sirve como llave contra la API de UNIMAR.
   */
  async obtenerCedula(tx: DbTx, usuarioId: string): Promise<string> {
    const result = await tx.query<{ cedula: string }>(
      'SELECT cedula FROM usuarios WHERE id = $1',
      [usuarioId],
    );
    const row = result.rows[0];
    if (!row) {
      // El token es firmado y vigente pero su `sub` ya no existe (p. ej. tras
      // `supabase db reset`). Es una sesión huérfana, no un recurso ausente:
      // 401 para que el cliente desloguee y se re-autentique.
      throw new UnauthorizedError('Sesión inválida: el usuario del token ya no existe');
    }
    return row.cedula;
  }

  /**
   * Implementación de `IUsuarioIdResolver` del shared kernel. La usa el caso
   * de uso `PublicarNota` para resolver la cédula del estudiante a su UUID
   * interno (necesario para insertar la notificación dirigida a él).
   */
  async obtenerUsuarioIdPorCedula(tx: DbTx, cedula: string): Promise<string> {
    const result = await tx.query<{ id: string }>(
      'SELECT id FROM usuarios WHERE cedula = $1',
      [cedula],
    );
    const row = result.rows[0];
    if (!row) {
      throw new NotFoundError(`No existe un usuario local con cédula ${cedula}`);
    }
    return row.id;
  }

  async obtenerPreferencias(tx: DbTx, usuarioId: string): Promise<PreferenciasUsuario> {
    const result = await tx.query<{ recordatorio_cuotas: boolean }>(
      `SELECT COALESCE((preferencias -> 'recordatorio_cuotas') = 'true'::jsonb, false) AS recordatorio_cuotas
         FROM usuarios
        WHERE id = $1`,
      [usuarioId],
    );
    const row = result.rows[0];
    if (!row) {
      throw new UnauthorizedError('Sesión inválida: el usuario del token ya no existe');
    }
    return { recordatorioCuotas: row.recordatorio_cuotas };
  }

  async actualizarRecordatorioCuotas(
    tx: DbTx,
    usuarioId: string,
    activo: boolean,
  ): Promise<PreferenciasUsuario> {
    const result = await tx.query<{ recordatorio_cuotas: boolean }>(
      `UPDATE usuarios
          SET preferencias = jsonb_set(
                COALESCE(preferencias, '{}'::jsonb),
                '{recordatorio_cuotas}',
                to_jsonb($2::boolean),
                true
              )
        WHERE id = $1
       RETURNING COALESCE((preferencias -> 'recordatorio_cuotas') = 'true'::jsonb, false) AS recordatorio_cuotas`,
      [usuarioId, activo],
    );
    const row = result.rows[0];
    if (!row) {
      throw new UnauthorizedError('Sesión inválida: el usuario del token ya no existe');
    }
    return { recordatorioCuotas: row.recordatorio_cuotas };
  }

  async listarEstudiantesConRecordatorioCuotas(tx: DbTx): Promise<string[]> {
    const result = await tx.query<{ id: string }>(
      `SELECT u.id
         FROM usuarios u
         JOIN roles r ON r.id = u.rol_id
        WHERE r.nombre = 'ESTUDIANTE'
          AND (u.preferencias -> 'recordatorio_cuotas') = 'true'::jsonb`,
    );
    return result.rows.map((row) => row.id);
  }

  async listarUsuarios(tx: DbTx, filtro: FiltroUsuariosAdmin): Promise<ListaUsuariosAdmin> {
    const params: (string | number)[] = [];
    const where: string[] = [];

    if (filtro.q) {
      const escaped = filtro.q.replace(/[\\%_]/g, '\\$&');
      params.push(`%${escaped}%`);
      const p = `$${params.length}`;
      where.push(
        `(u.nombre ILIKE ${p} ESCAPE '\\' OR u.cedula ILIKE ${p} ESCAPE '\\' OR COALESCE(u.email, '') ILIKE ${p} ESCAPE '\\')`,
      );
    }
    if (filtro.rol) {
      params.push(filtro.rol);
      where.push(`r.nombre = $${params.length}`);
    }
    if (filtro.decanatoId !== undefined) {
      params.push(filtro.decanatoId);
      where.push(`u.decanato_id = $${params.length}`);
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const countResult = await tx.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM usuarios u
         JOIN roles r ON r.id = u.rol_id
        ${whereSql}`,
      params,
    );

    const limitParam = params.length + 1;
    const offsetParam = params.length + 2;
    const rowsResult = await tx.query<UsuarioAdminRow>(
      `${SELECT_USUARIO_ADMIN}
       ${whereSql}
       ORDER BY u.created_at DESC,
         CASE r.nombre
           WHEN 'ADMIN_SISTEMA' THEN 0
           WHEN 'ADMIN' THEN 1
           WHEN 'COMUNICADOR' THEN 2
           WHEN 'PROFESOR' THEN 3
           WHEN 'PERSONAL' THEN 4
           ELSE 5
         END,
         lower(u.nombre) ASC,
         u.id ASC
       LIMIT $${limitParam} OFFSET $${offsetParam}`,
      [...params, filtro.limit, filtro.offset],
    );

    return {
      items: rowsResult.rows.map(mapUsuarioAdmin),
      total: countResult.rows[0]?.total ?? 0,
    };
  }

  async contarPorRol(tx: DbTx): Promise<ResumenRol[]> {
    const result = await tx.query<{ rol: Role; total: number }>(
      `SELECT r.nombre AS rol, COUNT(u.id)::int AS total
         FROM roles r
         LEFT JOIN usuarios u ON u.rol_id = r.id
        GROUP BY r.id, r.nombre
        ORDER BY r.id ASC`,
    );
    return result.rows;
  }

  async obtenerUsuarioPorId(tx: DbTx, id: string): Promise<UsuarioAdmin | null> {
    const result = await tx.query<UsuarioAdminRow>(
      `${SELECT_USUARIO_ADMIN}
       WHERE u.id = $1`,
      [id],
    );
    const row = result.rows[0];
    return row ? mapUsuarioAdmin(row) : null;
  }

  async crearUsuario(tx: DbTx, input: CrearUsuarioAdminInput): Promise<UsuarioAdmin> {
    let insertedId: string;
    try {
      const result = await tx.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5)
         RETURNING id`,
        [input.cedula, input.nombre, input.email, input.rol, input.decanatoId],
      );
      insertedId = result.rows[0]!.id;
    } catch (err) {
      if (typeof err === 'object' && err !== null && (err as { code?: string }).code === '23505') {
        throw new ConflictError('Ya existe un usuario registrado con esa cédula');
      }
      throw err;
    }

    const creado = await this.obtenerUsuarioPorId(tx, insertedId);
    if (!creado) {
      throw new Error('crearUsuario no pudo recuperar el usuario recién creado');
    }
    return creado;
  }

  async actualizarUsuario(
    tx: DbTx,
    id: string,
    cambios: {
      rol: Role;
      decanatoId: number | null;
      nombre: string;
      email: string | null;
    },
  ): Promise<UsuarioAdmin> {
    const result = await tx.query<{ id: string }>(
      `UPDATE usuarios
          SET rol_id = (SELECT id FROM roles WHERE nombre = $2),
              decanato_id = $3,
              nombre = $4,
              email = $5
        WHERE id = $1
       RETURNING id`,
      [id, cambios.rol, cambios.decanatoId, cambios.nombre, cambios.email],
    );
    if (!result.rows[0]) {
      throw new NotFoundError('Usuario no encontrado');
    }
    const actualizado = await this.obtenerUsuarioPorId(tx, id);
    if (!actualizado) {
      throw new NotFoundError('Usuario no encontrado');
    }
    return actualizado;
  }

  async contarUsuariosPorRol(tx: DbTx, rol: Role): Promise<number> {
    const result = await tx.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM usuarios u
         JOIN roles r ON r.id = u.rol_id
        WHERE r.nombre = $1`,
      [rol],
    );
    return result.rows[0]?.total ?? 0;
  }

  async existeDecanato(tx: DbTx, decanatoId: number): Promise<boolean> {
    const result = await tx.query('SELECT 1 FROM decanatos WHERE id = $1', [decanatoId]);
    return (result.rowCount ?? 0) > 0;
  }
}
