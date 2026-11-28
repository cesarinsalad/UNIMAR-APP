import 'dotenv/config';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import type { DbTx } from '../../../shared/kernel/db';
import type { Role } from '../../../shared/security/rbac';
import type { TipoComunicado, TrimestreSegmentacion } from '../domain/comunicado';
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
  process.env.DATABASE_URL ?? 'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

function claimsFor(
  userId: string,
  role: Role,
  decanatoId: number | null,
  nombre: string,
  seg: {
    carreraId?: number | null;
    pensumId?: number | null;
    trimestre?: number | null;
    esEgresado?: boolean;
  } = {},
) {
  return JSON.stringify({
    sub: userId,
    role,
    decanato_id: decanatoId,
    carrera_id: seg.carreraId ?? null,
    pensum_id: seg.pensumId ?? null,
    trimestre: seg.trimestre ?? null,
    es_egresado: seg.esEgresado ?? false,
    nombre,
  });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

interface UsuariosTest {
  adminId: string;
  com5: string;
  estSis12: string;
  estSis5: string;
  estSisEgr: string;
  estInd12: string;
  estAdm6: string;
  prof5: string;
  personal: string;
}

/**
 * Integración real en PostgreSQL de `PostgresComunicadoRepository` + RLS +
 * triggers para segmentación en 3 niveles:
 * - Persistencia y edición en cascada (`crear` + `actualizar` pivotes).
 * - Lectura RLS: `COMUNICADO` abierto vs `AVISO_DECANATO` acotado por
 *   decanato emisor + carrera + trimestre/egresado.
 * - Filtros `listar` y `contar` sincronizados (`carreraId`, `trimestre`,
 *   multi-decanato mixto).
 * - `alcance_comunicados(30)` con multi-decanato mixto y avisos de 3 niveles.
 */
describe.skipIf(!RUN_DB_TESTS)('Segmentación 3 niveles en PostgresComunicadoRepository (RLS + SQL)', () => {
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

  async function seedUsuarios(c: PoolClient): Promise<UsuariosTest> {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    async function ins(
      sufijo: string,
      rol: Role,
      decanatoId: number | null,
      carreraId: number | null = null,
      trimestre: number | null = null,
      esEgresado = false,
      pensumId: number | null = null,
    ): Promise<string> {
      const r = await c.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id, carrera_id, pensum_id, trimestre, es_egresado)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5, $6, $7, $8, $9)
         RETURNING id`,
        [
          cedulaDePrueba(`SEG-${ts}-${sufijo}`),
          `Seg ${sufijo}`,
          `seg-${ts}-${sufijo}@unimar.edu.ve`,
          rol,
          decanatoId,
          carreraId,
          pensumId,
          trimestre,
          esEgresado,
        ],
      );
      return r.rows[0]!.id;
    }

    return {
      adminId: await ins('adm', 'ADMIN', null),
      com5: await ins('com5', 'COMUNICADOR', 5),
      estSis12: await ins('sis12', 'ESTUDIANTE', 5, 10, 12, false, 16),
      estSis5: await ins('sis5', 'ESTUDIANTE', 5, 10, 5, false, 15),
      estSisEgr: await ins('sisegr', 'ESTUDIANTE', 5, 10, null, true, 15),
      estInd12: await ins('ind12', 'ESTUDIANTE', 5, 11, 12, false, 17),
      estAdm6: await ins('adm6', 'ESTUDIANTE', 3, 8, 6, false, 12),
      prof5: await ins('prof5', 'PROFESOR', 5),
      personal: await ins('pers', 'PERSONAL', null),
    };
  }

  async function crearYPublicarViaRepo(
    c: PoolClient,
    params: {
      titulo: string;
      autorId: string;
      aprobadorId: string;
      tipo?: TipoComunicado;
      decanatoEmisorId?: number | null;
      decanatoIds: number[];
      carreraIds: number[];
      pensumIds?: number[];
      trimestres: TrimestreSegmentacion[];
    },
  ) {
    const tx = c as unknown as DbTx;
    const tipo = params.tipo ?? 'COMUNICADO';
    const creado = await repo.crear(tx, {
      titulo: params.titulo,
      cuerpo: 'cuerpo de prueba',
      autorId: params.autorId,
      tipo,
      decanatoEmisorId: tipo === 'AVISO_DECANATO' ? (params.decanatoEmisorId ?? 5) : null,
      programadoPara: null,
      expiraAt: null,
      categoria: 'DECANATOS',
    });

    if (tipo === 'COMUNICADO') {
      await repo.agregarAudiencias(tx, creado.id, params.decanatoIds);
    }
    await repo.agregarAudienciaCarreras(tx, creado.id, params.carreraIds);
    await repo.agregarAudienciaPensums(tx, creado.id, params.pensumIds ?? []);
    await repo.agregarAudienciaTrimestres(tx, creado.id, params.trimestres);

    const ahora = new Date();
    const expira = new Date(ahora.getTime() + 14 * 86_400_000).toISOString();
    const publicado = await repo.transicionarEstado(tx, creado.id, {
      estado: 'PUBLICADO',
      aprobadoPor: tipo === 'COMUNICADO' ? params.aprobadorId : null,
      publicadoAt: ahora,
      programadoPara: null,
      expiraAt: expira,
    });
    return publicado!;
  }

  it('crear y actualizar cambia decanatos, carreras y trimestres respetando el trigger de coherencia', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

      const creado = await repo.crear(tx, {
        titulo: 'Cascada edición',
        cuerpo: 'cuerpo',
        autorId: u.adminId,
        tipo: 'COMUNICADO',
        decanatoEmisorId: null,
        programadoPara: null,
        expiraAt: null,
        categoria: 'DECANATOS',
      });
      await repo.agregarAudiencias(tx, creado.id, [5]);
      await repo.agregarAudienciaCarreras(tx, creado.id, [10]);
      await repo.agregarAudienciaTrimestres(tx, creado.id, ['EGRESADO', '12', '1']);

      const leido = await repo.buscarPorId(tx, creado.id);
      expect(leido?.decanatoIds).toEqual([5]);
      expect(leido?.carreraIds).toEqual([10]);
      expect(leido?.trimestres).toEqual(['1', '12', 'EGRESADO']);

      // Reemplaza simultáneamente decanato 5→3 y carrera 10→8: validar que
      // `actualizar` borre carreras previas antes de quitar el decanato 5.
      const editado = await repo.actualizar(tx, creado.id, {
        decanatoIds: [3],
        carreraIds: [8],
        trimestres: ['6'],
      });
      expect(editado?.decanatoIds).toEqual([3]);
      expect(editado?.carreraIds).toEqual([8]);
      expect(editado?.trimestres).toEqual(['6']);

      const mixto = await repo.actualizar(tx, creado.id, {
        decanatoIds: [5, 6],
        carreraIds: [10],
        trimestres: [],
      });
      expect(mixto?.decanatoIds).toEqual([5, 6]);
      expect(mixto?.carreraIds).toEqual([10]);
      expect(mixto?.trimestres).toEqual([]);
    });
  });

  it('lectura RLS: COMUNICADO segmentado es abierto a toda la comunidad; AVISO_DECANATO solo al estudiante exacto', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const marker = `RLS-SEG-${Date.now()}`;

      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const comSeg = await crearYPublicarViaRepo(c, {
        titulo: `${marker} com-seg`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12'],
      });

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      const avisoDec5 = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-dec5`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [],
        trimestres: [],
      });
      const avisoSis = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-sis`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: [],
      });
      const avisoSis12Egr = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-sis12egr`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12', 'EGRESADO'],
      });

      async function titulosVisiblesPara(
        id: string,
        rol: Role,
        decanatoId: number | null,
        seg: { carreraId?: number | null; trimestre?: number | null; esEgresado?: boolean } = {},
      ): Promise<string[]> {
        await setClaims(c, claimsFor(id, rol, decanatoId, rol, seg));
        const items = await repo.listar(tx, { q: marker, limit: 20, offset: 0 });
        return items.map((i) => i.titulo.replace(`${marker} `, '')).sort();
      }

      expect(
        await titulosVisiblesPara(u.estSis12, 'ESTUDIANTE', 5, { carreraId: 10, trimestre: 12 }),
      ).toEqual(['aviso-dec5', 'aviso-sis', 'aviso-sis12egr', 'com-seg']);

      expect(
        await titulosVisiblesPara(u.estSisEgr, 'ESTUDIANTE', 5, { carreraId: 10, esEgresado: true }),
      ).toEqual(['aviso-dec5', 'aviso-sis', 'aviso-sis12egr', 'com-seg']);

      expect(
        await titulosVisiblesPara(u.estSis5, 'ESTUDIANTE', 5, { carreraId: 10, trimestre: 5 }),
      ).toEqual(['aviso-dec5', 'aviso-sis', 'com-seg']);

      expect(
        await titulosVisiblesPara(u.estInd12, 'ESTUDIANTE', 5, { carreraId: 11, trimestre: 12 }),
      ).toEqual(['aviso-dec5', 'com-seg']);

      // Otro decanato, profesor o personal solo leen el COMUNICADO abierto (ningún aviso).
      expect(
        await titulosVisiblesPara(u.estAdm6, 'ESTUDIANTE', 3, { carreraId: 8, trimestre: 6 }),
      ).toEqual(['com-seg']);
      expect(await titulosVisiblesPara(u.prof5, 'PROFESOR', 5)).toEqual(['com-seg']);
      expect(await titulosVisiblesPara(u.personal, 'PERSONAL', null)).toEqual(['com-seg']);

      // Verificación puntual con buscarPorId en el caso negativo:
      await setClaims(c, claimsFor(u.estInd12, 'ESTUDIANTE', 5, 'Ind12', { carreraId: 11, trimestre: 12 }));
      await expect(repo.buscarPorId(tx, comSeg.id)).resolves.not.toBeNull();
      await expect(repo.buscarPorId(tx, avisoDec5.id)).resolves.not.toBeNull();
      await expect(repo.buscarPorId(tx, avisoSis.id)).resolves.toBeNull();
      await expect(repo.buscarPorId(tx, avisoSis12Egr.id)).resolves.toBeNull();
    });
  });

  it('filtros listar y contar por carreraId y trimestre usan coincidencia estricta sincronizada', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const marker = `FIL-SEG-${Date.now()}`;

      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} global`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [],
        carreraIds: [],
        trimestres: [],
      });
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} global-egr`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [],
        carreraIds: [],
        trimestres: ['EGRESADO'],
      });
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} dec5`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5],
        carreraIds: [],
        trimestres: [],
      });
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} sis-12`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12'],
      });
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} ind-12`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5],
        carreraIds: [11],
        trimestres: ['12'],
      });
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} mixto`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5, 3],
        carreraIds: [10],
        trimestres: [],
      });

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-sis12`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12'],
      });

      async function filtrar(extra: { decanatoId?: number; carreraId?: number; trimestre?: TrimestreSegmentacion }) {
        const filtro = { q: marker, ...extra };
        const items = await repo.listar(tx, { ...filtro, limit: 50, offset: 0 });
        const total = await repo.contar(tx, filtro);
        expect(total).toBe(items.length);
        return items.map((i) => i.titulo.replace(`${marker} `, '')).sort();
      }

      // Coincidencia estricta con carrera 10 declarada: excluye publicaciones globales o solo-decanato.
      expect(await filtrar({ carreraId: 10 })).toEqual([
        'aviso-sis12',
        'mixto',
        'sis-12',
      ]);

      // Carrera 8 (Administración, dec 3) no fue declarada explícitamente en ningún comunicado.
      expect(await filtrar({ carreraId: 8 })).toEqual([]);

      // Trimestre XII declarado explícitamente (excluye publicaciones sin trimestre y global-egr).
      expect(await filtrar({ trimestre: '12' })).toEqual([
        'aviso-sis12',
        'ind-12',
        'sis-12',
      ]);

      // EGRESADO declarado explícitamente:
      expect(await filtrar({ trimestre: 'EGRESADO' })).toEqual(['global-egr']);

      // Carrera 10 + Trimestre XII:
      expect(await filtrar({ carreraId: 10, trimestre: '12' })).toEqual([
        'aviso-sis12',
        'sis-12',
      ]);

      // Carrera 10 + EGRESADO:
      expect(await filtrar({ carreraId: 10, trimestre: 'EGRESADO' })).toEqual([]);
    });
  });

  it('alcance_comunicados(30): calcula denominador exacto en multi-decanato mixto y AVISO_DECANATO de 3 niveles', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      // Añade un estudiante de Postgrado (decanato 6) para cubrir multi-decanato mixto [5, 6].
      await c.query(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id, trimestre)
         VALUES ($1, 'Est Postgrado', $2, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), 6, 1)`,
        [cedulaDePrueba(`SEG-${ts}-post1`), `seg-${ts}-post1@unimar.edu.ve`],
      );

      const marker = cedulaDePrueba(`ALC-MIX-${ts}`);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const comMixto = await crearYPublicarViaRepo(c, {
        titulo: `${marker} mixto`,
        autorId: u.adminId,
        aprobadorId: u.adminId,
        decanatoIds: [5, 6],
        carreraIds: [10],
        trimestres: [],
      });

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      const aviso3Niv = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-3`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12', 'EGRESADO'],
      });

      const espMixto = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
            AND (
              (up.decanato_id = 5 AND up.carrera_id = 10)
              OR up.decanato_id = 6
            )`,
      );

      const espAviso = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre = 'ESTUDIANTE'
            AND up.decanato_id = 5
            AND up.carrera_id = 10
            AND (up.es_egresado = true OR up.trimestre = 12)`,
      );

      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const adminRows = await repo.listarAlcanceComunicados(tx, 30);

      const filaMixto = adminRows.find((r) => r.id === comMixto.id);
      expect(filaMixto?.audiencia).toBe(espMixto.rows[0]!.count);
      expect(adminRows.find((r) => r.id === aviso3Niv.id)).toBeUndefined();

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      const comRows = await repo.listarAlcanceComunicados(tx, 30);
      const filaAviso = comRows.find((r) => r.id === aviso3Niv.id);
      expect(filaAviso?.audiencia).toBe(espAviso.rows[0]!.count);
    });
  });

  it('pensum: RLS de aviso exacto, filtro de listar y denominador de audiencia', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const marker = `PENSUM-${Date.now()}`;

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      const aviso175 = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-175`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        pensumIds: [15],
        trimestres: [],
      });
      const aviso176 = await crearYPublicarViaRepo(c, {
        titulo: `${marker} aviso-176`,
        autorId: u.com5,
        aprobadorId: u.com5,
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
        carreraIds: [10],
        pensumIds: [16],
        trimestres: [],
      });

      async function visiblesPara(
        id: string,
        pensumId: number,
        carreraId: number,
        trimestre: number | null,
        esEgresado = false,
      ): Promise<string[]> {
        await setClaims(
          c,
          claimsFor(id, 'ESTUDIANTE', 5, 'Est', {
            carreraId,
            pensumId,
            trimestre,
            esEgresado,
          }),
        );
        const items = await repo.listar(tx, { q: marker, limit: 20, offset: 0 });
        return items.map((i) => i.titulo.replace(`${marker} `, '')).sort();
      }

      expect(await visiblesPara(u.estSis5, 15, 10, 5)).toEqual(['aviso-175']);
      expect(await visiblesPara(u.estSis12, 16, 10, 12)).toEqual(['aviso-176']);
      expect(await visiblesPara(u.estSisEgr, 15, 10, null, true)).toEqual(['aviso-175']);
      expect(await visiblesPara(u.estInd12, 17, 11, 12)).toEqual([]);

      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
      const porPensum = await repo.listar(tx, { pensumId: 16, limit: 20, offset: 0 });
      const ids = porPensum.map((i) => i.id);
      expect(ids).toContain(aviso176.id);
      expect(ids).not.toContain(aviso175.id);

      const audiencia = await c.query<{ total: number }>(
        'SELECT public.audiencia_comunicado($1) AS total',
        [aviso175.id],
      );
      const esperados = await c.query<{ count: number }>(
        `SELECT count(DISTINCT up.usuario_id)::int AS count
           FROM usuario_perfiles up
           JOIN roles r ON r.id = up.rol_id
          WHERE r.nombre = 'ESTUDIANTE'
            AND up.decanato_id = 5
            AND up.carrera_id = 10
            AND up.pensum_id = 15`,
      );
      // Robusto ante datos demo persistidos: el denominador debe coincidir
      // exactamente con los estudiantes del decanato 5 en el plan 17-5.
      expect(audiencia.rows[0]!.total).toBe(esperados.rows[0]!.count);
    });
  });
});
