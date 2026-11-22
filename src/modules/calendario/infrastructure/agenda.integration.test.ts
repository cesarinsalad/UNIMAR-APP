import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import type { DbTx } from '../../../shared/kernel/db';
import { PostgresEventoRepository } from './postgresEventoRepository';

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
 * Integración de la consulta SQL del listado de agenda:
 *  - `incluirOficiales='agregados'`: PERSONAL + OFICIALES de mi decanato
 *    (audiencia automática) + OFICIALES globales con fila en
 *    `evento_participantes` + INSTITUCIONAL/FERIADO.
 *  - Decoración `participo` del listado y de `buscarPorId` vía use case
 *    (aquí directo al repo).
 * Corre corriendo el repo real con RLS activa bajo claims simulados
 * (mismo patrón transaccional del test RLS: ROLLBACK al final).
 */
const RUN_DB_TESTS = process.env.RUN_DB_TESTS === '1';
const DATABASE_URL =
  process.env.DATABASE_URL ?? 'postgresql://app_bff:app_bff_dev_password@localhost:54322/postgres';

describe.skipIf(!RUN_DB_TESTS)('Repo Calendario: listar agenda', () => {
  let pool: Pool;
  const repo = new PostgresEventoRepository();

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

  function claimsFor(userId: string, role: string, decanatoId: number | null): string {
    return JSON.stringify({ sub: userId, role, decanato_id: decanatoId, nombre: 'T' });
  }

  async function setClaims(c: PoolClient, json: string): Promise<void> {
    await c.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
  }

  async function seedUsuarios(c: PoolClient): Promise<{ est5: string; com5: string; admin: string }> {
    const ts = Date.now();
    const est5 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST5', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
      [cedulaDePrueba(`AG-${ts}-E5`), `ag-est5-${ts}@unimar.edu.ve`],
    );
    const com5 = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'COM5', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
      [cedulaDePrueba(`AG-${ts}-C5`), `ag-com5-${ts}@unimar.edu.ve`],
    );
    const admin = await c.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Admin', $2, (SELECT id FROM roles WHERE nombre='ADMIN')) RETURNING id",
      [cedulaDePrueba(`AG-${ts}-A`), `ag-admin-${ts}@unimar.edu.ve`],
    );
    return { est5: est5.rows[0]!.id, com5: com5.rows[0]!.id, admin: admin.rows[0]!.id };
  }

  it("'agregados' devuelve personal+institucional sin participar; tras participar incluye el oficial con participo=true", async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const desdeHora = new Date(Date.now() - 60_000);
      const hastaHora = new Date(Date.now() + 5 * 60 * 60 * 1000);

      // PERSONAL propio
      await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5));
      const personal = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Mi clase', 'PERSONAL', $1, now() + interval '1 hour') RETURNING id",
        [u.est5],
      );
      // OFICIAL global (comunicador)
      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5));
      const oficial = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Foro abierto', 'OFICIAL', $1, now() + interval '2 hour') RETURNING id",
        [u.com5],
      );
      // INSTITUCIONAL (admin)
      await setClaims(c, claimsFor(u.admin, 'ADMIN', null));
      const institucional = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Inscripciones', 'INSTITUCIONAL', $1, now() + interval '3 hour') RETURNING id",
        [u.admin],
      );
      const personalId = personal.rows[0]!.id;
      const oficialId = oficial.rows[0]!.id;
      const institucionalId = institucional.rows[0]!.id;

      const filtroBase = {
        desde: desdeHora,
        hasta: hastaHora,
        limit: 50,
        offset: 0,
        usuarioId: u.est5,
        decanatoId: 5,
      };

      // ── Antes de participar: 'agregados' solo trae personal + institucional.
      await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5));
      const antes = await repo.listar(tx, { ...filtroBase, incluirOficiales: 'agregados' });
      const idsAgendaAntes = antes.map((e) => e.id);
      expect(idsAgendaAntes).toContain(personalId);
      expect(idsAgendaAntes).toContain(institucionalId);
      expect(idsAgendaAntes).not.toContain(oficialId);

      // 'todos' sí trae el oficial (aún sin participar), con participo=false.
      const todos = await repo.listar(tx, { ...filtroBase, incluirOficiales: 'todos' });
      const enTodos = todos.find((e) => e.id === oficialId);
      expect(enTodos).toBeDefined();
      expect(enTodos?.participo).toBe(false);

      // ── Participar: 'agregados' ahora incluye el oficial y lo marca.
      await repo.participar(tx, oficialId, u.est5);
      // Idempotente: re-agregar no revienta.
      await repo.participar(tx, oficialId, u.est5);

      const agenda = await repo.listar(tx, { ...filtroBase, incluirOficiales: 'agregados' });
      const enAgenda = agenda.find((e) => e.id === oficialId);
      expect(enAgenda?.participo).toBe(true);
      expect(agenda.find((e) => e.id === personalId)?.participo).toBe(false);

      // abandonar: desaparece de 'agregados' de nuevo.
      await repo.abandonar(tx, oficialId, u.est5);
      const despues = await repo.listar(tx, { ...filtroBase, incluirOficiales: 'agregados' });
      expect(despues.map((e) => e.id)).not.toContain(oficialId);
    });
  });

  it("'agregados' incluye automáticamente los OFICIALES del decanato del usuario", async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const ts = Date.now();
      const est3 = await c.query<{ id: string }>(
        "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'EST3', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 3) RETURNING id",
        [cedulaDePrueba(`AG-${ts}-E3`), `ag-est3-${ts}@unimar.edu.ve`],
      );
      const est3Id = est3.rows[0]!.id;
      const desdeHora = new Date(Date.now() - 60_000);
      const hastaHora = new Date(Date.now() + 5 * 60 * 60 * 1000);

      // COM5 crea un OFICIAL con audiencia [5] y un OFICIAL global.
      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5));
      const decanato = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Solo Ingeniería', 'OFICIAL', $1, now() + interval '1 hour') RETURNING id",
        [u.com5],
      );
      const decanatoId = decanato.rows[0]!.id;
      await c.query('INSERT INTO evento_audiencias (evento_id, decanato_id) VALUES ($1, 5)', [
        decanatoId,
      ]);
      const global = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Todo el campus', 'OFICIAL', $1, now() + interval '2 hour') RETURNING id",
        [u.com5],
      );
      const globalId = global.rows[0]!.id;

      const filtroBase = {
        desde: desdeHora,
        hasta: hastaHora,
        limit: 50,
        offset: 0,
        usuarioId: u.est5,
        decanatoId: 5,
      };

      // EST5: el evento de su decanato entra sin participar; el global no.
      await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5));
      const agendaEst5 = await repo.listar(tx, {
        ...filtroBase,
        incluirOficiales: 'agregados',
      });
      const enAgenda = agendaEst5.find((e) => e.id === decanatoId);
      expect(enAgenda).toBeDefined();
      expect(enAgenda?.participo).toBe(false);
      expect(agendaEst5.map((e) => e.id)).not.toContain(globalId);

      // El count usa la misma regla que el listado.
      const totalEst5 = await repo.contar(tx, {
        ...filtroBase,
        incluirOficiales: 'agregados',
      });
      expect(totalEst5).toBe(agendaEst5.length);

      // EST3 no lo ve: RLS ya lo oculta y el filtro tampoco lo incluye.
      await setClaims(c, claimsFor(est3Id, 'ESTUDIANTE', 3));
      const agendaEst3 = await repo.listar(tx, {
        ...filtroBase,
        usuarioId: est3Id,
        decanatoId: 3,
        incluirOficiales: 'agregados',
      });
      expect(agendaEst3.map((e) => e.id)).not.toContain(decanatoId);
    });
  });

  it('organizadorNombre deriva del creador (decanato del comunicador o UNIMAR para ADMIN)', async () => {
    await withTx(async (c) => {
      const tx = c as unknown as DbTx;
      const u = await seedUsuarios(c);
      const desdeHora = new Date(Date.now() - 60_000);
      const hastaHora = new Date(Date.now() + 5 * 60 * 60 * 1000);

      // COMUNICADOR del decanato 5 crea un evento OFICIAL.
      await setClaims(c, claimsFor(u.com5, 'COMUNICADOR', 5));
      const evtCom = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Taller de Ingeniería', 'OFICIAL', $1, now() + interval '1 hour') RETURNING id",
        [u.com5],
      );
      const evtComId = evtCom.rows[0]!.id;
      await c.query('INSERT INTO evento_audiencias (evento_id, decanato_id) VALUES ($1, 5)', [
        evtComId,
      ]);

      // ADMIN crea un evento OFICIAL dirigido al decanato 5 y otro sin audiencia (global).
      await setClaims(c, claimsFor(u.admin, 'ADMIN', null));
      const evtAdminDecanato = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Charla Rectoral para Ing', 'OFICIAL', $1, now() + interval '2 hour') RETURNING id",
        [u.admin],
      );
      const evtAdminDecanatoId = evtAdminDecanato.rows[0]!.id;
      await c.query('INSERT INTO evento_audiencias (evento_id, decanato_id) VALUES ($1, 5)', [
        evtAdminDecanatoId,
      ]);

      const evtAdminGlobal = await c.query<{ id: string }>(
        "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Acto Campus', 'OFICIAL', $1, now() + interval '3 hour') RETURNING id",
        [u.admin],
      );
      const evtAdminGlobalId = evtAdminGlobal.rows[0]!.id;

      // Estudiante del decanato 5 consulta detalle y listado.
      await setClaims(c, claimsFor(u.est5, 'ESTUDIANTE', 5));
      const detalleCom = await repo.buscarPorId(tx, evtComId);
      expect(detalleCom?.organizadorNombre).toBe('Decanato de Ingeniería y Afines');

      const listado = await repo.listar(tx, {
        desde: desdeHora,
        hasta: hastaHora,
        limit: 50,
        offset: 0,
        usuarioId: u.est5,
        decanatoId: 5,
        incluirOficiales: 'todos',
      });
      expect(listado.find((e) => e.id === evtComId)?.organizadorNombre).toBe(
        'Decanato de Ingeniería y Afines',
      );

      const detalleAdminDec = await repo.buscarPorId(tx, evtAdminDecanatoId);
      expect(detalleAdminDec?.decanatoIds).toEqual([5]);
      expect(detalleAdminDec?.organizadorNombre).toBe('UNIMAR');

      const detalleAdminGlobal = await repo.buscarPorId(tx, evtAdminGlobalId);
      expect(detalleAdminGlobal?.decanatoIds).toEqual([]);
      expect(detalleAdminGlobal?.organizadorNombre).toBe('UNIMAR');
    });
  });

  it('recordatorios: OFICIAL con decanato incluye a toda la audiencia', async () => {
    const ts = Date.now();

    // Setup comprometido: los destinatarios se resuelven en una conexión
    // limpia (sin claims), como hace el job real con `uow.run`.
    const datos = await (async () => {
      const setup = await pool.connect();
      try {
        await setup.query('BEGIN');
        const est5 = await setup.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'REC5', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
          [cedulaDePrueba(`REC-${ts}-E5`), `rec-est5-${ts}@unimar.edu.ve`],
        );
        const est3 = await setup.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'REC3', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 3) RETURNING id",
          [cedulaDePrueba(`REC-${ts}-E3`), `rec-est3-${ts}@unimar.edu.ve`],
        );
        const com5 = await setup.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'RECC5', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5) RETURNING id",
          [cedulaDePrueba(`REC-${ts}-C5`), `rec-com5-${ts}@unimar.edu.ve`],
        );
        const est5Id = est5.rows[0]!.id;
        const est3Id = est3.rows[0]!.id;
        const com5Id = com5.rows[0]!.id;

        await setup.query('SELECT set_config($1, $2, true)', [
          'request.jwt.claims',
          claimsFor(com5Id, 'COMUNICADOR', 5),
        ]);
        const evento = await setup.query<{ id: string }>(
          "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Recordatorio decanato', 'OFICIAL', $1, now() + interval '1 day') RETURNING id",
          [com5Id],
        );
        const eventoId = evento.rows[0]!.id;
        await setup.query('INSERT INTO evento_audiencias (evento_id, decanato_id) VALUES ($1, 5)', [
          eventoId,
        ]);
        const global = await setup.query<{ id: string }>(
          "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Recordatorio global', 'OFICIAL', $1, now() + interval '2 day') RETURNING id",
          [com5Id],
        );
        const globalId = global.rows[0]!.id;

        // El OFICIAL global es opt-in: EST5 lo agrega explícitamente.
        await setup.query('SELECT set_config($1, $2, true)', [
          'request.jwt.claims',
          claimsFor(est5Id, 'ESTUDIANTE', 5),
        ]);
        await setup.query(
          'INSERT INTO evento_participantes (evento_id, usuario_id) VALUES ($1, $2)',
          [globalId, est5Id],
        );
        await setup.query('COMMIT');
        return { eventoId, globalId, est5Id, est3Id, com5Id };
      } catch (err) {
        await setup.query('ROLLBACK');
        throw err;
      } finally {
        setup.release();
      }
    })();

    try {
      // Pool propio: garantiza una sesión limpia (claim NULL) para el modo
      // sistema. Las conexiones del pool principal ya vieron `SET LOCAL` y
      // PostgreSQL deja el GUC como string vacío tras el COMMIT.
      const sysPool = new Pool({ connectionString: DATABASE_URL });
      try {
        const sys = await sysPool.connect();
        try {
          const tx = sys as unknown as DbTx;
          // Simula una conexión reutilizada del pool tras un `SET LOCAL`:
          // el GUC queda como string vacío, no NULL. Las políticas de sistema
          // deben seguir aplicando (NULLIF).
          await sys.query("SELECT set_config('request.jwt.claims', '', false)");

          const evento = await repo.buscarPorId(tx, datos.eventoId);
          expect(evento).not.toBeNull();
          expect(evento?.decanatoIds).toEqual([5]);

          const destinatarios = await repo.destinatariosDeEvento(tx, evento!);
          expect(destinatarios).toContain(datos.est5Id);
          expect(destinatarios).not.toContain(datos.est3Id);

          // El OFICIAL global solo llega a los participantes explícitos.
          const global = await repo.buscarPorId(tx, datos.globalId);
          expect(global).not.toBeNull();
          const destinatariosGlobal = await repo.destinatariosDeEvento(tx, global!);
          expect(destinatariosGlobal).toContain(datos.est5Id);
          expect(destinatariosGlobal).not.toContain(datos.est3Id);
        } finally {
          sys.release();
        }
      } finally {
        await sysPool.end();
      }
    } finally {
      const cleanup = await pool.connect();
      try {
        await cleanup.query('DELETE FROM eventos WHERE id = ANY($1::uuid[])', [
          [datos.eventoId, datos.globalId],
        ]);
        await cleanup.query('DELETE FROM usuarios WHERE id = ANY($1::uuid[])', [
          [datos.est5Id, datos.est3Id, datos.com5Id],
        ]);
      } finally {
        cleanup.release();
      }
    }
  });

  it('recordatorios estándar: detecta DIA_ANTES/PROXIMO (con hora y todo el día) y resetea al reprogramar', async () => {
    const ts = Date.now();
    const datos = await (async () => {
      const setup = await pool.connect();
      try {
        await setup.query('BEGIN');
        const u = await setup.query<{ id: string }>(
          "INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id) VALUES ($1, 'RECSTD', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE'), 5) RETURNING id",
          [cedulaDePrueba(`RECSTD-${ts}`), `recstd-${ts}@unimar.edu.ve`],
        );
        const userId = u.rows[0]!.id;

        await setup.query('SELECT set_config($1, $2, true)', [
          'request.jwt.claims',
          claimsFor(userId, 'ESTUDIANTE', 5),
        ]);

        const evDiaAntes = await setup.query<{ id: string }>(
          "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Estándar 24h', 'PERSONAL', $1, now() + interval '24 hours' - interval '30 seconds') RETURNING id",
          [userId],
        );
        const evProximo = await setup.query<{ id: string }>(
          "INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at) VALUES ('Estándar 2h', 'PERSONAL', $1, now() + interval '2 hours' - interval '30 seconds') RETURNING id",
          [userId],
        );

        // Evento de todo el día cuyo hito DIA_ANTES (día anterior 09:00 VET) sea la marca 09:00 VET más reciente <= now().
        const evTodoDia = await setup.query<{ id: string; edad_segundos: number }>(
          `WITH marca_ref AS (
             SELECT
               CASE
                 WHEN (now() AT TIME ZONE 'America/Caracas')::time >= TIME '09:00:00' THEN
                   ((now() AT TIME ZONE 'America/Caracas')::date + TIME '09:00:00') AT TIME ZONE 'America/Caracas'
                 ELSE
                   (((now() AT TIME ZONE 'America/Caracas')::date - 1) + TIME '09:00:00') AT TIME ZONE 'America/Caracas'
               END AS marca
           ),
           ins AS (
             INSERT INTO eventos (titulo, tipo, usuario_id, inicio_at, dia_completo)
             SELECT
               'Todo el día estándar',
               'PERSONAL',
               $1,
               (((marca AT TIME ZONE 'America/Caracas')::date + 1) + TIME '00:00:00') AT TIME ZONE 'America/Caracas',
               true
             FROM marca_ref
             RETURNING id
           )
           SELECT ins.id, EXTRACT(EPOCH FROM (now() - marca_ref.marca))::double precision AS edad_segundos
           FROM ins, marca_ref`,
          [userId],
        );

        await setup.query('COMMIT');
        return {
          userId,
          evDiaAntesId: evDiaAntes.rows[0]!.id,
          evProximoId: evProximo.rows[0]!.id,
          evTodoDiaId: evTodoDia.rows[0]!.id,
          edadTodoDiaSegundos: evTodoDia.rows[0]!.edad_segundos,
        };
      } catch (err) {
        await setup.query('ROLLBACK');
        throw err;
      } finally {
        setup.release();
      }
    })();

    try {
      const sysPool = new Pool({ connectionString: DATABASE_URL });
      try {
        const sys = await sysPool.connect();
        try {
          const tx = sys as unknown as DbTx;

          const pendientes = await repo.eventosConRecordatorioPendiente(tx, 120);
          expect(
            pendientes.some(
              (p) => p.evento.id === datos.evDiaAntesId && p.hito === 'DIA_ANTES',
            ),
          ).toBe(true);
          expect(
            pendientes.some(
              (p) => p.evento.id === datos.evProximoId && p.hito === 'PROXIMO',
            ),
          ).toBe(true);

          const ventanaTodoDia = Math.ceil(datos.edadTodoDiaSegundos) + 30;
          const pendientesTodoDia = await repo.eventosConRecordatorioPendiente(
            tx,
            ventanaTodoDia,
          );
          expect(
            pendientesTodoDia.some(
              (p) => p.evento.id === datos.evTodoDiaId && p.hito === 'DIA_ANTES',
            ),
          ).toBe(true);
          expect(
            pendientesTodoDia.some(
              (p) => p.evento.id === datos.evTodoDiaId && p.hito === 'PROXIMO',
            ),
          ).toBe(false);

          // Idempotencia independiente por hito
          await repo.marcarRecordatoriosEnviados(tx, datos.evDiaAntesId, 'DIA_ANTES', [
            datos.userId,
          ]);
          expect(
            await repo.filtrarYaEnviados(tx, datos.evDiaAntesId, 'DIA_ANTES', [datos.userId]),
          ).toEqual([]);
          expect(
            await repo.filtrarYaEnviados(tx, datos.evDiaAntesId, 'PROXIMO', [datos.userId]),
          ).toEqual([datos.userId]);
        } finally {
          sys.release();
        }
      } finally {
        await sysPool.end();
      }

      // Reprogramar bajo claims del dueño debe reiniciar los recordatorios vía trigger SECURITY DEFINER
      const userClient = await pool.connect();
      try {
        await userClient.query('BEGIN');
        await setClaims(userClient, claimsFor(datos.userId, 'ESTUDIANTE', 5));
        await userClient.query(
          "UPDATE eventos SET inicio_at = inicio_at + interval '1 hour' WHERE id = $1",
          [datos.evDiaAntesId],
        );
        await userClient.query('COMMIT');
      } catch (err) {
        await userClient.query('ROLLBACK');
        throw err;
      } finally {
        userClient.release();
      }

      const verifyPool = new Pool({ connectionString: DATABASE_URL });
      try {
        const sys = await verifyPool.connect();
        try {
          const tx = sys as unknown as DbTx;
          expect(
            await repo.filtrarYaEnviados(tx, datos.evDiaAntesId, 'DIA_ANTES', [datos.userId]),
          ).toEqual([datos.userId]);
        } finally {
          sys.release();
        }
      } finally {
        await verifyPool.end();
      }
    } finally {
      const cleanup = await pool.connect();
      try {
        await cleanup.query('DELETE FROM eventos WHERE id = ANY($1::uuid[])', [
          [datos.evDiaAntesId, datos.evProximoId, datos.evTodoDiaId],
        ]);
        await cleanup.query('DELETE FROM usuarios WHERE id = $1', [datos.userId]);
      } finally {
        cleanup.release();
      }
    }
  });
});
