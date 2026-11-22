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


/**
 * Integración del alcance editorial: `gestion` recorta el listado de un
 * COMUNICADOR a los autores de su decanato, sin alterar la visibilidad del
 * feed (RLS) ni el alcance del ADMIN.
 */
const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

describe.skipIf(!RUN_DB_TESTS)('Repo Comunicados: alcance de gestión', () => {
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

  async function setClaims(c: PoolClient, sub: string, role: string, decanato: number | null) {
    await c.query('SELECT set_config($1, $2, true)', [
      'request.jwt.claims',
      JSON.stringify({ sub, role, decanato_id: decanato, nombre: 'Test' }),
    ]);
  }

  async function crearUsuario(
    c: PoolClient,
    cedula: string,
    rol: string,
    decanato: number | null,
  ): Promise<string> {
    const result = await c.query<{ id: string }>(
      'INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5) RETURNING id',
      [cedula, `Test ${cedula}`, `${cedula.replace(/\D/g, '')}@unimar.edu.ve`, rol, decanato],
    );
    return result.rows[0]!.id;
  }

  async function crearPublicado(c: PoolClient, titulo: string, autorId: string): Promise<void> {
    await c.query(
      "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, publicado_at, categoria) VALUES ($1, 'cuerpo', $2, 'PUBLICADO', now(), 'OTROS')",
      [titulo, autorId],
    );
  }

  it('gestion=true excluye publicados de autores de otro decanato', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await crearUsuario(c, cedulaDePrueba(`GES-${ts}-A`), 'ADMIN', null);
      const com5 = await crearUsuario(c, cedulaDePrueba(`GES-${ts}-C5`), 'COMUNICADOR', 5);
      const com5b = await crearUsuario(c, cedulaDePrueba(`GES-${ts}-C5B`), 'COMUNICADOR', 5);
      const com2 = await crearUsuario(c, cedulaDePrueba(`GES-${ts}-C2`), 'COMUNICADOR', 2);

      const marker = cedulaDePrueba(`GESTION-${ts}`);
      await setClaims(c, admin, 'ADMIN', null);
      await crearPublicado(c, `${marker} global admin`, admin);
      await setClaims(c, com5, 'COMUNICADOR', 5);
      await crearPublicado(c, `${marker} propio dec5`, com5);
      await setClaims(c, com5b, 'COMUNICADOR', 5);
      await crearPublicado(c, `${marker} colega dec5`, com5b);
      await setClaims(c, com2, 'COMUNICADOR', 2);
      await crearPublicado(c, `${marker} ajeno dec2`, com2);

      await setClaims(c, com5, 'COMUNICADOR', 5);
      const items = await repo.listar(tx, {
        gestion: { autorId: com5, decanatoId: 5 },
        limit: 50,
        offset: 0,
      });
      const titulos = items
        .filter((item) => item.titulo.startsWith(marker))
        .map((item) => item.titulo)
        .sort();
      expect(titulos).toEqual([
        `${marker} colega dec5`,
        `${marker} propio dec5`,
      ]);

      const total = await repo.contar(tx, {
        gestion: { autorId: com5, decanatoId: 5 },
      });
      expect(total).toBeGreaterThanOrEqual(2);
    });
  });

  it('ADMIN excluye avisos en feed, consola, filtro de decanato y conteos; el decanato emisor sí los gestiona', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await crearUsuario(c, cedulaDePrueba(`AV-FEED-${ts}-A`), 'ADMIN', null);
      const com5 = await crearUsuario(c, cedulaDePrueba(`AV-FEED-${ts}-C5`), 'COMUNICADOR', 5);
      const com5b = await crearUsuario(c, cedulaDePrueba(`AV-FEED-${ts}-C5B`), 'COMUNICADOR', 5);
      const com2 = await crearUsuario(c, cedulaDePrueba(`AV-FEED-${ts}-C2`), 'COMUNICADOR', 2);
      const marker = cedulaDePrueba(`AV-FEED-${ts}`);

      await setClaims(c, com5, 'COMUNICADOR', 5);
      await crearPublicado(c, `${marker} normal`, com5);
      await setClaims(c, admin, 'ADMIN', null);
      const conteosAntes = await repo.contarPorEstado(tx);

      await setClaims(c, com5, 'COMUNICADOR', 5);
      await c.query(
        `INSERT INTO comunicados
           (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
         VALUES ($1, 'c', $2, 'AVISO_DECANATO', 5, 'PUBLICADO', now(), 'DECANATOS')`,
        [`${marker} aviso`, com5],
      );

      await setClaims(c, admin, 'ADMIN', null);
      const feed = await repo.listar(tx, {
        q: marker,
        excluirAvisos: true,
        limit: 50,
        offset: 0,
      });
      expect(feed.map((i) => i.titulo)).toEqual([`${marker} normal`]);
      expect(await repo.contar(tx, { q: marker, excluirAvisos: true })).toBe(1);

      const consola = await repo.listar(tx, { q: marker, limit: 50, offset: 0 });
      expect(consola.map((i) => i.titulo)).toEqual([`${marker} normal`]);
      expect(await repo.contar(tx, { q: marker })).toBe(1);

      const porDecanato = await repo.listar(tx, {
        q: marker,
        decanatoId: 5,
        limit: 50,
        offset: 0,
      });
      expect(porDecanato.map((i) => i.titulo)).toEqual([`${marker} normal`]);
      expect(await repo.contar(tx, { q: marker, decanatoId: 5 })).toBe(1);

      const conteosDespues = await repo.contarPorEstado(tx);
      expect(conteosDespues.PUBLICADO).toBe(conteosAntes.PUBLICADO);

      await setClaims(c, com5, 'COMUNICADOR', 5);
      const autorGestion = await repo.listar(tx, {
        q: marker,
        gestion: { autorId: com5, decanatoId: 5 },
        limit: 50,
        offset: 0,
      });
      expect(autorGestion.map((i) => i.titulo).sort()).toEqual([
        `${marker} aviso`,
        `${marker} normal`,
      ]);

      await setClaims(c, com5b, 'COMUNICADOR', 5);
      const colegaGestion = await repo.listar(tx, {
        q: marker,
        gestion: { autorId: com5b, decanatoId: 5 },
        limit: 50,
        offset: 0,
      });
      expect(colegaGestion.map((i) => i.titulo).sort()).toEqual([
        `${marker} aviso`,
        `${marker} normal`,
      ]);

      await setClaims(c, com2, 'COMUNICADOR', 2);
      const otroGestion = await repo.listar(tx, {
        q: marker,
        gestion: { autorId: com2, decanatoId: 2 },
        limit: 50,
        offset: 0,
      });
      expect(otroGestion).toEqual([]);
    });
  });

  it('ADMIN excluye BORRADOR ajenos en listar, contar y contarPorEstado, pero ve PENDIENTE, PUBLICADO y su BORRADOR', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await crearUsuario(c, cedulaDePrueba(`ADM-${ts}-A`), 'ADMIN', null);
      const com5 = await crearUsuario(c, cedulaDePrueba(`ADM-${ts}-C5`), 'COMUNICADOR', 5);
      const marker = cedulaDePrueba(`ADM-BORR-${ts}`);

      await setClaims(c, com5, 'COMUNICADOR', 5);
      await c.query(
        "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, 'cuerpo', $2, 'BORRADOR', 'OTROS')",
        [`${marker} borrador ajeno`, com5],
      );
      await c.query(
        "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, 'cuerpo', $2, 'PENDIENTE', 'OTROS')",
        [`${marker} pendiente ajeno`, com5],
      );
      await crearPublicado(c, `${marker} publicado ajeno`, com5);

      await setClaims(c, admin, 'ADMIN', null);
      await c.query(
        "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, 'cuerpo', $2, 'BORRADOR', 'OTROS')",
        [`${marker} borrador propio`, admin],
      );

      const items = await repo.listar(tx, { q: marker, limit: 50, offset: 0 });
      const titulos = items.map((item) => item.titulo).sort();
      expect(titulos).toEqual([
        `${marker} borrador propio`,
        `${marker} pendiente ajeno`,
        `${marker} publicado ajeno`,
      ]);

      const totalTodos = await repo.contar(tx, { q: marker });
      expect(totalTodos).toBe(3);

      const totalBorradores = await repo.contar(tx, { q: marker, estado: 'BORRADOR' });
      expect(totalBorradores).toBe(1);

      const conteos = await repo.contarPorEstado(tx);
      const borradoresVisibles = await repo.contar(tx, { estado: 'BORRADOR' });
      expect(conteos.BORRADOR).toBe(borradoresVisibles);
    });
  });
});
