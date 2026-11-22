import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';

const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

/**
 * Evidencia ejecutable de la barrera de validación en PostgreSQL.
 *
 * Las CHECK se agregan como NOT VALID en la migración, pero PostgreSQL las
 * aplica a toda fila nueva. Estas pruebas insertan directo (sin pasar por
 * Zod) para confirmar que la base también rechaza los datos inválidos.
 */
describe.skipIf(!RUN_DB_TESTS)('Validación de datos en PostgreSQL', () => {
  let pool: Pool;

  beforeAll(() => {
    pool = new Pool({ connectionString: DATABASE_URL });
  });

  afterAll(async () => {
    await pool.end();
  });

  async function withTx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      return await fn(client);
    } finally {
      try {
        await client.query('ROLLBACK');
      } catch {
        /* conexión rota */
      }
      client.release();
    }
  }

  /** Ejecuta una escritura inválida dentro de un savepoint y devuelve el error. */
  async function errorDeValidacion(
    client: PoolClient,
    fn: () => Promise<unknown>,
  ): Promise<{ code?: string }> {
    await client.query('SAVEPOINT sp_validacion');
    try {
      await fn();
    } catch (err) {
      await client.query('ROLLBACK TO SAVEPOINT sp_validacion');
      return err as { code?: string };
    }
    await client.query('ROLLBACK TO SAVEPOINT sp_validacion');
    throw new Error('Se esperaba que PostgreSQL rechazara la escritura');
  }

  function cedulaUnica(): string {
    return `V-9${String(Date.now()).slice(-6)}${String(Math.floor(Math.random() * 100)).padStart(2, '0')}`;
  }

  function emailUnico(): string {
    return `validacion-${Date.now()}-${Math.floor(Math.random() * 100000)}@unimar.edu.ve`;
  }

  async function insertarUsuario(
    client: PoolClient,
    overrides: { cedula?: string; nombre?: string; email?: string | null } = {},
  ): Promise<string> {
    const result = await client.query<{ id: string }>(
      `INSERT INTO usuarios (cedula, nombre, email, rol_id)
       VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'))
       RETURNING id`,
      [
        overrides.cedula ?? cedulaUnica(),
        overrides.nombre ?? 'Usuario Prueba',
        overrides.email === undefined ? emailUnico() : overrides.email,
      ],
    );
    return result.rows[0]!.id;
  }

  async function setClaims(client: PoolClient, usuarioId: string): Promise<void> {
    await client.query('SELECT set_config($1, $2, true)', [
      'request.jwt.claims',
      JSON.stringify({
        sub: usuarioId,
        role: 'ESTUDIANTE',
        decanato_id: 5,
        nombre: 'Usuario Prueba',
      }),
    ]);
  }

  it('rechaza cédulas fuera del formato canónico', async () => {
    await withTx(async (client) => {
      for (const cedula of ['ABC-123', '123456', 'V-1234567890', 'V-123456']) {
        const error = await errorDeValidacion(client, () =>
          insertarUsuario(client, { cedula }),
        );
        expect(error.code, `cédula ${cedula}`).toBe('23514');
      }
    });
  });

  it('rechaza emails nulos, de otro dominio o con mayúsculas', async () => {
    await withTx(async (client) => {
      expect(
        (await errorDeValidacion(client, () => insertarUsuario(client, { email: null })))
          .code,
      ).toBe('23502');

      for (const email of ['persona@gmail.com', 'Persona@unimar.edu.ve']) {
        const error = await errorDeValidacion(client, () =>
          insertarUsuario(client, { email }),
        );
        expect(error.code, `email ${email}`).toBe('23514');
      }
    });
  });

  it('rechaza emails duplicados sin importar mayúsculas', async () => {
    await withTx(async (client) => {
      const email = emailUnico();
      await insertarUsuario(client, { email });
      const error = await errorDeValidacion(client, () =>
        insertarUsuario(client, { email }),
      );
      expect(error.code).toBe('23505');
    });
  });

  it('rechaza nombres vacíos o demasiado largos', async () => {
    await withTx(async (client) => {
      for (const nombre of ['A', 'x'.repeat(121)]) {
        const error = await errorDeValidacion(client, () =>
          insertarUsuario(client, { nombre }),
        );
        expect(error.code, `nombre de ${nombre.length} caracteres`).toBe('23514');
      }
    });
  });

  it('acepta datos válidos y rechaza un evento que termina antes de empezar', async () => {
    await withTx(async (client) => {
      const usuarioId = await insertarUsuario(client);
      await setClaims(client, usuarioId);

      await client.query(
        `INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at)
         VALUES ('Evento válido', 'PERSONAL', $1, now())`,
        [usuarioId],
      );

      const error = await errorDeValidacion(client, () =>
        client.query(
          `INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at, fin_at)
           VALUES ('Evento inválido', 'PERSONAL', $1, now(), now() - interval '1 day')`,
          [usuarioId],
        ),
      );
      expect(error.code).toBe('23514');
    });
  });

  it('rechaza push tokens que no son de Expo y preferencias que no son objeto', async () => {
    await withTx(async (client) => {
      const usuarioId = await insertarUsuario(client);
      await setClaims(client, usuarioId);

      const errorToken = await errorDeValidacion(client, () =>
        client.query(
          `INSERT INTO dispositivos (usuario_id, push_token, plataforma)
           VALUES ($1, 'token-plano', 'android')`,
          [usuarioId],
        ),
      );
      expect(errorToken.code).toBe('23514');

      const errorPreferencias = await errorDeValidacion(client, () =>
        client.query('UPDATE usuarios SET preferencias = $2::jsonb WHERE id = $1', [
          usuarioId,
          '[]',
        ]),
      );
      expect(errorPreferencias.code).toBe('23514');
    });
  });
});
