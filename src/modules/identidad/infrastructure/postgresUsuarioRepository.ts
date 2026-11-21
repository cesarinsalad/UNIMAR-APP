import type { DbTx } from '../../../shared/kernel/db';
import type { ISuscriptoresRecordatorioCuotas } from '../../../shared/kernel/recordatorioCuotas';
import { NotFoundError, UnauthorizedError } from '../../../shared/errors';
import type {
  IPreferenciasRepository,
  IUsuarioRepository,
  PerfilUniversitario,
  PreferenciasUsuario,
  Usuario,
} from '../domain/ports';

interface UsuarioRow {
  id: string;
  cedula: string;
  nombre: string;
  rol_nombre: string;
  decanato_id: number | null;
  preferencias: Record<string, unknown>;
}

/**
 * Implementación de IUsuarioRepository sobre PostgreSQL.
 *
 * Detalle clave del upsert: `ON CONFLICT (cedula) DO UPDATE` actualiza nombre,
 * decanato y email, pero **nunca toca `rol_id`**. Los roles distintos de
 * ESTUDIANTE (PROFESOR, PERSONAL, COMUNICADOR, ADMIN, ADMIN_SISTEMA) solo los
 * pre-aprovisiona el sistema (seed o administración); la API de la universidad
 * no tiene por qué conocer los roles internos de la app, así que un login no
 * puede "bajar" ni "subir" de rol a nadie.
 */
export class PostgresUsuarioRepository
  implements IUsuarioRepository, IPreferenciasRepository, ISuscriptoresRecordatorioCuotas
{
  async upsertDesdePerfil(tx: DbTx, perfil: PerfilUniversitario): Promise<Usuario> {
    const result = await tx.query<UsuarioRow>(
      `
      INSERT INTO usuarios (cedula, nombre, decanato_id, email, rol_id)
      VALUES ($1, $2, $3, $4, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'))
      ON CONFLICT (cedula) DO UPDATE
        SET nombre = EXCLUDED.nombre,
            decanato_id = EXCLUDED.decanato_id,
            email = EXCLUDED.email
      RETURNING
        id,
        cedula,
        nombre,
        (SELECT nombre FROM roles WHERE id = usuarios.rol_id) AS rol_nombre,
        decanato_id,
        preferencias
      `,
      [perfil.cedula, perfil.nombre, perfil.decanatoId, perfil.email ?? null],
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
}
