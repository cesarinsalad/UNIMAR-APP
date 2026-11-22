import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';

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
  role: 'ADMIN' | 'COMUNICADOR' | 'ESTUDIANTE',
  decanatoId: number | null,
  nombre: string,
) {
  return JSON.stringify({ sub: userId, role, decanato_id: decanatoId, nombre });
}

async function setClaims(client: PoolClient, json: string): Promise<void> {
  await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
}

interface TestUsuarios {
  adminId: string;
  com5: string;
  est5: string;
  est3: string;
}

/**
 * Integración de RLS para el componente Notificaciones.
 *
 * Evidencia ejecutable del modelo ABAC del Paso 3 + reasignación de dispositivo:
 * - notificaciones: INSERT libre para app_bff (escenario fan-out), pero
 *   SELECT/UPDATE/DELETE solo sobre filas propias (fail-closed).
 * - dispositivos: las políticas RLS siguen siendo estrictas por dueño (sin
 *   relajaciones); la reasignación de un `push_token` se hace exclusivamente
 *   vía la función SECURITY DEFINER `public.reasignar_dispositivo`, que
 *   requiere claims activos y verifica que el `usuario_id` coincida con
 *   `claims.sub`. El SELECT en modo sistema (sin claims) sigue aplicando
 *   solo para resolver tokens del fan-out (`dispositivos_select_sistema`).
 *
 * Se saltan salvo que se pase RUN_DB_TESTS=1. Patrón: transacción manual con
 * ROLLBACK final para no dejar datos de prueba.
 */
