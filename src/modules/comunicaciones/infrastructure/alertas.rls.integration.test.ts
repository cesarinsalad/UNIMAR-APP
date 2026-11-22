import 'dotenv/config';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import { PostgresAlertaRepository } from './postgresAlertaRepository';

const SAL_CEDULA = Math.random().toString(36).slice(2);
function cedulaDePrueba(etiqueta: string): string {
  const base = `${SAL_CEDULA}:${etiqueta}`;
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
  role: 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'COMUNICADOR' | 'ADMIN' | 'ADMIN_SISTEMA',
  decanatoId: number | null,
  nombre: string,
) {
  return JSON.stringify({
    sub: userId,
    role,
    decanato_id: decanatoId,
    nombre,
  });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

describe.skipIf(!RUN_DB_TESTS)('RLS Alertas Urgentes (ABAC)', () => {
  let pool: Pool;
  const repo = new PostgresAlertaRepository();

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

  async function seedUsuarios(client: PoolClient) {
    const ts = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const admin = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin Alerta', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [cedulaDePrueba(`AL-${ts}-A`), `alerta-admin-${ts}@unimar.edu.ve`],
    );
    const com = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM Alerta', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [cedulaDePrueba(`AL-${ts}-C`), `alerta-com-${ts}@unimar.edu.ve`],
    );
    const est = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST Alerta', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [cedulaDePrueba(`AL-${ts}-E`), `alerta-est-${ts}@unimar.edu.ve`],
    );
    return {
      adminId: admin.rows[0]!.id,
      comId: com.rows[0]!.id,
      estId: est.rows[0]!.id,
    };
  }

  it('COMUNICADOR y ESTUDIANTE no pueden insertar ni modificar alertas (RLS)', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      const futuro = new Date(Date.now() + 2 * 60 * 60 * 1000);

      await setClaims(c, claimsFor(u.comId, 'COMUNICADOR', 5, 'COM'));
      await expect(
        c.query(
          'INSERT INTO alertas (titulo, mensaje, autor_id, expira_at) VALUES ($1, $2, $3, $4)',
          ['Falla eléctrica', 'Sin servicio eléctrico en todo el campus.', u.comId, futuro],
        ),
      ).rejects.toThrow();
    });

    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      const futuro = new Date(Date.now() + 2 * 60 * 60 * 1000);

      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const creada = await repo.crear(c, {
        titulo: 'Clases suspendidas',
        mensaje: 'Suspensión por mantenimiento eléctrico de emergencia.',
        autorId: u.adminId,
        expiraAt: futuro,
      });
      expect(creada.estado).toBe('ACTIVA');

      await setClaims(c, claimsFor(u.estId, 'ESTUDIANTE', 5, 'EST'));
      const updateEst = await c.query("UPDATE alertas SET titulo = 'Hack' WHERE id = $1", [
        creada.id,
      ]);
      expect(updateEst.rowCount).toBe(0);

      await setClaims(c, claimsFor(u.comId, 'COMUNICADOR', 5, 'COM'));
      const updateCom = await c.query("UPDATE alertas SET resuelta_at = now() WHERE id = $1", [
        creada.id,
      ]);
      expect(updateCom.rowCount).toBe(0);
    });
  });

  it('lectores ven alertas activas pero NO resueltas ni expiradas; ADMIN ve historial completo', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

      const activa = await repo.crear(c, {
        titulo: 'Alerta activa',
        mensaje: 'Emergencia vigente para toda la universidad.',
        autorId: u.adminId,
        expiraAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
      });
      const paraResolver = await repo.crear(c, {
        titulo: 'Alerta resuelta',
        mensaje: 'Situación ya controlada por el equipo técnico.',
        autorId: u.adminId,
        expiraAt: new Date(Date.now() + 4 * 60 * 60 * 1000),
      });
      await repo.resolver(c, paraResolver.id, u.adminId);

      // Alerta ya expirada
      await c.query(
        `INSERT INTO alertas (titulo, mensaje, autor_id, created_at, expira_at)
         VALUES ('Alerta vencida', 'Ya venció hace dos horas en el sistema.', $1, now() - interval '4 hours', now() - interval '2 hours')`,
        [u.adminId],
      );

      await setClaims(c, claimsFor(u.estId, 'ESTUDIANTE', 5, 'EST'));
      const activasEst = await repo.listarActivas(c, u.estId);
      expect(activasEst.map((a) => a.id)).toEqual([activa.id]);

      const todasVisiblesEst = await c.query<{ id: string }>('SELECT id FROM alertas');
      expect(todasVisiblesEst.rows.map((r) => r.id)).toEqual([activa.id]);

      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const historial = await repo.listarHistorial(c, { limit: 20, offset: 0 });
      expect(historial.total).toBeGreaterThanOrEqual(3);
      expect(historial.items[0]?.id).toBe(activa.id);
    });
  });

  it('alerta_confirmaciones: usuario confirma una alerta activa una sola vez y ADMIN ve conteo agregado', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

      const activa = await repo.crear(c, {
        titulo: 'Corte de agua',
        mensaje: 'Suspensión temporal de actividades por falla hídrica.',
        autorId: u.adminId,
        expiraAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
      });
      const resuelta = await repo.crear(c, {
        titulo: 'Corte resuelto',
        mensaje: 'El servicio eléctrico fue restablecido en la sede.',
        autorId: u.adminId,
        expiraAt: new Date(Date.now() + 3 * 60 * 60 * 1000),
      });
      await repo.resolver(c, resuelta.id, u.adminId);

      await setClaims(c, claimsFor(u.estId, 'ESTUDIANTE', 5, 'EST'));
      expect(await repo.confirmar(c, activa.id, u.estId)).toBe(true);
      // Idempotente
      expect(await repo.confirmar(c, activa.id, u.estId)).toBe(true);
      // No se puede confirmar alerta resuelta
      expect(await repo.confirmar(c, resuelta.id, u.estId)).toBe(false);

      const activasEst = await repo.listarActivas(c, u.estId);
      expect(activasEst.find((a) => a.id === activa.id)?.confirmada).toBe(true);

      // COMUNICADOR confirma también y no ve la confirmación del estudiante
      await setClaims(c, claimsFor(u.comId, 'COMUNICADOR', 5, 'COM'));
      const filasCom = await c.query('SELECT usuario_id FROM alerta_confirmaciones');
      expect(filasCom.rows).toHaveLength(0);
      expect(await repo.confirmar(c, activa.id, u.comId)).toBe(true);

      // ADMIN ve el conteo agregado de ambas confirmaciones
      await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));
      const historial = await repo.listarHistorial(c, { limit: 10, offset: 0 });
      const itemActiva = historial.items.find((a) => a.id === activa.id);
      expect(itemActiva?.confirmacionesCount).toBe(2);
    });
  });

  it('notificaciones acepta tipo ALERTA_URGENTE', async () => {
    await withTx(async (c) => {
      const u = await seedUsuarios(c);
      const r = await c.query(
        `INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id)
         VALUES ($1, 'ALERTA_URGENTE', 'Sin luz', 'Clases suspendidas hoy.', gen_random_uuid())`,
        [u.estId],
      );
      expect(r.rowCount).toBe(1);
    });
  });
});
