import 'dotenv/config';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { IDispositivoRepository, IPushService } from '../domain/ports';
import { FanOutComunicadoPublicado } from '../application/fanOutComunicadoPublicado';
import { PostgresNotificacionRepository } from './postgresNotificacionRepository';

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

type RolTest = 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'COMUNICADOR' | 'ADMIN';

interface Cohorte {
  admin: string;
  com5: string;
  sis12: string;
  sis5: string;
  sisEgr: string;
  ind12: string;
  adm6: string;
  admEgr: string;
  post1: string;
  prof5: string;
  personal: string;
}

type ClaveCohorte = keyof Cohorte;

const ROLES_COHORTE: Record<ClaveCohorte, { rol: RolTest; decanatoId: number | null }> = {
  admin: { rol: 'ADMIN', decanatoId: null },
  com5: { rol: 'COMUNICADOR', decanatoId: 5 },
  sis12: { rol: 'ESTUDIANTE', decanatoId: 5 },
  sis5: { rol: 'ESTUDIANTE', decanatoId: 5 },
  sisEgr: { rol: 'ESTUDIANTE', decanatoId: 5 },
  ind12: { rol: 'ESTUDIANTE', decanatoId: 5 },
  adm6: { rol: 'ESTUDIANTE', decanatoId: 3 },
  admEgr: { rol: 'ESTUDIANTE', decanatoId: 3 },
  post1: { rol: 'ESTUDIANTE', decanatoId: 6 },
  prof5: { rol: 'PROFESOR', decanatoId: 5 },
  personal: { rol: 'PERSONAL', decanatoId: null },
};

