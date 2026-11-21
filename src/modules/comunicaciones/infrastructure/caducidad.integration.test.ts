import 'dotenv/config';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import { PostgresComunicadoRepository } from './postgresComunicadoRepository';

const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

function claimsFor(
  userId: string,
  role: 'ADMIN' | 'COMUNICADOR' | 'ESTUDIANTE',
  decanatoId: number | null,
  nombre: string,
) {
  return JSON.stringify({ sub: userId, role, decanato_id: decanatoId, nombre });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

interface Usuarios {
  adminId: string;
  comId: string;
  estId: string;
}

/**
 * Integración de la política de caducidad:
 * - el trigger rellena `expira_at` en cualquier PUBLICADO sin fecha;
 * - la RLS oculta el vencido al estudiante;
 * - el job lo pasa a ARCHIVADO y la fila sigue existiendo;
 * - un vigente no se toca.
 *
 * Se salta salvo RUN_DB_TESTS=1, como el resto de tests de RLS.
 */
describe.skipIf(!RUN_DB_TESTS)('caducidad de comunicados', () => {
  let pool: Pool;
  const repo = new PostgresComunicadoRepository();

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

  async function seedUsuarios(client: PoolClient): Promise<Usuarios> {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const admin = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin Caducidad', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [`CAD-${ts}-A`, `cad-admin-${ts}@test.ve`],
    );
    const com = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM Caducidad', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [`CAD-${ts}-C`, `cad-com-${ts}@test.ve`],
    );
    const est = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST Caducidad', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [`CAD-${ts}-E`, `cad-est-${ts}@test.ve`],
    );

    return {
      adminId: admin.rows[0]!.id,
      comId: com.rows[0]!.id,
      estId: est.rows[0]!.id,
    };
  }

  it('el trigger rellena expira_at al insertar un PUBLICADO sin fecha', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.comId, 'COMUNICADOR', 5, 'COM'));

      const result = await c.query<{ id: string; estado: string; expira_at: Date }>(
        `INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, publicado_at, categoria)
         VALUES ('Caducidad trigger', 'c', $1, 'PUBLICADO', now(), 'OTROS')
         RETURNING id, estado, expira_at`,
        [u.comId],
      );

      const fila = result.rows[0]!;
      expect(fila.estado).toBe('PUBLICADO');
      expect(fila.expira_at).toBeInstanceOf(Date);
      // Entre 27 y 32 días: un mes calendario, con margen de zona horaria.
      const dias = (fila.expira_at.getTime() - Date.now()) / 86_400_000;
      expect(dias).toBeGreaterThan(27);
      expect(dias).toBeLessThan(32);
    });
  });

  it('oculta el vencido al estudiante y el job lo archiva sin borrarlo', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

      const insert = await c.query<{ id: string }>(
        `INSERT INTO comunicados
           (titulo, cuerpo, autor_id, estado, publicado_at, expira_at, categoria)
         VALUES ('Caducidad vencida', 'c', $1, 'PUBLICADO', now() - interval '2 months',
                 now() - interval '1 day', 'OTROS')
         RETURNING id`,
        [u.adminId],
      );
      const id = insert.rows[0]!.id;

      // La RLS lo oculta al público desde el instante de vencer.
      await setClaims(c, claimsFor(u.estId, 'ESTUDIANTE', 5, 'EST'));
      const antes = await c.query('SELECT id FROM comunicados WHERE id = $1', [id]);
      expect(antes.rowCount).toBe(0);

      // El ADMIN sigue viéndolo para la consola.
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const adminAntes = await c.query('SELECT id FROM comunicados WHERE id = $1', [id]);
      expect(adminAntes.rowCount).toBe(1);

      await expect(repo.archivarVencidos(c)).resolves.toBeGreaterThanOrEqual(1);

      const despues = await c.query<{ estado: string }>(
        'SELECT estado FROM comunicados WHERE id = $1',
        [id],
      );
      expect(despues.rowCount).toBe(1);
      expect(despues.rows[0]!.estado).toBe('ARCHIVADO');

      await setClaims(c, claimsFor(u.estId, 'ESTUDIANTE', 5, 'EST'));
      const publicoDespues = await c.query('SELECT id FROM comunicados WHERE id = $1', [id]);
      expect(publicoDespues.rowCount).toBe(0);
    });
  });

  it('no archiva un PUBLICADO que todavía está vigente', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

      const insert = await c.query<{ id: string }>(
        `INSERT INTO comunicados
           (titulo, cuerpo, autor_id, estado, publicado_at, expira_at, categoria)
         VALUES ('Caducidad vigente', 'c', $1, 'PUBLICADO', now(),
                 now() + interval '1 month', 'OTROS')
         RETURNING id`,
        [u.adminId],
      );
      const id = insert.rows[0]!.id;

      await repo.archivarVencidos(c);

      const fila = await c.query<{ estado: string }>(
        'SELECT estado FROM comunicados WHERE id = $1',
        [id],
      );
      expect(fila.rows[0]!.estado).toBe('PUBLICADO');
    });
  });
});
