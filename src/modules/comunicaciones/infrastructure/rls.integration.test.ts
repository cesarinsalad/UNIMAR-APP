import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';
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
  role:
    | 'ESTUDIANTE'
    | 'PROFESOR'
    | 'PERSONAL'
    | 'COMUNICADOR'
    | 'ADMIN'
    | 'ADMIN_SISTEMA',
  decanatoId: number | null,
  nombre: string,
  seg: { carreraId?: number | null; trimestre?: number | null; esEgresado?: boolean } = {},
) {
  return JSON.stringify({
    sub: userId,
    role,
    decanato_id: decanatoId,
    carrera_id: seg.carreraId ?? null,
    trimestre: seg.trimestre ?? null,
    es_egresado: seg.esEgresado ?? false,
    nombre,
  });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

interface TestUsuarios {
  adminId: string;
  com5: string;
  com3: string;
  est5: string;
  est3: string;
  prof5: string;
  personal: string;
  adminSistema: string;
}

interface TestComunicados {
  borrador5: string;
  publicado5: string;
  publicado3: string;
  publicadoGlobal: string;
  aviso5: string;
  aviso3: string;
}

/**
 * Integración de RLS para el componente Comunicaciones.
 *
 * Evidencia ejecutable del modelo ABAC:
 * - comunicados: SELECT por audiencia/estado, INSERT con autor=claims.sub, UPDATE solo autor/ADMIN
 * - comunicado_audiencias: INSERT con decanato permitido, DELETE autor/ADMIN
 * - comunicado_adjuntos: SELECT hereda del comunicado, INSERT solo autor/ADMIN, DELETE autor/ADMIN
 * - comunicado_lecturas: INSERT solo propias, SELECT autor/ADMIN/propias
 * - comunicado_interes: INSERT propio sobre PUBLICADO visible, SELECT
 *   autor/ADMIN/propias, DELETE solo la propia
 *
 * Se saltan salvo que se pase RUN_DB_TESTS=1, para que `npm test` no dependa de Docker.
 *
 * Patrón: transacción manual con ROLLBACK al final para no dejar datos de prueba.
 * uow.runAs no sirve aquí porque toma una NUEVA conexión del pool y no vería
 * las filas insertadas en esta transacción.
 */
describe.skipIf(!RUN_DB_TESTS)('RLS Comunicaciones (ABAC)', () => {
  let pool: Pool;

  beforeAll(() => {
    pool = new Pool({ connectionString: DATABASE_URL });
  });

  afterAll(async () => {
    await pool.end();
  });

  // Helper que abre una transacción, ejecuta `fn` con un cliente que ya tiene
  // RLS activa, y hace ROLLBACK al final.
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

  // Helper que crea los usuarios de prueba y devuelve sus IDs.
  async function seedUsuarios(client: PoolClient): Promise<TestUsuarios> {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const admin = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin Test', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-A`), `admin-${ts}@unimar.edu.ve`],
    );
    const com5 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM 5', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-C5`), `com5-${ts}@unimar.edu.ve`],
    );
    const com3 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM 3', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 3) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-C3`), `com3-${ts}@unimar.edu.ve`],
    );
    const est5 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST 5', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-E5`), `est5-${ts}@unimar.edu.ve`],
    );
    const est3 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST 3', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 3) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-E3`), `est3-${ts}@unimar.edu.ve`],
    );
    const prof5 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'PROF 5', $2, (SELECT id FROM roles WHERE nombre='PROFESOR'), 5) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-P5`), `prof5-${ts}@unimar.edu.ve`],
    );
    const personal = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'PERSONAL', $2, (SELECT id FROM roles WHERE nombre='PERSONAL'), NULL) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-PERS`), `personal-${ts}@unimar.edu.ve`],
    );
    const adminSistema = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'ADMIN SISTEMA', $2, (SELECT id FROM roles WHERE nombre='ADMIN_SISTEMA'), NULL) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-SYS`), `admin-sistema-${ts}@unimar.edu.ve`],
    );

    return {
      adminId: admin.rows[0]!.id,
      com5: com5.rows[0]!.id,
      com3: com3.rows[0]!.id,
      est5: est5.rows[0]!.id,
      est3: est3.rows[0]!.id,
      prof5: prof5.rows[0]!.id,
      personal: personal.rows[0]!.id,
      adminSistema: adminSistema.rows[0]!.id,
    };
  }

  // Helper que crea comunicados de prueba con diferentes audiencias y estados.
  // Alterna claims entre COMUNICADOR (para insertar comunicados como el autor)
  // y ADMIN (para insertar audiencias de otro decanato).
  async function seedComunicados(
    client: PoolClient,
    u: TestUsuarios,
  ): Promise<TestComunicados> {
    // Insertar comunicados como el comunicador autor (claims.sub = autor_id)
    await setClaims(client, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

    // BORRADOR del comunicador de decanato 5
    const borrador5 = await client.query<{ id: string }>(
      'INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, $2, $3, $4, \'OTROS\') RETURNING id',
      ['Borrador 5', 'c', u.com5, 'BORRADOR'],
    );
    await client.query(
      'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)',
      [borrador5.rows[0]!.id],
    );

    // PUBLICADO del comunicador de decanato 5 con audiencia [5]
    const publicado5 = await client.query<{ id: string }>(
      'INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, $2, $3, $4, \'OTROS\') RETURNING id',
      ['Publicado 5', 'c', u.com5, 'PUBLICADO'],
    );
    await client.query(
      'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)',
      [publicado5.rows[0]!.id],
    );

    // AVISO del decanato 5: sin pivot; emisor + trigger de 14 días.
    const aviso5 = await client.query<{ id: string }>(
      `INSERT INTO comunicados
         (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
       VALUES ($1, 'c', $2, 'AVISO_DECANATO', 5, 'PUBLICADO', now(), 'DECANATOS')
       RETURNING id`,
      ['Aviso 5', u.com5],
    );

    // PUBLICADO del comunicador de decanato 3 con audiencia [3]
    await setClaims(client, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));
    const publicado3 = await client.query<{ id: string }>(
      'INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, $2, $3, $4, \'OTROS\') RETURNING id',
      ['Publicado 3', 'c', u.com3, 'PUBLICADO'],
    );
    await client.query(
      'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 3)',
      [publicado3.rows[0]!.id],
    );

    const aviso3 = await client.query<{ id: string }>(
      `INSERT INTO comunicados
         (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
       VALUES ($1, 'c', $2, 'AVISO_DECANATO', 3, 'PUBLICADO', now(), 'DECANATOS')
       RETURNING id`,
      ['Aviso 3', u.com3],
    );

    // PUBLICADO GLOBAL (sin audiencias) - como ADMIN porque comunicador no puede crear GLOBAL
    await setClaims(client, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
    const publicadoGlobal = await client.query<{ id: string }>(
      'INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ($1, $2, $3, $4, \'OTROS\') RETURNING id',
      ['Global', 'c', u.adminId, 'PUBLICADO'],
    );

    return {
      borrador5: borrador5.rows[0]!.id,
      publicado5: publicado5.rows[0]!.id,
      publicado3: publicado3.rows[0]!.id,
      publicadoGlobal: publicadoGlobal.rows[0]!.id,
      aviso5: aviso5.rows[0]!.id,
      aviso3: aviso3.rows[0]!.id,
    };
  }

  // ──────────────────────────────────────────────────────────
  // comunicados: SELECT
  // ──────────────────────────────────────────────────────────
  describe('comunicados SELECT', () => {
    it('ADMIN ve todos los COMUNICADOS independientemente de estado y audiencia, pero no avisos', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query<{ id: string }>('SELECT id FROM comunicados ORDER BY titulo');
        const ids = result.rows.map((r) => r.id);
        expect(ids).toContain(coms.borrador5);
        expect(ids).toContain(coms.publicado5);
        expect(ids).toContain(coms.publicado3);
        expect(ids).toContain(coms.publicadoGlobal);
        expect(ids).not.toContain(coms.aviso5);
        expect(ids).not.toContain(coms.aviso3);
      });
    });

    it('colega COMUNICADOR del decanato emisor ve avisos no-borrador; otro decanato y ADMIN no', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        const colegaRes = await c.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM 5B', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
          [cedulaDePrueba(`TEST-${ts}-C5B`), `com5b-${ts}@unimar.edu.ve`],
        );
        const colega5 = colegaRes.rows[0]!.id;
        const coms = await seedComunicados(c, u);

        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        const borradorAviso = await c.query<{ id: string }>(
          `INSERT INTO comunicados
             (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, categoria)
           VALUES ('Aviso borrador 5', 'c', $1, 'AVISO_DECANATO', 5, 'BORRADOR', 'DECANATOS')
           RETURNING id`,
          [u.com5],
        );
        const avisoBorrador5 = borradorAviso.rows[0]!.id;

        // Colega del mismo decanato ve aviso5 (publicado), pero no el borrador ajeno.
        await setClaims(c, claimsFor(colega5, 'COMUNICADOR', 5, 'COM5B'));
        const resColega = await c.query<{ id: string }>('SELECT id FROM comunicados');
        const idsColega = resColega.rows.map((r) => r.id);
        expect(idsColega).toContain(coms.aviso5);
        expect(idsColega).not.toContain(avisoBorrador5);
        expect(idsColega).not.toContain(coms.aviso3);

        // COMUNICADOR de otro decanato no ve avisos del decanato 5.
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));
        const resCom3 = await c.query<{ id: string }>(
          'SELECT id FROM comunicados WHERE id = ANY($1::uuid[])',
          [[coms.aviso5, avisoBorrador5]],
        );
        expect(resCom3.rowCount).toBe(0);

        // ADMIN tampoco ve ninguno de los avisos.
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const resAdmin = await c.query<{ id: string }>(
          'SELECT id FROM comunicados WHERE id = ANY($1::uuid[])',
          [[coms.aviso5, avisoBorrador5, coms.aviso3]],
        );
        expect(resAdmin.rowCount).toBe(0);
      });
    });

    it('Autor ve sus comunicados en cualquier estado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query<{ id: string }>(
          "SELECT id FROM comunicados WHERE autor_id = $1",
          [u.com5],
        );
        const ids = result.rows.map((r) => r.id);
        expect(ids).toContain(coms.borrador5);
        expect(ids).toContain(coms.publicado5);
        expect(ids).toContain(coms.aviso5);
      });
    });

    it('ESTUDIANTE decanato 5 lee todos los COMUNICADOS vigentes y solo el aviso de su decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        const result = await c.query<{ id: string }>('SELECT id FROM comunicados ORDER BY titulo');
        const ids = result.rows.map((r) => r.id);
        expect(ids).toContain(coms.publicado5);
        expect(ids).toContain(coms.publicado3);
        expect(ids).toContain(coms.publicadoGlobal);
        expect(ids).toContain(coms.aviso5);
        expect(ids).not.toContain(coms.aviso3);
        expect(ids).not.toContain(coms.borrador5);
      });
    });

    it('ESTUDIANTE decanato 3 lee los comunicados normales y no el aviso de otro decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));

        const result = await c.query<{ id: string }>('SELECT id FROM comunicados');
        const ids = result.rows.map((r) => r.id);
        expect(ids).toContain(coms.publicado3);
        expect(ids).toContain(coms.publicado5);
        expect(ids).toContain(coms.publicadoGlobal);
        expect(ids).toContain(coms.aviso3);
        expect(ids).not.toContain(coms.aviso5);
      });
    });

    it('el repositorio deriva la audiencia del emisor y bloquea el detalle ajeno', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        const repo = new PostgresComunicadoRepository();

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        const propio = await repo.buscarPorId(c, coms.aviso5);
        expect(propio).toMatchObject({
          tipo: 'AVISO_DECANATO',
          decanatoEmisorId: 5,
          decanatoIds: [5],
        });

        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));
        await expect(repo.buscarPorId(c, coms.aviso5)).resolves.toBeNull();
      });
    });

    it('PROFESOR no accede a avisos aunque comparta decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.prof5, 'PROFESOR', 5, 'Prof5'));

        const result = await c.query<{ id: string }>('SELECT id FROM comunicados');
        const ids = result.rows.map((r) => r.id);
        expect(ids).toContain(coms.publicado5);
        expect(ids).not.toContain(coms.aviso5);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicados: INSERT
  // ──────────────────────────────────────────────────────────
  describe('comunicados INSERT', () => {
    it('COMUNICADOR inserta con autor_id = claims.sub OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query<{ id: string }>(
          "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('t', 'c', $1, 'BORRADOR', 'OTROS') RETURNING id",
          [u.com5],
        );
        expect(result.rows[0]!.id).toBeDefined();
      });
    });

    it('COMUNICADOR inserta un aviso con su decanato como emisor', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query<{ id: string; decanato_emisor_id: number }>(
          `INSERT INTO comunicados
             (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, categoria)
           VALUES ('Aviso', 'c', $1, 'AVISO_DECANATO', 5, 'BORRADOR', 'DECANATOS')
           RETURNING id, decanato_emisor_id`,
          [u.com5],
        );
        expect(result.rows[0]!.decanato_emisor_id).toBe(5);
      });
    });

    it('COMUNICADOR no puede emitir un aviso de otro decanato -> 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query(
            `INSERT INTO comunicados
               (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, categoria)
             VALUES ('Aviso falso', 'c', $1, 'AVISO_DECANATO', 3, 'BORRADOR', 'DECANATOS')`,
            [u.com5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('ADMIN no puede emitir avisos -> 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        await expect(
          c.query(
            `INSERT INTO comunicados
               (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, categoria)
             VALUES ('Aviso admin', 'c', $1, 'AVISO_DECANATO', 5, 'BORRADOR', 'DECANATOS')`,
            [u.adminId],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('COMUNICADOR con autor_id != claims.sub -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query(
            "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('t', 'c', $1, 'BORRADOR', 'OTROS')",
            [u.adminId],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('ESTUDIANTE intenta insertar -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await expect(
          c.query(
            "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('t', 'c', $1, 'BORRADOR', 'OTROS')",
            [u.est5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it.each([
      ['PROFESOR', 'prof5', 5],
      ['PERSONAL', 'personal', null],
      ['ADMIN_SISTEMA', 'adminSistema', null],
    ] as const)('%s intenta insertar -> error 42501', async (rol, usuario, decanato) => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const userId = u[usuario];
        await setClaims(c, claimsFor(userId, rol, decanato, rol));

        await expect(
          c.query(
            "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('t', 'c', $1, 'BORRADOR', 'OTROS')",
            [userId],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicados: UPDATE
  // ──────────────────────────────────────────────────────────
  describe('comunicados UPDATE', () => {
    it('Autor actualiza su comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          "UPDATE comunicados SET titulo = 'nuevo' WHERE id = $1",
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('no se puede convertir un aviso en comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query("UPDATE comunicados SET tipo = 'COMUNICADO' WHERE id = $1", [coms.aviso5]),
        ).rejects.toThrow(/inmutables/);
      });
    });

    it('no se puede cambiar el decanato emisor de un aviso', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query('UPDATE comunicados SET decanato_emisor_id = 3 WHERE id = $1', [coms.aviso5]),
        ).rejects.toThrow(/inmutables/);
      });
    });

    it('ADMIN actualiza cualquier comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query(
          "UPDATE comunicados SET titulo = 'admin-edit' WHERE id = $1",
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN no puede actualizar un aviso de decanato -> 0 filas afectadas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query(
          "UPDATE comunicados SET titulo = 'admin-edit-aviso' WHERE id = $1",
          [coms.aviso5],
        );
        expect(result.rowCount).toBe(0);
      });
    });

    it('COMUNICADOR ajeno intenta actualizar -> 0 filas afectadas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        const result = await c.query(
          "UPDATE comunicados SET titulo = 'hack' WHERE id = $1",
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicados: borrado lógico (deleted_at)
  // ──────────────────────────────────────────────────────────
  describe('comunicados soft delete', () => {
    it('Autor marca deleted_at en su BORRADOR y el estudiante deja de verlo', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const upd = await c.query(
          'UPDATE comunicados SET deleted_at = now(), deleted_by = $2 WHERE id = $1',
          [coms.borrador5, u.com5],
        );
        expect(upd.rowCount).toBe(1);

        // El autor conserva acceso directo (la RLS SELECT se evalúa sobre la
        // fila nueva del UPDATE); el repositorio filtra deleted_at IS NULL.
        const propio = await c.query('SELECT id FROM comunicados WHERE id = $1', [coms.borrador5]);
        expect(propio.rowCount).toBe(1);

        // Para el público (estudiante) ya no existe.
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const publico = await c.query('SELECT id FROM comunicados WHERE id = $1', [coms.borrador5]);
        expect(publico.rowCount).toBe(0);
      });
    });

    it('ADMIN elimina un PUBLICADO ajeno y el estudiante deja de verlo', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const upd = await c.query(
          'UPDATE comunicados SET deleted_at = now() WHERE id = $1',
          [coms.publicado5],
        );
        expect(upd.rowCount).toBe(1);

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const sel = await c.query('SELECT id FROM comunicados WHERE id = $1', [coms.publicado5]);
        expect(sel.rowCount).toBe(0);
      });
    });

    it('COMUNICADOR ajeno no puede eliminar -> 0 filas y sigue visible', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        const upd = await c.query(
          'UPDATE comunicados SET deleted_at = now() WHERE id = $1',
          [coms.borrador5],
        );
        expect(upd.rowCount).toBe(0);

        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        const sel = await c.query('SELECT id FROM comunicados WHERE id = $1', [coms.borrador5]);
        expect(sel.rowCount).toBe(1);
      });
    });

    it('ESTUDIANTE no puede eliminar -> 0 filas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));

        const upd = await c.query(
          'UPDATE comunicados SET deleted_at = now() WHERE id = $1',
          [coms.publicado5],
        );
        expect(upd.rowCount).toBe(0);
      });
    });

    it('Un eliminado no se puede volver a editar vía app_bff -> 0 filas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const del = await c.query(
          'UPDATE comunicados SET deleted_at = now() WHERE id = $1',
          [coms.borrador5],
        );
        expect(del.rowCount).toBe(1);

        const edit = await c.query(
          "UPDATE comunicados SET titulo = 'resucitado' WHERE id = $1",
          [coms.borrador5],
        );
        expect(edit.rowCount).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // soft delete (PostgresComunicadoRepository): la app lo oculta
  // ──────────────────────────────────────────────────────────
  describe('soft delete (PostgresComunicadoRepository)', () => {
    const repo = new PostgresComunicadoRepository();

    it('marcarEliminado lo oculta en buscarPorId, listar y conteos', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(repo.marcarEliminado(c, coms.borrador5, u.com5)).resolves.toBe(true);
        // Idempotente: la segunda vez ya no hay fila vigente que marcar.
        await expect(repo.marcarEliminado(c, coms.borrador5, u.com5)).resolves.toBe(false);

        await expect(repo.buscarPorId(c, coms.borrador5)).resolves.toBeNull();

        const listado = await repo.listar(c, { limit: 100, offset: 0 });
        expect(listado.map((x) => x.id)).not.toContain(coms.borrador5);

        const conteos = await repo.contarPorEstado(c);
        expect(conteos.BORRADOR).toBe(0);
      });
    });

    it('COMUNICADOR ajeno no puede marcar eliminado (RLS) -> false', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        await expect(repo.marcarEliminado(c, coms.borrador5, u.com3)).resolves.toBe(false);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_audiencias: INSERT
  // ──────────────────────────────────────────────────────────
  describe('comunicado_audiencias INSERT', () => {
    it('COMUNICADOR inserta audiencia de su propio decanato OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Eliminar la audiencia del borrador para insertar una nueva
        await c.query('DELETE FROM comunicado_audiencias WHERE comunicado_id = $1', [coms.borrador5]);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)',
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('un aviso no puede recibir filas de audiencia', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query(
            'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)',
            [coms.aviso5],
          ),
        ).rejects.toThrow(/no usan comunicado_audiencias/);
      });
    });

    it('COMUNICADOR intenta insertar audiencia de otro decanato -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await c.query('DELETE FROM comunicado_audiencias WHERE comunicado_id = $1', [coms.borrador5]);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query(
            'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 3)',
            [coms.borrador5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('ADMIN inserta audiencia de cualquier decanato OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await c.query('DELETE FROM comunicado_audiencias WHERE comunicado_id = $1', [coms.borrador5]);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query(
          'INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 3)',
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_audiencias: DELETE
  // ──────────────────────────────────────────────────────────
  describe('comunicado_audiencias DELETE', () => {
    it('Autor elimina audiencias de su comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          'DELETE FROM comunicado_audiencias WHERE comunicado_id = $1',
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN elimina audiencias de cualquier comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query(
          'DELETE FROM comunicado_audiencias WHERE comunicado_id = $1',
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('COMUNICADOR ajeno intenta eliminar -> 0 filas afectadas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        const result = await c.query(
          'DELETE FROM comunicado_audiencias WHERE comunicado_id = $1',
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_adjuntos: SELECT
  // ──────────────────────────────────────────────────────────
  describe('comunicado_adjuntos SELECT', () => {
    it('Autor ve adjuntos de su comunicado (cualquier estado)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Insertar un adjunto en el borrador
        await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query<{ id: string }>(
          'SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1',
          [coms.borrador5],
        );
        expect(result.rows.length).toBe(1);
      });
    });

    it('ADMIN ve todos los adjuntos', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query<{ id: string }>('SELECT id FROM comunicado_adjuntos');
        expect(result.rows.length).toBeGreaterThanOrEqual(1);
      });
    });

    it('ESTUDIANTE ve adjuntos de comunicado PUBLICADO visible', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.publicado5],
        );
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        const result = await c.query<{ id: string }>(
          'SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1',
          [coms.publicado5],
        );
        expect(result.rows.length).toBe(1);
      });
    });

    it('los adjuntos de un aviso solo los ve su decanato emisor', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/aviso', 'a.pdf', 'application/pdf')",
          [coms.aviso5],
        );

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        const miembro = await c.query('SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1', [
          coms.aviso5,
        ]);
        expect(miembro.rowCount).toBe(1);

        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));
        const ajeno = await c.query('SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1', [
          coms.aviso5,
        ]);
        expect(ajeno.rowCount).toBe(0);

        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const admin = await c.query('SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1', [
          coms.aviso5,
        ]);
        expect(admin.rowCount).toBe(0);
      });
    });

    it('ESTUDIANTE no ve adjuntos de comunicado BORRADOR', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        const result = await c.query<{ id: string }>(
          'SELECT id FROM comunicado_adjuntos WHERE comunicado_id = $1',
          [coms.borrador5],
        );
        expect(result.rows.length).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_adjuntos: INSERT
  // ──────────────────────────────────────────────────────────
  describe('comunicado_adjuntos INSERT', () => {
    it('Autor inserta adjunto en su comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN inserta adjunto en cualquier comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
          [coms.borrador5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN no puede insertar adjunto en un aviso de decanato -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        await expect(
          c.query(
            "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/aviso', 'a.png', 'image/png')",
            [coms.aviso5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('COMUNICADOR ajeno intenta insertar -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        await expect(
          c.query(
            "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
            [coms.borrador5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('ESTUDIANTE intenta insertar -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await expect(
          c.query(
            "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png')",
            [coms.borrador5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_adjuntos: DELETE
  // ──────────────────────────────────────────────────────────
  describe('comunicado_adjuntos DELETE', () => {
    it('Autor elimina adjunto de su comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        const adj = await c.query<{ id: string }>(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png') RETURNING id",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query('DELETE FROM comunicado_adjuntos WHERE id = $1', [adj.rows[0]!.id]);
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN elimina adjunto de cualquier comunicado OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        const adj = await c.query<{ id: string }>(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png') RETURNING id",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query('DELETE FROM comunicado_adjuntos WHERE id = $1', [adj.rows[0]!.id]);
        expect(result.rowCount).toBe(1);
      });
    });

    it('ADMIN no puede eliminar adjunto de un aviso de decanato -> 0 filas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        const adj = await c.query<{ id: string }>(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/aviso', 'a.png', 'image/png') RETURNING id",
          [coms.aviso5],
        );
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query('DELETE FROM comunicado_adjuntos WHERE id = $1', [adj.rows[0]!.id]);
        expect(result.rowCount).toBe(0);
      });
    });

    it('COMUNICADOR ajeno intenta eliminar -> 0 filas afectadas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        const adj = await c.query<{ id: string }>(
          "INSERT INTO comunicado_adjuntos (comunicado_id, storage_path, nombre, mime_type) VALUES ($1, 'path/adj1', 'a.png', 'image/png') RETURNING id",
          [coms.borrador5],
        );
        await setClaims(c, claimsFor(u.com3, 'COMUNICADOR', 3, 'COM3'));

        const result = await c.query('DELETE FROM comunicado_adjuntos WHERE id = $1', [adj.rows[0]!.id]);
        expect(result.rowCount).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_lecturas: INSERT
  // ──────────────────────────────────────────────────────────
  describe('comunicado_lecturas INSERT', () => {
    it('ESTUDIANTE inserta lectura propia OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        const result = await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('ESTUDIANTE intenta insertar lectura de otro -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await expect(
          c.query(
            'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
            [coms.publicado5, u.est3],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_lecturas: SELECT
  // ──────────────────────────────────────────────────────────
  describe('comunicado_lecturas SELECT', () => {
    it('Autor ve lecturas de su comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Insertar lectura como est5
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          'SELECT count(*)::int AS n FROM comunicado_lecturas WHERE comunicado_id = $1',
          [coms.publicado5],
        );
        expect(result.rows[0]!.n).toBe(1);
      });
    });

    it('ADMIN ve lecturas de cualquier comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Insertar lectura como est5 (la política exige usuario_id = claims.sub)
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const result = await c.query('SELECT count(*)::int AS n FROM comunicado_lecturas');
        expect(result.rows[0]!.n).toBeGreaterThanOrEqual(1);
      });
    });

    it('ADMIN no ve lecturas de un aviso de decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.aviso5, u.est5],
        );

        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_lecturas WHERE comunicado_id = $1',
          [coms.aviso5],
        );
        expect(result.rows[0]!.n).toBe(0);
      });
    });

    it('ESTUDIANTE ve solo sus propias lecturas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Insertar lectura de est5 (como est5)
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );
        // Insertar lectura de est3 (como est3)
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));
        await c.query(
          'INSERT INTO comunicado_lecturas (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado3, u.est3],
        );
        // Verificar como est5 que solo ve sus propias lecturas
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        const result = await c.query('SELECT usuario_id FROM comunicado_lecturas ORDER BY usuario_id');
        const ids = result.rows.map((r) => r.usuario_id);
        expect(ids).toEqual([u.est5]);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // comunicado_interes: confirmación positiva del lector
  // ──────────────────────────────────────────────────────────
  describe('comunicado_interes INSERT', () => {
    it('ESTUDIANTE confirma interés propio en un publicado visible OK', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );

        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_interes WHERE comunicado_id = $1',
          [coms.publicado5],
        );
        expect(result.rows[0]!.n).toBe(1);
      });
    });

    it('ESTUDIANTE intenta confirmar por otro -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await expect(
          c.query('INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)', [
            coms.publicado5,
            u.est3,
          ]),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('el autor no puede confirmar interés en su propio comunicado -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        await expect(
          c.query('INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)', [
            coms.publicado5,
            u.com5,
          ]),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('un aviso fuera de la audiencia no admite interés -> error 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // Los COMUNICADO normales son legibles por toda la comunidad; los
        // avisos sí restringen lectura por decanato emisor. est3 no ve el
        // aviso del decanato 5, así que la RLS rechaza la confirmación.
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));

        await expect(
          c.query('INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)', [
            coms.aviso5,
            u.est3,
          ]),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });
  });

  describe('comunicado_interes SELECT', () => {
    it('el autor ve el agregado de su comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );

        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_interes WHERE comunicado_id = $1',
          [coms.publicado5],
        );
        expect(result.rows[0]!.n).toBe(1);
      });
    });

    it('ESTUDIANTE ve solo su propia confirmación', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado5, u.est5],
        );
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicado3, u.est3],
        );

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        const result = await c.query<{ usuario_id: string }>(
          'SELECT usuario_id FROM comunicado_interes',
        );
        expect(result.rows.map((r) => r.usuario_id)).toEqual([u.est5]);
      });
    });

    it('ADMIN no ve confirmaciones de interés de un aviso de decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.aviso5, u.est5],
        );

        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_interes WHERE comunicado_id = $1',
          [coms.aviso5],
        );
        expect(result.rows[0]!.n).toBe(0);
      });
    });
  });

  describe('comunicado_interes DELETE', () => {
    it('retira solo la confirmación propia', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicadoGlobal, u.est5],
        );
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'Est3'));
        await c.query(
          'INSERT INTO comunicado_interes (comunicado_id, usuario_id) VALUES ($1, $2)',
          [coms.publicadoGlobal, u.est3],
        );

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));
        await c.query(
          'DELETE FROM comunicado_interes WHERE comunicado_id = $1 AND usuario_id = $2',
          [coms.publicadoGlobal, u.est3],
        );

        // La RLS no deja borrar la fila ajena: ambas siguen presentes. Se
        // cuenta como ADMIN, porque est5 solo puede ver su propia fila.
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_interes WHERE comunicado_id = $1',
          [coms.publicadoGlobal],
        );
        expect(result.rows[0]!.n).toBe(2);
      });
    });
  });

  describe('interés (PostgresComunicadoRepository)', () => {
    const repo = new PostgresComunicadoRepository();

    it('marcar es idempotente y estaInteresado refleja la fila', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await repo.marcarInteres(c, coms.publicado5, u.est5);
        await repo.marcarInteres(c, coms.publicado5, u.est5);

        await expect(repo.estaInteresado(c, coms.publicado5, u.est5)).resolves.toBe(true);
        await expect(repo.contarInteresados(c, coms.publicado5)).resolves.toBe(1);

        await repo.retirarInteres(c, coms.publicado5, u.est5);
        await expect(repo.estaInteresado(c, coms.publicado5, u.est5)).resolves.toBe(false);
      });
    });

    it('sesión huérfana (sub inexistente): no lanza ni inserta (best-effort)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        const subHuerfano = '00000000-0000-4000-8000-000000000000';
        await setClaims(c, claimsFor(subHuerfano, 'ESTUDIANTE', 5, 'Huérfano'));

        await expect(
          repo.marcarInteres(c, coms.publicadoGlobal, subHuerfano),
        ).resolves.toBeUndefined();
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // registrarLectura: best-effort ante sesión huérfana
  // ──────────────────────────────────────────────────────────
  describe('registrarLectura (PostgresComunicadoRepository)', () => {
    const repo = new PostgresComunicadoRepository();

    it('usuario existente inserta la lectura', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Est5'));

        await repo.registrarLectura(c, coms.publicado5, u.est5);

        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_lecturas WHERE comunicado_id = $1',
          [coms.publicado5],
        );
        expect(result.rows[0]!.n).toBe(1);
      });
    });

    it('sesión huérfana (sub inexistente): no lanza ni inserta (best-effort)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);
        // El claims.sub simulado no existe en usuarios: la FK fallaría sin
        // el guard. La lectura del comunicado debe seguir funcionando.
        const subHuerfano = '00000000-0000-4000-8000-000000000000';
        await setClaims(c, claimsFor(subHuerfano, 'ESTUDIANTE', 5, 'Huérfano'));

        await expect(repo.registrarLectura(c, coms.publicadoGlobal, subHuerfano)).resolves.toBeUndefined();

        const result = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM comunicado_lecturas WHERE comunicado_id = $1',
          [coms.publicadoGlobal],
        );
        expect(result.rows[0]!.n).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // Segmentación en 3 niveles (RLS de avisos + coherencia de pivotes)
  // ──────────────────────────────────────────────────────────
  describe('Segmentación 3 niveles (RLS + triggers)', () => {
    it('AVISO_DECANATO filtra lectura por carrera, trimestre y egresado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const aviso = await c.query<{ id: string }>(
          `INSERT INTO comunicados
             (titulo, cuerpo, autor_id, tipo, decanato_emisor_id, estado, publicado_at, categoria)
           VALUES ('Aviso Sistemas Egresados', 'c', $1, 'AVISO_DECANATO', 5, 'PUBLICADO', now(), 'DECANATOS')
           RETURNING id`,
          [u.com5],
        );
        const avisoId = aviso.rows[0]!.id;
        await c.query(
          'INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) VALUES ($1, 10)',
          [avisoId],
        );
        await c.query(
          "INSERT INTO comunicado_audiencia_trimestres (comunicado_id, trimestre) VALUES ($1, '12'), ($1, 'EGRESADO')",
          [avisoId],
        );

        // Estudiante Sistemas 12 -> SÍ ve el aviso
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Sis12', { carreraId: 10, trimestre: 12 }));
        const veSis12 = await c.query('SELECT id FROM comunicados WHERE id = $1', [avisoId]);
        expect(veSis12.rowCount).toBe(1);

        // Egresado de Sistemas -> SÍ ve el aviso
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'SisEgr', { carreraId: 10, esEgresado: true }));
        const veEgr = await c.query('SELECT id FROM comunicados WHERE id = $1', [avisoId]);
        expect(veEgr.rowCount).toBe(1);

        // Estudiante Industrial 12 (carrera 11) -> NO ve el aviso
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Ind12', { carreraId: 11, trimestre: 12 }));
        const veInd12 = await c.query('SELECT id FROM comunicados WHERE id = $1', [avisoId]);
        expect(veInd12.rowCount).toBe(0);

        // Estudiante Sistemas 5to trimestre -> NO ve el aviso
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'Sis5', { carreraId: 10, trimestre: 5 }));
        const veSis5 = await c.query('SELECT id FROM comunicados WHERE id = $1', [avisoId]);
        expect(veSis5.rowCount).toBe(0);
      });
    });

    it('trigger rechaza insertar carrera fuera de decanatos del comunicado', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        const com = await c.query<{ id: string }>(
          "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('T', 'c', $1, 'BORRADOR', 'OTROS') RETURNING id",
          [u.adminId],
        );
        const comId = com.rows[0]!.id;
        await c.query('INSERT INTO comunicado_audiencias (comunicado_id, decanato_id) VALUES ($1, 5)', [comId]);

        await expect(
          c.query('INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) VALUES ($1, 8)', [comId]),
        ).rejects.toThrow();
      });
    });

    it('ADMIN no puede insertar ni eliminar carreras/trimestres de un aviso de decanato', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const coms = await seedComunicados(c, u);

        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        await c.query(
          'INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) VALUES ($1, 10)',
          [coms.aviso5],
        );
        await c.query(
          "INSERT INTO comunicado_audiencia_trimestres (comunicado_id, trimestre) VALUES ($1, '12')",
          [coms.aviso5],
        );

        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
        // Cada rechazo aborta la transacción: se aísla en un savepoint para
        // poder verificar después que los DELETE tampoco afectan al aviso.
        await c.query('SAVEPOINT intento_carrera');
        await expect(
          c.query(
            'INSERT INTO comunicado_audiencia_carreras (comunicado_id, carrera_id) VALUES ($1, 11)',
            [coms.aviso5],
          ),
        ).rejects.toThrow();
        await c.query('ROLLBACK TO SAVEPOINT intento_carrera');

        await c.query('SAVEPOINT intento_trimestre');
        await expect(
          c.query(
            "INSERT INTO comunicado_audiencia_trimestres (comunicado_id, trimestre) VALUES ($1, 'EGRESADO')",
            [coms.aviso5],
          ),
        ).rejects.toThrow();
        await c.query('ROLLBACK TO SAVEPOINT intento_trimestre');

        const delCarrera = await c.query(
          'DELETE FROM comunicado_audiencia_carreras WHERE comunicado_id = $1 AND carrera_id = 10',
          [coms.aviso5],
        );
        const delTrim = await c.query(
          "DELETE FROM comunicado_audiencia_trimestres WHERE comunicado_id = $1 AND trimestre = '12'",
          [coms.aviso5],
        );
        expect(delCarrera.rowCount).toBe(0);
        expect(delTrim.rowCount).toBe(0);
      });
    });

    it('usuario mixto COMUNICADOR + ESTUDIANTE no ve sus borradores editoriales cuando cambia a ESTUDIANTE', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await c.query(
          `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, trimestre, es_principal)
           VALUES ($1, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), 6, 2, false)`,
          [u.com5],
        );

        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));
        const borrador = await c.query<{ id: string }>(
          "INSERT INTO comunicados (titulo, cuerpo, autor_id, estado, categoria) VALUES ('Borrador privado', 'c', $1, 'BORRADOR', 'OTROS') RETURNING id",
          [u.com5],
        );
        const borradorId = borrador.rows[0]!.id;

        const comoCom = await c.query<{ id: string }>('SELECT id FROM comunicados WHERE id = $1', [borradorId]);
        expect(comoCom.rows).toHaveLength(1);

        await setClaims(c, claimsFor(u.com5, 'ESTUDIANTE', 6, 'COM5'));
        const comoEst = await c.query<{ id: string }>('SELECT id FROM comunicados WHERE id = $1', [borradorId]);
        expect(comoEst.rows).toHaveLength(0);
      });
    });
  });
});