function claimsFor(userId: string, role: RolTest, decanatoId: number | null, nombre: string) {
  return JSON.stringify({ sub: userId, role, decanato_id: decanatoId, nombre });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

function makeDepsStubs() {
  const dispRepo = {
    upsert: vi.fn(),
    listarPorUsuario: vi.fn(async () => []),
    eliminar: vi.fn(),
    tokensDeUsuarios: vi.fn(async () => []),
  } as unknown as IDispositivoRepository;
  const push: IPushService = {
    enviar: vi.fn(async () => {}),
  };
  const uow = {
    run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn({} as DbTx),
  } as unknown as UnitOfWork;
  return { dispRepo, push, uow };
}

/**
 * Integración real en PostgreSQL de `FanOutComunicadoPublicado` +
 * `PostgresNotificacionRepository` sobre la cohorte académica (decanatos,
 * carreras, trimestres 1..12, egresados y roles). Verifica las consultas SQL
 * reales contra `usuarios`/`carreras` y la inserción + lectura bajo RLS en
 * `notificaciones`.
 */
describe.skipIf(!RUN_DB_TESTS)('FanOut segmentación 3 niveles (PostgreSQL + RLS)', () => {
  let pool: Pool;
  const notiRepo = new PostgresNotificacionRepository();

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

  async function seedCohorte(c: PoolClient): Promise<Cohorte> {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    async function insertUsuario(params: {
      sufijo: string;
      rol: RolTest;
      decanatoId: number | null;
      carreraId?: number | null;
      trimestre?: number | null;
      esEgresado?: boolean;
    }): Promise<string> {
      const res = await c.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id, carrera_id, trimestre, es_egresado)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5, $6, $7, $8)
         RETURNING id`,
        [
          cedulaDePrueba(`FO-${ts}-${params.sufijo}`),
          `Usuario ${params.sufijo}`,
          `fo-${ts}-${params.sufijo}@unimar.edu.ve`,
          params.rol,
          params.decanatoId,
          params.carreraId ?? null,
          params.trimestre ?? null,
          params.esEgresado ?? false,
        ],
      );
      return res.rows[0]!.id;
    }

    return {
      admin: await insertUsuario({ sufijo: 'adm', rol: 'ADMIN', decanatoId: null }),
      com5: await insertUsuario({ sufijo: 'com5', rol: 'COMUNICADOR', decanatoId: 5 }),
      sis12: await insertUsuario({ sufijo: 'sis12', rol: 'ESTUDIANTE', decanatoId: 5, carreraId: 10, trimestre: 12 }),
      sis5: await insertUsuario({ sufijo: 'sis5', rol: 'ESTUDIANTE', decanatoId: 5, carreraId: 10, trimestre: 5 }),
      sisEgr: await insertUsuario({ sufijo: 'sisegr', rol: 'ESTUDIANTE', decanatoId: 5, carreraId: 10, esEgresado: true }),
      ind12: await insertUsuario({ sufijo: 'ind12', rol: 'ESTUDIANTE', decanatoId: 5, carreraId: 11, trimestre: 12 }),
      adm6: await insertUsuario({ sufijo: 'adm6', rol: 'ESTUDIANTE', decanatoId: 3, carreraId: 8, trimestre: 6 }),
      admEgr: await insertUsuario({ sufijo: 'admegr', rol: 'ESTUDIANTE', decanatoId: 3, carreraId: 8, esEgresado: true }),
      post1: await insertUsuario({ sufijo: 'post1', rol: 'ESTUDIANTE', decanatoId: 6, trimestre: 1 }),
      prof5: await insertUsuario({ sufijo: 'prof5', rol: 'PROFESOR', decanatoId: 5 }),
      personal: await insertUsuario({ sufijo: 'pers', rol: 'PERSONAL', decanatoId: null }),
    };
  }

  async function crearComunicadoRef(
    c: PoolClient,
    autorId: string,
    tipo: 'COMUNICADO' | 'AVISO_DECANATO',
    decanatoEmisorId: number | null,
    titulo: string,
  ): Promise<string> {
    const res = await c.query<{ id: string }>(
      `INSERT INTO comunicados (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
       VALUES ($1, 'cuerpo', $2, $3, $4, 'PUBLICADO', now(), 'DECANATOS')
       RETURNING id`,
      [titulo, autorId, tipo, decanatoEmisorId],
    );
    return res.rows[0]!.id;
  }

  async function receptoresEnCohorte(
    c: PoolClient,
    cohorte: Cohorte,
    comunicadoId: string,
  ): Promise<{ claves: ClaveCohorte[]; titulos: string[] }> {
    const tx = c as unknown as DbTx;
    const claves: ClaveCohorte[] = [];
    const titulos = new Set<string>();

    for (const clave of Object.keys(cohorte) as ClaveCohorte[]) {
      const meta = ROLES_COHORTE[clave];
      await setClaims(c, claimsFor(cohorte[clave], meta.rol, meta.decanatoId, clave));
      const items = await notiRepo.listar(tx, { soloNoLeidas: false, limit: 100, offset: 0 });
      const encontradas = items.filter((n) => n.referenciaId === comunicadoId);
      if (encontradas.length > 0) {
        claves.push(clave);
        for (const n of encontradas) titulos.add(n.titulo);
      }
    }

    return { claves: claves.sort(), titulos: [...titulos] };
  }

  it('Nivel 0 (GLOBAL): llega a toda la cohorte excepto al autor', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.admin, 'ADMIN', null, 'Admin'));
      const comId = await crearComunicadoRef(c, cohorte.admin, 'COMUNICADO', null, 'Global');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);
      const job = await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comId,
        titulo: 'Global',
        autorId: cohorte.admin,
        decanatoIds: [],
        carreraIds: [],
        trimestres: [],
      });

      expect(job).not.toBeNull();
      const res = await receptoresEnCohorte(c, cohorte, comId);
      expect(res.claves).toEqual([
        'adm6',
        'admEgr',
        'com5',
        'ind12',
        'personal',
        'post1',
        'prof5',
        'sis12',
        'sis5',
        'sisEgr',
      ]);
      expect(res.titulos).toEqual(['Hay un comunicado nuevo para ti']);
    });
  });

  it('Nivel 1 (Solo Decanato 5): llega a estudiantes y profesores del decanato 5', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));
      const comId = await crearComunicadoRef(c, cohorte.com5, 'COMUNICADO', null, 'Decanato 5');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comId,
        titulo: 'Decanato 5',
        autorId: cohorte.com5,
        decanatoIds: [5],
        carreraIds: [],
        trimestres: [],
      });

      const res = await receptoresEnCohorte(c, cohorte, comId);
      expect(res.claves).toEqual(['ind12', 'prof5', 'sis12', 'sis5', 'sisEgr']);
    });
  });

  it('Nivel 2 (Decanato 5 + Carrera Ingeniería de Sistemas): excluye Industrial y profesor sin carrera', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));
      const comId = await crearComunicadoRef(c, cohorte.com5, 'COMUNICADO', null, 'Sistemas');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comId,
        titulo: 'Sistemas',
        autorId: cohorte.com5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: [],
      });

      const res = await receptoresEnCohorte(c, cohorte, comId);
      expect(res.claves).toEqual(['sis12', 'sis5', 'sisEgr']);
    });
  });

  it('Nivel 2 multi-decanato mixto ([5, 6] + carrera 10): filtra Ingeniería por Sistemas e incluye Postgrado íntegro', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.admin, 'ADMIN', null, 'Admin'));
      const comId = await crearComunicadoRef(c, cohorte.admin, 'COMUNICADO', null, 'Mixto');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comId,
        titulo: 'Mixto',
        autorId: cohorte.admin,
        decanatoIds: [5, 6],
        carreraIds: [10],
        trimestres: [],
      });

      const res = await receptoresEnCohorte(c, cohorte, comId);
      expect(res.claves).toEqual(['post1', 'sis12', 'sis5', 'sisEgr']);
    });
  });

  it('Nivel 3 Global: filtra por trimestre específico ("12") o solo "EGRESADO"', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.admin, 'ADMIN', null, 'Admin'));
      const comTrim12 = await crearComunicadoRef(c, cohorte.admin, 'COMUNICADO', null, 'Solo XII');
      const comEgr = await crearComunicadoRef(c, cohorte.admin, 'COMUNICADO', null, 'Solo Egr');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);

      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comTrim12,
        titulo: 'Solo XII',
        autorId: cohorte.admin,
        decanatoIds: [],
        carreraIds: [],
        trimestres: ['12'],
      });
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comEgr,
        titulo: 'Solo Egr',
        autorId: cohorte.admin,
        decanatoIds: [],
        carreraIds: [],
        trimestres: ['EGRESADO'],
      });

      expect((await receptoresEnCohorte(c, cohorte, comTrim12)).claves).toEqual(['ind12', 'sis12']);
      expect((await receptoresEnCohorte(c, cohorte, comEgr)).claves).toEqual(['admEgr', 'sisEgr']);
    });
  });

  it('3 niveles combinados en COMUNICADO ([5] + [10] + ["12", "EGRESADO"])', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));
      const comId = await crearComunicadoRef(c, cohorte.com5, 'COMUNICADO', null, 'Tesis XII');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comId,
        titulo: 'Tesis XII',
        autorId: cohorte.com5,
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12', 'EGRESADO'],
      });

      const res = await receptoresEnCohorte(c, cohorte, comId);
      expect(res.claves).toEqual(['sis12', 'sisEgr']);
      expect(res.titulos).toEqual(['Hay un comunicado nuevo para ti']);
    });
  });

  it('AVISO_DECANATO: solo notifica a ESTUDIANTE y respeta carrera + trimestre/egresado', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));
      const avisoDec = await crearComunicadoRef(c, cohorte.com5, 'AVISO_DECANATO', 5, 'Aviso Dec 5');
      const aviso3Niv = await crearComunicadoRef(c, cohorte.com5, 'AVISO_DECANATO', 5, 'Aviso Sis XII');

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);

      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: avisoDec,
        titulo: 'Aviso Dec 5',
        autorId: cohorte.com5,
        tipoComunicado: 'AVISO_DECANATO',
        decanatoIds: [5],
        carreraIds: [],
        trimestres: [],
      });
      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: aviso3Niv,
        titulo: 'Aviso Sis XII',
        autorId: cohorte.com5,
        tipoComunicado: 'AVISO_DECANATO',
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12', 'EGRESADO'],
      });

      const resDec = await receptoresEnCohorte(c, cohorte, avisoDec);
      expect(resDec.claves).toEqual(['ind12', 'sis12', 'sis5', 'sisEgr']);
      expect(resDec.titulos).toEqual(['Tu decanato tiene un aviso']);

      const res3 = await receptoresEnCohorte(c, cohorte, aviso3Niv);
      expect(res3.claves).toEqual(['sis12', 'sisEgr']);
      expect(res3.titulos).toEqual(['Tu decanato tiene un aviso']);
    });
  });

  it('multi-perfil: notifica sin duplicar en comunicado global/multi-decanato y persiste rol_destino en aviso', async () => {
    await withTx(async (c) => {
      const cohorte = await seedCohorte(c);
      // Convertimos prof5 (decanato 5) en estudiante también de Postgrado (decanato 6).
      await c.query(
        `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, trimestre, es_principal)
         VALUES ($1, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), 6, 2, false)`,
        [cohorte.prof5],
      );

      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));
      const comAmbas = await crearComunicadoRef(c, cohorte.com5, 'COMUNICADO', null, 'Ing + Post');

      // Aviso emitido para decanato 6 con claims de comunicador de decanato 6.
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 6, 'COM6'));
      const avisoPost = await crearComunicadoRef(c, cohorte.com5, 'AVISO_DECANATO', 6, 'Aviso Post');
      await setClaims(c, claimsFor(cohorte.com5, 'COMUNICADOR', 5, 'COM5'));

      const { dispRepo, push, uow } = makeDepsStubs();
      const handler = new FanOutComunicadoPublicado(notiRepo, dispRepo, push, uow);

      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: comAmbas,
        titulo: 'Ing + Post',
        autorId: cohorte.com5,
        decanatoIds: [5, 6],
        carreraIds: [],
        trimestres: [],
      });

      await handler.manejar({
        tipo: 'COMUNICADO_PUBLICADO',
        tx: c as unknown as DbTx,
        comunicadoId: avisoPost,
        titulo: 'Aviso Post',
        autorId: cohorte.com5,
        tipoComunicado: 'AVISO_DECANATO',
        decanatoIds: [6],
        carreraIds: [],
        trimestres: [],
      });

      await setClaims(c, claimsFor(cohorte.prof5, 'PROFESOR', 5, 'prof5'));
      const bandeja = await notiRepo.listar(c as unknown as DbTx, {
        soloNoLeidas: false,
        limit: 20,
        offset: 0,
      });

      const deComAmbas = bandeja.filter((n) => n.referenciaId === comAmbas);
      expect(deComAmbas).toHaveLength(1);
      expect(deComAmbas[0]?.rolDestino).toBeNull();

      const deAvisoPost = bandeja.filter((n) => n.referenciaId === avisoPost);
      expect(deAvisoPost).toHaveLength(1);
      expect(deAvisoPost[0]?.rolDestino).toBe('ESTUDIANTE');
    });
  });
});