describe.skipIf(!RUN_DB_TESTS)('RLS Notificaciones (ABAC)', () => {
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

  async function seedUsuarios(client: PoolClient): Promise<TestUsuarios> {
    const ts = Date.now();
    const admin = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin Test', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-A`), `admin-${ts}@unimar.edu.ve`],
    );
    const com5 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM 5', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-C5`), `com5-${ts}@unimar.edu.ve`],
    );
    const est5 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST 5', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-E5`), `est5-${ts}@unimar.edu.ve`],
    );
    const est3 = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST 3', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 3) RETURNING id",
      [cedulaDePrueba(`TEST-${ts}-E3`), `est3-${ts}@unimar.edu.ve`],
    );

    return {
      adminId: admin.rows[0]!.id,
      com5: com5.rows[0]!.id,
      est5: est5.rows[0]!.id,
      est3: est3.rows[0]!.id,
    };
  }

  // ──────────────────────────────────────────────────────────
  // notificaciones: INSERT (escenario fan-out)
  // ──────────────────────────────────────────────────────────
  describe('notificaciones INSERT', () => {
    it('sin claims: INSERT permitido (fan-out del sistema)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        // Sin RETURNING: la política INSERT es `WITH CHECK(true)` y el fan-out
        // no relee la fila (la releería bajo SELECT, que sí es por dueño).
        const result = await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL)",
          [u.est5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('con claims del publicador: puede crear fila para OTRO usuario', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5, 'COM5'));

        const result = await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL)",
          [u.est5],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('acepta tipo CUOTA_RECORDATORIO con referencia_id NULL', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        const result = await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'CUOTA_RECORDATORIO', 'Recordatorio de pago de cuota', 'c', NULL)",
          [u.est5],
        );
        expect(result.rowCount).toBe(1);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // notificaciones: SELECT
  // ──────────────────────────────────────────────────────────
  describe('notificaciones SELECT', () => {
    it('un usuario solo ve sus propias notificaciones', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL)",
          [u.est5],
        );
        await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL)",
          [u.est3],
        );

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const result = await c.query<{ usuario_id: string }>('SELECT usuario_id FROM notificaciones');
        expect(result.rows.every((r) => r.usuario_id === u.est5)).toBe(true);
        expect(result.rows).toHaveLength(1);
      });
    });

    it('sin claims: SELECT devuelve 0 filas (fail-closed)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await c.query(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL)",
          [u.est5],
        );

        const result = await c.query('SELECT count(*)::int AS n FROM notificaciones');
        expect(result.rows[0]!.n).toBe(0);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // notificaciones: UPDATE / DELETE
  // ──────────────────────────────────────────────────────────
  describe('notificaciones UPDATE/DELETE', () => {
    it('marca como leída su propia notificación', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const notif = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL) RETURNING id",
          [u.est5],
        );

        const result = await c.query(
          'UPDATE notificaciones SET leida = true WHERE id = $1',
          [notif.rows[0]!.id],
        );
        expect(result.rowCount).toBe(1);
      });
    });

    it('no puede actualizar una notificación ajena -> 0 filas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const notif = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL) RETURNING id",
          [u.est5],
        );
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));

        const result = await c.query(
          'UPDATE notificaciones SET leida = true WHERE id = $1',
          [notif.rows[0]!.id],
        );
        expect(result.rowCount).toBe(0);
      });
    });

    it('borra su propia notificación', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const notif = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL) RETURNING id",
          [u.est5],
        );

        const result = await c.query('DELETE FROM notificaciones WHERE id = $1', [
          notif.rows[0]!.id,
        ]);
        expect(result.rowCount).toBe(1);
      });
    });

    it('no puede borrar una notificación ajena -> 0 filas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const notif = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't', 'c', NULL) RETURNING id",
          [u.est5],
        );
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));

        const result = await c.query('DELETE FROM notificaciones WHERE id = $1', [
          notif.rows[0]!.id,
        ]);
        expect(result.rowCount).toBe(0);
      });
    });

    it('borrado en lote solo elimina filas propias y deja intactas las ajenas', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const own1 = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't1', 'c1', NULL) RETURNING id",
          [u.est5],
        );
        const own2 = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't2', 'c2', NULL) RETURNING id",
          [u.est5],
        );

        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));
        const foreign = await c.query<{ id: string }>(
          "INSERT INTO notificaciones (usuario_id, tipo, titulo, cuerpo, referencia_id) VALUES ($1, 'COMUNICADO_PUBLICADO', 't3', 'c3', NULL) RETURNING id",
          [u.est3],
        );

        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        const deleted = await c.query('DELETE FROM notificaciones WHERE id = ANY($1::uuid[])', [
          [own1.rows[0]!.id, own2.rows[0]!.id, foreign.rows[0]!.id],
        ]);
        expect(deleted.rowCount).toBe(2);

        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));
        const restante = await c.query<{ id: string }>(
          'SELECT id FROM notificaciones WHERE id = $1',
          [foreign.rows[0]!.id],
        );
        expect(restante.rows).toHaveLength(1);
      });
    });
  });

  // ──────────────────────────────────────────────────────────
  // dispositivos: SECURITY DEFINER (reasignar_dispositivo)
  //
  // Las políticas RLS siguen siendo fail-closed por dueño. La reasignación
  // se hace exclusivamente vía la función `public.reasignar_dispositivo`,
  // SECURITY DEFINER, que verifica:
  //   (a) que haya claims de usuario activos en la transacción, y
  //   (b) que el p_usuario_id coincida con claims.sub.
  // ──────────────────────────────────────────────────────────
  describe('dispositivos (reasignar_dispositivo)', () => {
    it('reasigna un token al nuevo usuario bajo identidad autenticada', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);

        // est5 registra primero el token
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        await c.query(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-ajeno]', 'android')",
          [u.est5],
        );

        // est3 lo reclama bajo su propia identidad
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));
        const result = await c.query<{ usuario_id: string; plataforma: string }>(
          `SELECT usuario_id, plataforma
             FROM public.reasignar_dispositivo($1, $2, $3)`,
          ['ExpoPushToken[tok-ajeno]', u.est3, 'android'],
        );
        expect(result.rows).toHaveLength(1);
        expect(result.rows[0]!.usuario_id).toBe(u.est3);

        // bajo claims de est3, el token reasignado es visible
        const visibles = await c.query<{ push_token: string }>(
          'SELECT push_token FROM dispositivos',
        );
        expect(visibles.rows.map((r) => r.push_token)).toContain('ExpoPushToken[tok-ajeno]');
      });
    });

    it('actualiza plataforma y ultimo_uso_at cuando el token ya pertenece al mismo usuario', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));

        await c.query(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-refresh]', 'android')",
          [u.est5],
        );
        const result = await c.query<{ plataforma: string; ultimo_uso_at: Date | null }>(
          `SELECT plataforma, ultimo_uso_at
             FROM public.reasignar_dispositivo($1, $2, $3)`,
          ['ExpoPushToken[tok-refresh]', u.est5, 'ios'],
        );
        expect(result.rows).toHaveLength(1);
        expect(result.rows[0]!.plataforma).toBe('ios');
        expect(result.rows[0]!.ultimo_uso_at).not.toBeNull();
      });
    });

    it('rechaza un p_usuario_id que no coincide con claims.sub', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));

        await expect(
          c.query(
            `SELECT * FROM public.reasignar_dispositivo($1, $2, $3)`,
            ['ExpoPushToken[tok-x]', u.est3, 'android'],
          ),
        ).rejects.toThrow(/usuario_id no coincide con la identidad autenticada/);
      });
    });

    it('rechaza la invocación sin claims activos (fail-closed del RPC)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        // Inserto el usuario bajo claims para poder referenciar su id
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));

        // RESET quita el GUC de la transacción (set_config con true es local,
        // RESET dentro de la misma conexión lo borra). Tras esto la
        // transacción no tiene claims activos.
        await c.query('RESET request.jwt.claims');

        await expect(
          c.query(
            `SELECT * FROM public.reasignar_dispositivo($1, $2, $3)`,
            ['ExpoPushToken[tok-no-claims]', u.est5, 'android'],
          ),
        ).rejects.toThrow(/requiere claims de usuario activos/);
      });
    });

    it('bajo claims, un usuario solo ve sus dispositivos (no el SELECT del sistema)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5, 'EST5'));
        await c.query(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-est5]', 'android')",
          [u.est5],
        );
        await setClaims(c, claimsFor(u.est3, 'ESTUDIANTE', 3, 'EST3'));
        await c.query(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-est3]', 'android')",
          [u.est3],
        );

        const result = await c.query<{ usuario_id: string }>(
          'SELECT usuario_id FROM dispositivos',
        );
        expect(result.rows.every((r) => r.usuario_id === u.est3)).toBe(true);
        expect(result.rows).toHaveLength(1);
      });
    });

    it('en modo sistema (sin claims), SELECT devuelve los dispositivos del fan-out', async () => {
      // En producción el fan-out resuelve tokens con `uow.run` (NUEVA conexión
      // sin claims, donde el GUC `request.jwt.claims` es NULL). No se puede
      // simular dentro de la misma transacción (RESET/set_config(NULL) dejan ''
      // y no NULL), así que se commitea un dispositivo y se relee desde una
      // conexión limpia.
      const ts = Date.now();
      const c = await pool.connect();
      let userId!: string;
      let devId!: string;
      try {
        await c.query('BEGIN');
        const u = await c.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'SYS', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
          [cedulaDePrueba(`TEST-${ts}-SYS`), `sys-${ts}@unimar.edu.ve`],
        );
        userId = u.rows[0]!.id;
        await c.query('SELECT set_config($1, $2, false)', [
          'request.jwt.claims',
          claimsFor(userId, 'ESTUDIANTE', 5, 'SYS'),
        ]);
        const d = await c.query<{ id: string }>(
          "INSERT INTO dispositivos (usuario_id, push_token, plataforma) VALUES ($1, 'ExpoPushToken[tok-sistema]', 'android') RETURNING id",
          [userId],
        );
        devId = d.rows[0]!.id;
        await c.query('COMMIT');
      } catch (e) {
        await c.query('ROLLBACK');
        c.release();
        throw e;
      }

      try {
        const sys = await pool.connect();
        const r = await sys.query<{ usuario_id: string }>(
          'SELECT usuario_id FROM dispositivos WHERE usuario_id = $1',
          [userId],
        );
        sys.release();
        expect(r.rows).toHaveLength(1);
      } finally {
        await c.query('DELETE FROM dispositivos WHERE id = $1', [devId]);
        await c.query('DELETE FROM usuarios WHERE id = $1', [userId]);
        await c.query('RESET request.jwt.claims');
        c.release();
      }
    });
  });

  // ──────────────────────────────────────────────────────────
  // cuota_recordatorios_enviados: solo sistema
  // ──────────────────────────────────────────────────────────
  describe('cuota_recordatorios_enviados (solo sistema)', () => {
    it('bajo claims (incluyendo ADMIN): SELECT devuelve 0 filas (fail-closed)', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        const select = await c.query<{ n: number }>(
          'SELECT count(*)::int AS n FROM cuota_recordatorios_enviados',
        );
        expect(select.rows[0]!.n).toBe(0);
      });
    });

    it('bajo claims (incluyendo ADMIN): INSERT falla con 42501', async () => {
      await withTx(async (c) => {
        const u = await seedUsuarios(c);
        await setClaims(c, claimsFor(u.adminId, 'ADMIN', null, 'Admin'));

        await expect(
          c.query(
            "INSERT INTO cuota_recordatorios_enviados (usuario_id, periodo) VALUES ($1, '2026-11')",
            [u.est5],
          ),
        ).rejects.toMatchObject({ code: '42501' });
      });
    });

    it('en modo sistema: INSERT y SELECT funcionan', async () => {
      const ts = Date.now();
      const c = await pool.connect();
      let userId!: string;
      try {
        await c.query('BEGIN');
        const u = await c.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'CUOTA', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
          [cedulaDePrueba(`TEST-${ts}-CUOTA`), `cuota-${ts}@unimar.edu.ve`],
        );
        userId = u.rows[0]!.id;
        await c.query('COMMIT');
      } catch (e) {
        await c.query('ROLLBACK');
        c.release();
        throw e;
      }

      const sys = await pool.connect();
      try {
        await sys.query(
          "INSERT INTO cuota_recordatorios_enviados (usuario_id, periodo) VALUES ($1, '2026-11')",
          [userId],
        );
        const r = await sys.query<{ periodo: string }>(
          'SELECT periodo FROM cuota_recordatorios_enviados WHERE usuario_id = $1',
          [userId],
        );
        expect(r.rows).toEqual([{ periodo: '2026-11' }]);
      } finally {
        await sys.query('DELETE FROM cuota_recordatorios_enviados WHERE usuario_id = $1', [userId]);
        await sys.query('DELETE FROM usuarios WHERE id = $1', [userId]);
        sys.release();
        c.release();
      }
    });
  });
});
