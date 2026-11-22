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
 * Integración de la función `alcance_comunicados`: verifica que el
 * COMUNICADOR reciba los publicados globales y los de su decanato, pero no
 * los de otro decanato, y que el ADMIN reciba todos.
 */
const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ??
  'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

describe.skipIf(!RUN_DB_TESTS)('Repo Comunicados: alcance agregado', () => {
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

  async function crearPublicado(
    c: PoolClient,
    titulo: string,
    autorId: string,
    decanatoId: number | null,
    programadoPara: string | null = null,
  ): Promise<string> {
    const result = await c.query<{ id: string }>(
      "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, publicado_at, programado_para, categoria) VALUES ($1, 'cuerpo', $2, 'PUBLICADO', now(), $3, 'OTROS') RETURNING id",
      [titulo, autorId, programadoPara],
    );
    const id = result.rows[0]!.id;
    if (decanatoId !== null) {
      await c.query(
        'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, $2)',
        [id, decanatoId],
      );
    }
    return id;
  }

  it('ADMIN ve todo; COMUNICADOR ve global + su decanato', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin alcance', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
        [cedulaDePrueba(`ALC-${ts}-A`), `alcance-${ts}-a@unimar.edu.ve`],
      );
      const comunicador = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Com alcance', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
        [cedulaDePrueba(`ALC-${ts}-C`), `alcance-${ts}-c@unimar.edu.ve`],
      );
      const estudiante5 = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Est 5', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
        [cedulaDePrueba(`ALC-${ts}-E5`), `alcance-${ts}-e5@unimar.edu.ve`],
      );
      await c.query(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Est 2', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 2)",
        [cedulaDePrueba(`ALC-${ts}-E2`), `alcance-${ts}-e2@unimar.edu.ve`],
      );
      const adminId = admin.rows[0]!.id;
      await setClaims(c, adminId, 'ADMIN', null);

      const marker = cedulaDePrueba(`ALC-${ts}`);
      const globalId = await crearPublicado(c, `${marker} global`, adminId, null);
      const dec5Id = await crearPublicado(c, `${marker} dec5`, adminId, 5);
      const dec2Id = await crearPublicado(c, `${marker} dec2`, adminId, 2);
      // Publicación programada: tiene publicado_at, pero todavía no es visible.
      await crearPublicado(c, `${marker} futuro`, adminId, null, 'infinity');

      // Una lectura de la estudiante del decanato 5 en cada comunicado.
      const estudiante5Id = estudiante5.rows[0]!.id;
      await setClaims(c, estudiante5Id, 'ESTUDIANTE', 5);
      await c.query(
        'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2), ($3, $2), ($4, $2)',
        [globalId, estudiante5Id, dec5Id, dec2Id],
      );

      const titulos = (items: Awaited<ReturnType<typeof repo.listarAlcanceComunicados>>) =>
        items.filter((i) => i.titulo.startsWith(marker)).map((i) => i.titulo);

      await setClaims(c, adminId, 'ADMIN', null);
      const adminRows = await repo.listarAlcanceComunicados(tx, 30);
      expect(titulos(adminRows).sort()).toEqual([
        `${marker} dec2`,
        `${marker} dec5`,
        `${marker} global`,
      ]);
      const global = adminRows.find((i) => i.titulo === `${marker} global`);
      expect(global?.audiencia).toBeGreaterThanOrEqual(2);
      const segmentada = adminRows.find((i) => i.titulo === `${marker} dec5`);
      expect(segmentada?.audiencia).toBeGreaterThanOrEqual(1);
      expect(segmentada?.lecturas).toBe(1);

      await setClaims(c, comunicador.rows[0]!.id, 'COMUNICADOR', 5);
      const comRows = await repo.listarAlcanceComunicados(tx, 30);
      expect(titulos(comRows).sort()).toEqual([`${marker} dec5`, `${marker} global`]);
      expect(titulos(comRows)).not.toContain(`${marker} dec2`);
    });
  });

  it('los avisos solo aparecen para su decanato y su audiencia cuenta estudiantes', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin aviso', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
        [cedulaDePrueba(`ALC-AV-${ts}-A`), `alcance-av-${ts}-a@unimar.edu.ve`],
      );
      const com5 = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Com 5 aviso', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
        [cedulaDePrueba(`ALC-AV-${ts}-C5`), `alcance-av-${ts}-c5@unimar.edu.ve`],
      );
      const com3 = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Com 3 aviso', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 3) RETURNING id",
        [cedulaDePrueba(`ALC-AV-${ts}-C3`), `alcance-av-${ts}-c3@unimar.edu.ve`],
      );
      await c.query(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Est 5 aviso', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5)",
        [cedulaDePrueba(`ALC-AV-${ts}-E5`), `alcance-av-${ts}-e5@unimar.edu.ve`],
      );
      const adminId = admin.rows[0]!.id;
      const com5Id = com5.rows[0]!.id;
      const com3Id = com3.rows[0]!.id;
      const marker = cedulaDePrueba(`ALC-AV-${ts}`);

      await setClaims(c, com5Id, 'COMUNICADOR', 5);
      const aviso5 = await c.query<{ id: string }>(
        `INSERT INTO comunicados
           (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
         VALUES ($1, 'c', $2, 'AVISO_DECANATO', 5, 'PUBLICADO', now(), 'DECANATOS')
         RETURNING id`,
        [`${marker} aviso5`, com5Id],
      );
      await setClaims(c, com3Id, 'COMUNICADOR', 3);
      await c.query(
        `INSERT INTO comunicados
           (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
         VALUES ($1, 'c', $2, 'AVISO_DECANATO', 3, 'PUBLICADO', now(), 'DECANATOS')`,
        [`${marker} aviso3`, com3Id],
      );

      await setClaims(c, adminId, 'ADMIN', null);
      const adminRows = await repo.listarAlcanceComunicados(tx, 30);
      const adminTitulos = adminRows
        .filter((i) => i.titulo.startsWith(marker))
        .map((i) => i.titulo);
      expect(adminTitulos).toEqual([]);

      await setClaims(c, com5Id, 'COMUNICADOR', 5);
      const comRows = await repo.listarAlcanceComunicados(tx, 30);
      const comTitulos = comRows
        .filter((i) => i.titulo.startsWith(marker))
        .map((i) => i.titulo);
      expect(comTitulos).toEqual([`${marker} aviso5`]);
      const aviso5Row = comRows.find((i) => i.titulo === `${marker} aviso5`);
      expect(aviso5Row?.audiencia).toBeGreaterThanOrEqual(1);
      expect(aviso5Row?.id).toBe(aviso5.rows[0]!.id);

      await setClaims(c, com3Id, 'COMUNICADOR', 3);
      const com3Rows = await repo.listarAlcanceComunicados(tx, 30);
      const com3Titulos = com3Rows
        .filter((i) => i.titulo.startsWith(marker))
        .map((i) => i.titulo);
      expect(com3Titulos).toEqual([`${marker} aviso3`]);
    });
  });

  it('la audiencia cuenta PROFESOR y PERSONAL (PERSONAL solo en global)', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin roles', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
        [cedulaDePrueba(`ALC-ROLES-${ts}-A`), `alcance-roles-${ts}-a@unimar.edu.ve`],
      );
      await c.query(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Prof 5', $2, (SELECT id FROM roles WHERE nombre='PROFESOR'), 5)",
        [cedulaDePrueba(`ALC-ROLES-${ts}-P5`), `alcance-roles-${ts}-p5@unimar.edu.ve`],
      );
      await c.query(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Prof 3', $2, (SELECT id FROM roles WHERE nombre='PROFESOR'), 3)",
        [cedulaDePrueba(`ALC-ROLES-${ts}-P3`), `alcance-roles-${ts}-p3@unimar.edu.ve`],
      );
      await c.query(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Personal', $2, (SELECT id FROM roles WHERE nombre='PERSONAL'), NULL)",
        [cedulaDePrueba(`ALC-ROLES-${ts}-PERS`), `alcance-roles-${ts}-personal@unimar.edu.ve`],
      );
      const adminId = admin.rows[0]!.id;
      await setClaims(c, adminId, 'ADMIN', null);

      const marker = cedulaDePrueba(`ALC-ROLES-${ts}`);
      await crearPublicado(c, `${marker} global`, adminId, null);
      await crearPublicado(c, `${marker} dec5`, adminId, 5);

      const rows = await repo.listarAlcanceComunicados(tx, 30);
      const global = rows.find((i) => i.titulo === `${marker} global`);
      const dec5 = rows.find((i) => i.titulo === `${marker} dec5`);

      const lectoresGlobal = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')`,
      );
      const lectoresDec5 = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
            AND up.decanato_id = 5`,
      );

      expect(global?.audiencia).toBe(lectoresGlobal.rows[0]!.count);
      expect(dec5?.audiencia).toBe(lectoresDec5.rows[0]!.count);
    });
  });

  it('audiencia_comunicado cuenta 1 sola vez a usuarios mixtos en global y en cada decanato aplicable', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin mix', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
        [cedulaDePrueba(`ALC-MIX-${ts}-A`), `alc-mix-${ts}-a@unimar.edu.ve`],
      );
      const adminId = admin.rows[0]!.id;
      await setClaims(c, adminId, 'ADMIN', null);

      const marker = cedulaDePrueba(`ALC-MIX-${ts}`);
      const globalId = await crearPublicado(c, `${marker} global`, adminId, null);
      const dec5Id = await crearPublicado(c, `${marker} dec5`, adminId, 5);
      const dec6Id = await crearPublicado(c, `${marker} dec6`, adminId, 6);

      const antes = await repo.listarAlcanceComunicados(tx, 30);
      const audAntesGlobal = antes.find((i) => i.id === globalId)!.audiencia;
      const audAntesDec5 = antes.find((i) => i.id === dec5Id)!.audiencia;
      const audAntesDec6 = antes.find((i) => i.id === dec6Id)!.audiencia;

      await c.query("SELECT set_config('request.jwt.claims', '', true)");
      const mix = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'Mixto', $2, (SELECT id FROM roles WHERE nombre='PROFESOR'), 5) RETURNING id",
        [cedulaDePrueba(`ALC-MIX-${ts}-M`), `alc-mix-${ts}-m@unimar.edu.ve`],
      );
      await c.query(
        `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, trimestre, es_principal)
         VALUES ($1, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 6, 2, false)`,
        [mix.rows[0]!.id],
      );

      await setClaims(c, adminId, 'ADMIN', null);
      const despues = await repo.listarAlcanceComunicados(tx, 30);
      expect(despues.find((i) => i.id === globalId)!.audiencia).toBe(audAntesGlobal + 1);
      expect(despues.find((i) => i.id === dec5Id)!.audiencia).toBe(audAntesDec5 + 1);
      expect(despues.find((i) => i.id === dec6Id)!.audiencia).toBe(audAntesDec6 + 1);
    });
  });

  it('alcance respeta carrera y trimestre/egresado incluyendo refinamiento multi-decanato', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const ts = Date.now();
      const admin = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin seg', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
        [cedulaDePrueba(`ALC-SEG-${ts}-A`), `alc-seg-${ts}-a@unimar.edu.ve`],
      );
      const adminId = admin.rows[0]!.id;
      await setClaims(c, adminId, 'ADMIN', null);

      const marker = cedulaDePrueba(`ALC-SEG-${ts}`);
      const comId = await crearPublicado(c, `${marker} sis-egr`, adminId, 5);
      await c.query(
        'INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) VALUES ($1, 10)',
        [comId],
      );
      await c.query(
        "INSERT INTO comunicado_audiencia_trimestres (comunicado_id, trimestre) VALUES ($1, 'EGRESADO')",
        [comId],
      );

      const esperado = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
            AND up.decanato_id = 5
            AND up.carrera_id = 10
            AND up.es_egresado = true`,
      );

      const rows = await repo.listarAlcanceComunicados(tx, 30);
      const fila = rows.find((i) => i.titulo === `${marker} sis-egr`);
      expect(fila?.audiencia).toBe(esperado.rows[0]!.count);
    });
  });
});
