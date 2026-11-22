import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import type { DbTx } from '../../../shared/kernel/db';
import { PostgresComunicadoRepository } from './postgresComunicadoRepository';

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
  process.env.DATABASE_URL ??
  'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

function claimsFor(
  userId: string,
  role: 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'COMUNICADOR' | 'ADMIN',
  decanatoId: number | null,
  nombre: string,
): string {
  return JSON.stringify({
    sub: userId,
    role,
    decanato_id: decanatoId,
    carrera_id: null,
    trimestre: null,
    es_egresado: false,
    nombre,
  });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

/**
 * Integración de `estadisticas_comunicado` / `audiencia_comunicado`:
 * agregados por publicación para la consola, con el mismo alcance de
 * `puedeVerEstadisticas` (ADMIN, autor, COMUNICADOR de la audiencia).
 */
describe.skipIf(!RUN_DB_TESTS)('Estadísticas por comunicado (funciones SQL)', () => {
  let pool: Pool;
  const repo = new PostgresComunicadoRepository();

  beforeAll(() => {
    pool = new Pool({ connectionString: DATABASE_URL });
  });

  afterAll(async () => {
    await pool.end();
  });

  async function withTx<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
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

  interface Fixture {
    adminId: string;
    com5Id: string;
    com3Id: string;
    est5Id: string;
    prof5Id: string;
    publicado5: string;
    aviso5: string;
  }

  async function seed(c: PoolClient): Promise<Fixture> {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const admin = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin stats', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [cedulaDePrueba(`EST-${ts}-A`), `est-stats-${ts}-a@unimar.edu.ve`],
    );
    const com5 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Com 5 stats', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [cedulaDePrueba(`EST-${ts}-C5`), `est-stats-${ts}-c5@unimar.edu.ve`],
    );
    const com3 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Com 3 stats', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 3) RETURNING id",
      [cedulaDePrueba(`EST-${ts}-C3`), `est-stats-${ts}-c3@unimar.edu.ve`],
    );
    const est5 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Est 5 stats', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [cedulaDePrueba(`EST-${ts}-E5`), `est-stats-${ts}-e5@unimar.edu.ve`],
    );
    const prof5 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Prof 5 stats', $2, (SELECT id FROM roles WHERE nombre='PROFESOR'), 5) RETURNING id",
      [cedulaDePrueba(`EST-${ts}-P5`), `est-stats-${ts}-p5@unimar.edu.ve`],
    );

    const adminId = admin.rows[0]!.id;
    const com5Id = com5.rows[0]!.id;
    const com3Id = com3.rows[0]!.id;
    const est5Id = est5.rows[0]!.id;
    const prof5Id = prof5.rows[0]!.id;

    await setClaims(c, claimsFor(com5Id, 'COMUNICADOR', 5, 'Com5'));
    const publicado5 = await c.query<{ id: string }>(
      "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, publicado_at, categoria) VALUES ($1, 'c', $2, 'PUBLICADO', now(), 'OTROS') RETURNING id",
      [`Stats ${ts} publicado5`, com5Id],
    );
    const publicado5Id = publicado5.rows[0]!.id;
    await c.query(
      'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)',
      [publicado5Id],
    );

    const aviso5 = await c.query<{ id: string }>(
      `INSERT INTO comunicados
         (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
       VALUES ($1, 'c', $2, 'AVISO_DECANATO', 5, 'PUBLICADO', now(), 'DECANATOS')
       RETURNING id`,
      [`Stats ${ts} aviso5`, com5Id],
    );

    // Lecturas e interés de dos miembros de la comunidad del decanato 5.
    await setClaims(c, claimsFor(est5Id, 'ESTUDIANTE', 5, 'Est5'));
    await c.query(
      'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
      [publicado5Id, est5Id],
    );
    await c.query(
      'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
      [publicado5Id, est5Id],
    );
    await setClaims(c, claimsFor(prof5Id, 'PROFESOR', 5, 'Prof5'));
    await c.query(
      'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
      [publicado5Id, prof5Id],
    );

    return {
      adminId,
      com5Id,
      com3Id,
      est5Id,
      prof5Id,
      publicado5: publicado5Id,
      aviso5: aviso5.rows[0]!.id,
    };
  }

  it('autor y ADMIN reciben lecturas, interesados y audiencia; coincide con el Resumen', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const f = await seed(c);
      await setClaims(c, claimsFor(f.com5Id, 'COMUNICADOR', 5, 'Com5'));

      const stats = await repo.obtenerEstadisticas(tx, f.publicado5);
      expect(stats).not.toBeNull();
      expect(stats!.lecturas).toBe(2);
      expect(stats!.interesados).toBe(1);
      expect(stats!.audiencia).toBeGreaterThanOrEqual(2);

      const alcance = await repo.listarAlcanceComunicados(tx, 1);
      const misma = alcance.find((i) => i.id === f.publicado5);
      expect(misma?.audiencia).toBe(stats!.audiencia);

      await setClaims(c, claimsFor(f.adminId, 'ADMIN', null, 'Admin'));
      const adminStats = await repo.obtenerEstadisticas(tx, f.publicado5);
      expect(adminStats).toEqual(stats);
      await expect(repo.obtenerEstadisticas(tx, f.aviso5)).resolves.toBeNull();
    });
  });

  it('COMUNICADOR de otro decanato no obtiene fila (alcance denegado)', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const f = await seed(c);
      await setClaims(c, claimsFor(f.com3Id, 'COMUNICADOR', 3, 'Com3'));

      await expect(repo.obtenerEstadisticas(tx, f.publicado5)).resolves.toBeNull();
      await expect(repo.obtenerEstadisticas(tx, f.aviso5)).resolves.toBeNull();
    });
  });

  it('la audiencia del aviso cuenta estudiantes del decanato emisor', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const f = await seed(c);
      await setClaims(c, claimsFor(f.com5Id, 'COMUNICADOR', 5, 'Com5'));

      const stats = await repo.obtenerEstadisticas(tx, f.aviso5);
      expect(stats).not.toBeNull();
      expect(stats!.lecturas).toBe(0);
      expect(stats!.interesados).toBe(0);
      expect(stats!.audiencia).toBeGreaterThanOrEqual(1);
    });
  });

  it('ADMIN no mide avisos (solo el decanato emisor); sí mide comunicados', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const f = await seed(c);
      await setClaims(c, claimsFor(f.adminId, 'ADMIN', null, 'Admin'));

      await expect(repo.obtenerEstadisticas(tx, f.aviso5)).resolves.toBeNull();
      await expect(repo.obtenerEstadisticas(tx, f.publicado5)).resolves.not.toBeNull();
    });
  });
});
