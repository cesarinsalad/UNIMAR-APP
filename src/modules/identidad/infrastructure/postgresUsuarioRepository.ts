import type { DbTx } from '../../../shared/kernel/db';
import type { ISuscriptoresRecordatorioCuotas } from '../../../shared/kernel/recordatorioCuotas';
import { ConflictError, NotFoundError, UnauthorizedError } from '../../../shared/errors';
import type { Role } from '../../../shared/security/rbac';
import { normalizarCedula } from '../../../shared/validation/identidad';
import type {
  CrearUsuarioAdminInput,
  FiltroUsuariosAdmin,
  IAdminUsuariosRepository,
  IPreferenciasRepository,
  IUsuarioRepository,
  ListaUsuariosAdmin,
  PerfilAsignacionInput,
  PerfilUniversitario,
  PerfilUsuario,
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
  pensum_id: number | null;
  trimestre: number | null;
  es_egresado: boolean;
  preferencias: Record<string, unknown>;
}

interface UsuarioAdminRow {
  id: string;
  cedula: string;
  nombre: string;
  email: string;
  rol: Role;
  decanato_id: number | null;
  decanato_nombre: string | null;
  created_at: Date | string;
}

interface PerfilRow {
  id: string;
  usuario_id: string;
  rol: Role;
  decanato_id: number | null;
  decanato_nombre: string | null;
  carrera_id: number | null;
  pensum_id: number | null;
  pensum_codigo: string | null;
  pensum_nombre: string | null;
  trimestre: number | null;
  es_egresado: boolean;
  es_principal: boolean;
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

const SELECT_PERFILES_POR_USUARIOS = `
  SELECT
    up.id,
    up.usuario_id,
    r.nombre AS rol,
    up.decanato_id,
    d.nombre AS decanato_nombre,
    up.carrera_id,
    up.pensum_id,
    p.codigo AS pensum_codigo,
    p.nombre AS pensum_nombre,
    up.trimestre,
    up.es_egresado,
    up.es_principal
  FROM usuario_perfiles up
  JOIN roles r ON r.id = up.rol_id
  LEFT JOIN decanatos d ON d.id = up.decanato_id
  LEFT JOIN pensums p ON p.id = up.pensum_id
  WHERE up.usuario_id = ANY($1::uuid[])
  ORDER BY up.es_principal DESC,
    CASE r.nombre
      WHEN 'ADMIN_SISTEMA' THEN 0
      WHEN 'ADMIN' THEN 1
      WHEN 'COMUNICADOR' THEN 2
      WHEN 'PROFESOR' THEN 3
      WHEN 'PERSONAL' THEN 4
      ELSE 5
    END,
    up.created_at ASC
`;

function mapPerfilRow(row: PerfilRow): PerfilUsuario {
  return {
    id: row.id,
    rol: row.rol,
    decanatoId: row.decanato_id,
    decanatoNombre: row.decanato_nombre,
    carreraId: row.carrera_id,
    pensumId: row.pensum_id,
    pensumCodigo: row.pensum_codigo,
    pensumNombre: row.pensum_nombre,
    trimestre: row.trimestre,
    esEgresado: row.es_egresado,
    esPrincipal: row.es_principal,
  };
}

function mapUsuarioAdmin(row: UsuarioAdminRow, perfiles: PerfilUsuario[]): UsuarioAdmin {
  const principal = perfiles.find((p) => p.esPrincipal) ?? perfiles[0];
  return {
    id: row.id,
    cedula: row.cedula,
    nombre: row.nombre,
    email: row.email,
    rol: principal?.rol ?? row.rol,
    decanatoId: principal ? principal.decanatoId : row.decanato_id,
    decanatoNombre: principal ? principal.decanatoNombre : row.decanato_nombre,
    perfiles,
    createdAt:
      row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function perfilesIguales(
  actuales: readonly PerfilUsuario[],
  nuevos: readonly PerfilAsignacionInput[],
): boolean {
  if (actuales.length !== nuevos.length) return false;
  const porRol = new Map(actuales.map((p) => [p.rol, p]));
  for (const n of nuevos) {
    const a = porRol.get(n.rol);
    if (!a || a.decanatoId !== n.decanatoId || a.esPrincipal !== n.esPrincipal) {
      return false;
    }
  }
  return true;
}

/**
 * Implementación de IUsuarioRepository sobre PostgreSQL.
 *
 * Detalle clave del upsert: `ON CONFLICT (cedula) DO UPDATE` actualiza nombre y
 * email en `usuarios`, y sincroniza `decanato_id`, `carrera_id`, `trimestre` y
 * `es_egresado` **únicamente** en el perfil `ESTUDIANTE` dentro de
 * `usuario_perfiles` (si existe). Los perfiles no-estudiante conservan siempre
 * su rol y adscripción decanal.
 */
export class PostgresUsuarioRepository
  implements
    IUsuarioRepository,
    IPreferenciasRepository,
    ISuscriptoresRecordatorioCuotas,
    IAdminUsuariosRepository
{
  private async cargarPerfilesPorUsuarios(
    tx: DbTx,
    usuarioIds: string[],
  ): Promise<Map<string, PerfilUsuario[]>> {
    const mapa = new Map<string, PerfilUsuario[]>();
    if (usuarioIds.length === 0) return mapa;
    const result = await tx.query<PerfilRow>(SELECT_PERFILES_POR_USUARIOS, [usuarioIds]);
    for (const row of result.rows) {
      const lista = mapa.get(row.usuario_id) ?? [];
      lista.push(mapPerfilRow(row));
      mapa.set(row.usuario_id, lista);
    }
    return mapa;
  }

  async listarPerfilesUsuario(tx: DbTx, usuarioId: string): Promise<PerfilUsuario[]> {
    const mapa = await this.cargarPerfilesPorUsuarios(tx, [usuarioId]);
    return mapa.get(usuarioId) ?? [];
  }

  async obtenerUsuarioConPerfiles(tx: DbTx, usuarioId: string): Promise<Usuario | null> {
    const result = await tx.query<UsuarioRow>(
      `SELECT
         u.id,
         u.cedula,
         u.nombre,
         r.nombre AS rol_nombre,
         u.decanato_id,
         u.carrera_id,
         u.pensum_id,
         u.trimestre,
         u.es_egresado,
         u.preferencias
       FROM usuarios u
       JOIN roles r ON r.id = u.rol_id
      WHERE u.id = $1`,
      [usuarioId],
    );
    const row = result.rows[0];
    if (!row) return null;

    const perfiles = await this.listarPerfilesUsuario(tx, row.id);
    const principal = perfiles.find((p) => p.esPrincipal) ?? perfiles[0];

    return {
      id: row.id,
      cedula: row.cedula,
      nombre: row.nombre,
      rolNombre: principal?.rol ?? row.rol_nombre,
      decanatoId: principal ? principal.decanatoId : row.decanato_id,
      carreraId: principal ? principal.carreraId : row.carrera_id,
      pensumId: principal ? principal.pensumId : row.pensum_id,
      trimestre: principal ? principal.trimestre : row.trimestre,
      esEgresado: principal ? principal.esEgresado : row.es_egresado,
      preferencias: row.preferencias,
      perfiles,
    };
  }

  async upsertDesdePerfil(tx: DbTx, perfil: PerfilUniversitario): Promise<Usuario> {
    const esEgresado = perfil.esEgresado ?? null;
    const trimestre = esEgresado === true ? null : (perfil.trimestre ?? null);
    const carreraId = perfil.carreraId ?? null;
    const pensumId = await this.resolverPensumId(tx, carreraId, perfil.pensumCodigo);

    const result = await tx.query<{ id: string; xmax: string }>(
      `
      INSERT INTO usuarios (cedula, nombre, decanato_id, email, rol_id, carrera_id, pensum_id, trimestre, es_egresado)
      VALUES ($1, $2, $3, $4, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), $5, $6, $7, COALESCE($8::boolean, false))
      ON CONFLICT (cedula) DO UPDATE
        SET nombre = EXCLUDED.nombre,
            email = EXCLUDED.email
      RETURNING id, xmax::text
      `,
      [
        perfil.cedula,
        perfil.nombre,
        perfil.decanatoId,
        perfil.email,
        carreraId,
        pensumId,
        trimestre,
        esEgresado,
      ],
    ).catch((err: unknown) => {
      if (
        typeof err === 'object' &&
        err !== null &&
        (err as { code?: string }).code === '23505'
      ) {
        throw new ConflictError(
          'El correo institucional ya está asignado a otra cuenta',
        );
      }
      throw err;
    });

    const inserted = result.rows[0];
    if (!inserted) {
      throw new Error('upsertDesdePerfil no devolvió fila');
    }

    // xmax <> '0' indica que fue UPDATE (usuario ya existente): sincronizamos
    // únicamente su perfil ESTUDIANTE si lo posee, sin tocar otros perfiles.
    if (inserted.xmax !== '0') {
      const syncEst = await tx.query<{ es_principal: boolean }>(
        `UPDATE usuario_perfiles up
            SET decanato_id = COALESCE($2, up.decanato_id),
                carrera_id = COALESCE($3, up.carrera_id),
                pensum_id = CASE
                  -- Si la carrera cambió, el plan anterior ya no aplica: se
                  -- reemplaza por el que trajo la API (o NULL si no trajo).
                  WHEN COALESCE($3, up.carrera_id) IS DISTINCT FROM up.carrera_id
                    THEN $6
                  ELSE COALESCE($6, up.pensum_id)
                END,
                trimestre = CASE
                  WHEN COALESCE($5::boolean, up.es_egresado) THEN NULL
                  ELSE COALESCE($4, up.trimestre)
                END,
                es_egresado = COALESCE($5::boolean, up.es_egresado)
           FROM roles r
          WHERE up.usuario_id = $1
            AND r.id = up.rol_id
            AND r.nombre = 'ESTUDIANTE'
         RETURNING up.es_principal`,
        [inserted.id, perfil.decanatoId, carreraId, trimestre, esEgresado, pensumId],
      );

      if (syncEst.rows[0]?.es_principal) {
        await tx.query(
          `UPDATE usuarios u
              SET decanato_id = up.decanato_id,
                  carrera_id = up.carrera_id,
                  pensum_id = up.pensum_id,
                  trimestre = up.trimestre,
                  es_egresado = up.es_egresado
             FROM usuario_perfiles up
            WHERE u.id = $1
              AND up.usuario_id = u.id
              AND up.es_principal = true`,
          [inserted.id],
        );
      }
    }

    const usuario = await this.obtenerUsuarioConPerfiles(tx, inserted.id);
    if (!usuario) {
      throw new Error('upsertDesdePerfil no pudo recuperar el usuario');
    }
    return usuario;
  }

  /**
   * Resuelve el código oficial del pensum contra el catálogo. Un código
   * desconocido (o sin carrera) deja `pensum_id = NULL` en vez de bloquear el
   * login: el estudiante queda fuera de los segmentos por pensum hasta que el
   * catálogo se actualice o la universidad envíe un código válido.
   */
  private async resolverPensumId(
    tx: DbTx,
    carreraId: number | null,
    codigo: string | null | undefined,
  ): Promise<number | null> {
    const limpio = codigo?.trim();
    if (carreraId === null || !limpio) return null;
    const result = await tx.query<{ id: number }>(
      'SELECT id FROM pensums WHERE carrera_id = $1 AND codigo = $2',
      [carreraId, limpio],
    );
    return result.rows[0]?.id ?? null;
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
    const canonica = normalizarCedula(cedula);
    const result = await tx.query<{ id: string }>(
      'SELECT id FROM usuarios WHERE cedula = $1',
      [canonica],
    );
    const row = result.rows[0];
    if (!row) {
      throw new NotFoundError(`No existe un usuario local con cédula ${canonica}`);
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
        WHERE (u.preferencias -> 'recordatorio_cuotas') = 'true'::jsonb
          AND EXISTS (
            SELECT 1
              FROM usuario_perfiles up
              JOIN roles r ON r.id = up.rol_id
             WHERE up.usuario_id = u.id
               AND r.nombre = 'ESTUDIANTE'
          )`,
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
    if (filtro.rol && filtro.decanatoId !== undefined) {
      params.push(filtro.rol, filtro.decanatoId);
      const rolParam = `$${params.length - 1}`;
      const decParam = `$${params.length}`;
      where.push(
        `EXISTS (
           SELECT 1
             FROM usuario_perfiles up
             JOIN roles rp ON rp.id = up.rol_id
            WHERE up.usuario_id = u.id
              AND rp.nombre = ${rolParam}
              AND up.decanato_id = ${decParam}
         )`,
      );
    } else if (filtro.rol) {
      params.push(filtro.rol);
      where.push(
        `EXISTS (
           SELECT 1
             FROM usuario_perfiles up
             JOIN roles rp ON rp.id = up.rol_id
            WHERE up.usuario_id = u.id
              AND rp.nombre = $${params.length}
         )`,
      );
    } else if (filtro.decanatoId !== undefined) {
      params.push(filtro.decanatoId);
      where.push(
        `EXISTS (
           SELECT 1
             FROM usuario_perfiles up
            WHERE up.usuario_id = u.id
              AND up.decanato_id = $${params.length}
         )`,
      );
    }

    const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

    const countResult = await tx.query<{ total: number }>(
      `SELECT COUNT(*)::int AS total
         FROM usuarios u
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

    const perfilesMap = await this.cargarPerfilesPorUsuarios(
      tx,
      rowsResult.rows.map((r) => r.id),
    );

    return {
      items: rowsResult.rows.map((row) => mapUsuarioAdmin(row, perfilesMap.get(row.id) ?? [])),
      total: countResult.rows[0]?.total ?? 0,
    };
  }

  async contarPorRol(tx: DbTx): Promise<ResumenRol[]> {
    const result = await tx.query<{ rol: Role; total: number }>(
      `SELECT r.nombre AS rol, COUNT(DISTINCT up.usuario_id)::int AS total
         FROM roles r
         LEFT JOIN usuario_perfiles up ON up.rol_id = r.id
        GROUP BY r.id, r.nombre
        ORDER BY r.id ASC`,
    );
    return result.rows;
  }

  async contarTotalUsuarios(tx: DbTx): Promise<number> {
    const result = await tx.query<{ total: number }>(
      'SELECT COUNT(*)::int AS total FROM usuarios',
    );
    return result.rows[0]?.total ?? 0;
  }

  async obtenerUsuarioPorId(tx: DbTx, id: string): Promise<UsuarioAdmin | null> {
    const result = await tx.query<UsuarioAdminRow>(
      `${SELECT_USUARIO_ADMIN}
       WHERE u.id = $1`,
      [id],
    );
    const row = result.rows[0];
    if (!row) return null;
    const perfiles = await this.listarPerfilesUsuario(tx, id);
    return mapUsuarioAdmin(row, perfiles);
  }

  async crearUsuario(tx: DbTx, input: CrearUsuarioAdminInput): Promise<UsuarioAdmin> {
    const principal = input.perfiles.find((p) => p.esPrincipal) ?? input.perfiles[0]!;
    let insertedId: string;
    try {
      const result = await tx.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5)
         RETURNING id`,
        [input.cedula, input.nombre, input.email, principal.rol, principal.decanatoId],
      );
      insertedId = result.rows[0]!.id;
    } catch (err) {
      if (typeof err === 'object' && err !== null && (err as { code?: string }).code === '23505') {
        const constraint = (err as { constraint?: string }).constraint;
        if (constraint === 'usuarios_email_lower_key') {
          throw new ConflictError('Ya existe un usuario registrado con ese correo institucional');
        }
        throw new ConflictError('Ya existe un usuario registrado con esa cédula');
      }
      throw err;
    }

    for (const perfil of input.perfiles) {
      if (perfil.rol === principal.rol) continue;
      await tx.query(
        `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, es_principal)
         VALUES ($1, (SELECT id FROM roles WHERE nombre = $2), $3, false)`,
        [insertedId, perfil.rol, perfil.decanatoId],
      );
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
      perfiles: PerfilAsignacionInput[];
      nombre: string;
      email: string;
    },
  ): Promise<UsuarioAdmin> {
    const existe = await tx.query<{ id: string }>('SELECT id FROM usuarios WHERE id = $1', [id]);
    if (!existe.rows[0]) {
      throw new NotFoundError('Usuario no encontrado');
    }

    const perfilesActuales = await this.listarPerfilesUsuario(tx, id);

    try {
      if (!perfilesIguales(perfilesActuales, cambios.perfiles)) {
        const rolesNuevos = cambios.perfiles.map((p) => p.rol);

        await tx.query(
          `DELETE FROM usuario_perfiles up
            USING roles r
            WHERE up.usuario_id = $1
              AND r.id = up.rol_id
              AND NOT (r.nombre = ANY($2::text[]))`,
          [id, rolesNuevos],
        );

        await tx.query(
          'UPDATE usuario_perfiles SET es_principal = false WHERE usuario_id = $1',
          [id],
        );

        for (const perfil of cambios.perfiles) {
          await tx.query(
            `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, es_principal)
             VALUES ($1, (SELECT id FROM roles WHERE nombre = $2), $3, $4)
             ON CONFLICT (usuario_id, rol_id) DO UPDATE
               SET decanato_id = EXCLUDED.decanato_id,
                   es_principal = EXCLUDED.es_principal,
                   carrera_id = CASE
                     WHEN usuario_perfiles.decanato_id IS DISTINCT FROM EXCLUDED.decanato_id
                       THEN NULL
                     ELSE usuario_perfiles.carrera_id
                   END,
                   pensum_id = CASE
                     WHEN usuario_perfiles.decanato_id IS DISTINCT FROM EXCLUDED.decanato_id
                       THEN NULL
                     ELSE usuario_perfiles.pensum_id
                   END`,
            [id, perfil.rol, perfil.decanatoId, perfil.esPrincipal],
          );
        }

        await tx.query(
          `UPDATE usuarios u
              SET rol_id = up.rol_id,
                  decanato_id = up.decanato_id,
                  carrera_id = up.carrera_id,
                  pensum_id = up.pensum_id,
                  trimestre = up.trimestre,
                  es_egresado = up.es_egresado,
                  nombre = $2,
                  email = $3
             FROM usuario_perfiles up
            WHERE u.id = $1
              AND up.usuario_id = u.id
              AND up.es_principal = true`,
          [id, cambios.nombre, cambios.email],
        );
      } else {
        await tx.query(
          `UPDATE usuarios
              SET nombre = $2,
                  email = $3
            WHERE id = $1`,
          [id, cambios.nombre, cambios.email],
        );
      }
    } catch (err) {
      if (
        typeof err === 'object' &&
        err !== null &&
        (err as { code?: string }).code === '23505'
      ) {
        throw new ConflictError(
          'Ya existe un usuario registrado con ese correo institucional',
        );
      }
      throw err;
    }

    const actualizado = await this.obtenerUsuarioPorId(tx, id);
    if (!actualizado) {
      throw new NotFoundError('Usuario no encontrado');
    }
    return actualizado;
  }

  async contarUsuariosPorRol(tx: DbTx, rol: Role): Promise<number> {
    const result = await tx.query<{ total: number }>(
      `SELECT COUNT(DISTINCT up.usuario_id)::int AS total
         FROM usuario_perfiles up
         JOIN roles r ON r.id = up.rol_id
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
