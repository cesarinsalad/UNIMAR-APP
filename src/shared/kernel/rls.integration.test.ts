import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool } from 'pg';
import { UnitOfWork } from './unitOfWork';

/**
 * Cédula canónica determinística para fixtures de integración. El esquema de
 * usuarios exige V-/E- + 7-9 dígitos; la sal por módulo evita colisiones entre
 * archivos de test que corren en paralelo con el mismo timestamp.
 */
const SAL_CEDULA_PRUEBA = Math.random().toString(36).slice(2);
function cedulaDePrueba(etiqueta: string): string {
  const base = `${SAL_CEDULA_PRUEBA}:${etiqueta}`;
  let hash = 0;
  for (let i = 0; i < base.length; i += 1) {
    hash = (hash * 31 + base.charCodeAt(i)) >>> 0;
  }
  return `V-${String(hash % 1_000_000_000).padStart(9, '0')}`;
}


const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

function claimsFor(userId: string, decanatoId: number | null, nombre: string) {
  return JSON.stringify({ sub: userId, role: 'ESTUDIANTE', decanato_id: decanatoId, nombre });
}

/**
 * Integración de RLS contra el Supabase local.
 *
 * Estos tests son la evidencia ejecutable del modelo ABAC:
 * - Sin claims, app_bff no puede tocar filas de dispositivos (fail-closed).
 * - Con claims de un usuario, solo ve/sus propias filas.
 *
 * Se saltan salvo que se pase RUN_DB_TESTS=1, para que `npm test` no dependa de Docker.
 *
 * Nota de diseño: el segundo test usa una transacción manual con ROLLBACK en vez
 * de anidar UnitOfWork. Cada llamada a uow.run/uow.runAs toma una NUEVA conexión
 * del pool, así que no vería los usuarios insertados en una transacción externa;
 * y el ROLLBACK final garantiza que no queden datos de prueba (cedulas TEST-*)
 * en la base.
 */
describe.skipIf(!RUN_DB_TESTS)('RLS integration (ABAC)', () => {
  let pool: Pool;
  let uow: UnitOfWork;

  beforeAll(() => {
    pool = new Pool({ connectionString: DATABASE_URL });
    uow = new UnitOfWork(pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  it('sin claims: escritura a dispositivos fail-closed, pero lectura en modo sistema permitida', async () => {
    await uow.run(async (tx) => {
      // Tabla de sistema: app_bff puede leer sin claims
      const users = await tx.query('SELECT count(*) AS n FROM usuarios');
      expect(Number(users.rows[0].n)).toBeGreaterThan(0);

      // ABAC de escritura: sin claims, INSERT a dispositivos debe ser denegado.
      // La política dispositivos_propios_insert exige usuario_id = auth.jwt().sub,
      // que sin claims es NULL → fail-closed.
      await tx.query('SAVEPOINT sp_no_claims');
      try {
        await tx.query(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES (gen_random_uuid(), 'ExpoPushToken[tok]', 'android')",
        );
        expect.fail('debería haber lanzado error de RLS');
      } catch (err: any) {
        expect(err.code).toBe('42501'); // insufficient_privilege
      }
      await tx.query('ROLLBACK TO SAVEPOINT sp_no_claims');

      // Lectura en modo sistema: la política `dispositivos_select_sistema`
      // (Paso 3 — C3) permite el SELECT sin claims para resolver tokens del
      // fan-out. No debe fallar.
      const rows = await tx.query('SELECT count(*) AS n FROM dispositivos');
      expect(typeof Number(rows.rows[0].n)).toBe('number');
    });
  });

  it('un usuario solo ve y modifica sus propios dispositivos', async () => {
    const ts = Date.now();
    const cedulaA = cedulaDePrueba(`TEST-${ts}-A`);
    const cedulaB = cedulaDePrueba(`TEST-${ts}-B`);

    // Usamos una transacción manual con ROLLBACK para no dejar datos de prueba.
    // uow.runAs no sirve aquí porque toma una NUEVA conexión del pool, así que
    // no vería los usuarios insertados en esta transacción.
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // Crear dos usuarios de prueba (usuarios es tabla de sistema para app_bff)
      const aRes = await client.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Ana', 'a@unimar.edu.ve', (SELECT id FROM roles WHERE nombre='ESTUDIANTE')) RETURNING id",
        [cedulaA],
      );
      const bRes = await client.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Beto', 'b@unimar.edu.ve', (SELECT id FROM roles WHERE nombre='ESTUDIANTE')) RETURNING id",
        [cedulaB],
      );

      const idA = aRes.rows[0]!.id;
      const idB = bRes.rows[0]!.id;

      // A crea un dispositivo como A
      await client.query('SELECT set_config($1, $2, true)', [
        'request.jwt.claims',
        claimsFor(idA, 5, 'A'),
      ]);
      await client.query(
        "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-a]', 'android')",
        [idA],
      );

      // A solo ve su dispositivo
      const visiblesA = await client.query('SELECT usuario_id FROM dispositivos');
      expect(visiblesA.rows).toHaveLength(1);
      expect(visiblesA.rows[0].usuario_id).toBe(idA);

      // Cambiamos a B dentro de la misma transacción
      await client.query('SELECT set_config($1, $2, true)', [
        'request.jwt.claims',
        claimsFor(idB, 3, 'B'),
      ]);

      // B no ve el dispositivo de A
      const visiblesB = await client.query('SELECT usuario_id FROM dispositivos');
      expect(visiblesB.rows).toHaveLength(0);

      // B intenta borrar el dispositivo de A → 0 filas afectadas
      const deletion = await client.query(
        'DELETE FROM dispositivos WHERE usuario_id = $1',
        [idA],
      );
      expect(deletion.rowCount).toBe(0);
    } finally {
      await client.query('ROLLBACK');
      client.release();
    }
  });
});
