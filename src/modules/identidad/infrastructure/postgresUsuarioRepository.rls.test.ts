import 'dotenv/config';
import { describe, expect, it, beforeAll, afterAll } from 'vitest';
import { Pool, type PoolClient } from 'pg';
import { PostgresUsuarioRepository } from './postgresUsuarioRepository';
import { NotFoundError, UnauthorizedError } from '../../../shared/errors';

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

/**
 * Tests de integración del `PostgresUsuarioRepository` (Paso 5).
 *
 * Cubre los dos métodos del shared kernel que añadió el Paso 5:
 *  - `obtenerCedula(tx, usuarioId)` (UUID → cédula).
 *  - `obtenerUsuarioIdPorCedula(tx, cedula)` (cédula → UUID).
 *
 * Ambos se usan en Académico sin pasar por `tx.query` directo, preservando
 * la metodología DSBC. Este test es la evidencia de que las direcciones del
 * mapeo funcionan contra el esquema real.
 */
describe.skipIf(!RUN_DB_TESTS)('PostgresUsuarioRepository (ABAC)', () => {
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

  async function seedUsuario(client: PoolClient, cedula: string): Promise<string> {
    const ts = Date.now();
    const result = await client.query<{ id: string }>(
      "INSERT INTO usuarios (cedula, nombre, email, rol_id) VALUES ($1, 'Test', $2, (SELECT id FROM roles WHERE nombre='ESTUDIANTE')) RETURNING id",
      [cedula, `t-${ts}@unimar.edu.ve`],
    );
    return result.rows[0]!.id;
  }

  it('obtenerCedula: UUID → cédula', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const id = await seedUsuario(c, 'V-1234567');
      const cedula = await repo.obtenerCedula(c, id);
      expect(cedula).toBe('V-1234567');
    });
  });

  it('obtenerCedula: sesión huérfana (sub inexistente) lanza UnauthorizedError', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      await expect(repo.obtenerCedula(c, '00000000-0000-0000-0000-000000000000')).rejects.toThrow(
        UnauthorizedError,
      );
    });
  });

  it('obtenerUsuarioIdPorCedula: cédula → UUID', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const id = await seedUsuario(c, 'V-7654321');
      const usuarioId = await repo.obtenerUsuarioIdPorCedula(c, 'V-7654321');
      expect(usuarioId).toBe(id);
    });
  });

  it('obtenerUsuarioIdPorCedula: cédula inexistente lanza NotFoundError', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      await expect(repo.obtenerUsuarioIdPorCedula(c, 'NO-EXISTE')).rejects.toThrow(
        NotFoundError,
      );
    });
  });

  it('roundtrip: obtenerCedula(obtenerUsuarioIdPorCedula(x)) === x', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const cedulaOriginal = 'V-9999999';
      await seedUsuario(c, cedulaOriginal);
      const uuid = await repo.obtenerUsuarioIdPorCedula(c, cedulaOriginal);
      const cedulaDeVuelta = await repo.obtenerCedula(c, uuid);
      expect(cedulaDeVuelta).toBe(cedulaOriginal);
    });
  });

  it('obtenerPreferencias: devuelve false por defecto y UnauthorizedError si sub no existe', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const id = await seedUsuario(c, 'V-2222222');
      await expect(repo.obtenerPreferencias(c, id)).resolves.toEqual({
        recordatorioCuotas: false,
      });
      await expect(
        repo.obtenerPreferencias(c, '00000000-0000-0000-0000-000000000000'),
      ).rejects.toThrow(UnauthorizedError);
    });
  });

  it('actualizarRecordatorioCuotas: alterna el flag preservando otras claves en preferencias', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const id = await seedUsuario(c, 'V-3333333');
      await c.query(
        `UPDATE usuarios SET preferencias = '{"tema":"claro"}'::jsonb WHERE id = $1`,
        [id],
      );

      await expect(repo.actualizarRecordatorioCuotas(c, id, true)).resolves.toEqual({
        recordatorioCuotas: true,
      });
      await expect(repo.obtenerPreferencias(c, id)).resolves.toEqual({
        recordatorioCuotas: true,
      });

      const prefs = await c.query<{ preferencias: Record<string, unknown> }>(
        'SELECT preferencias FROM usuarios WHERE id = $1',
        [id],
      );
      expect(prefs.rows[0]!.preferencias).toEqual({
        tema: 'claro',
        recordatorio_cuotas: true,
      });

      await expect(repo.actualizarRecordatorioCuotas(c, id, false)).resolves.toEqual({
        recordatorioCuotas: false,
      });
    });
  });

  it('listarEstudiantesConRecordatorioCuotas: solo incluye ESTUDIANTE con flag true', async () => {
    const repo = new PostgresUsuarioRepository();
    await withTx(async (c) => {
      const ts = Date.now();
      const estOn = await seedUsuario(c, cedulaDePrueba(`V-${ts}-1`));
      const estOff = await seedUsuario(c, cedulaDePrueba(`V-${ts}-2`));
      const admin = await c.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, preferencias)
         VALUES ($1, 'Admin', $2, (SELECT id FROM roles WHERE nombre='ADMIN'), '{"recordatorio_cuotas":true}'::jsonb)
         RETURNING id`,
        [cedulaDePrueba(`V-${ts}-A`), `admin-pref-${ts}@unimar.edu.ve`],
      );
      const com = await c.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id, preferencias)
         VALUES ($1, 'Com', $2, (SELECT id FROM roles WHERE nombre='COMUNICADOR'), 5, '{"recordatorio_cuotas":true}'::jsonb)
         RETURNING id`,
        [cedulaDePrueba(`V-${ts}-C`), `com-pref-${ts}@unimar.edu.ve`],
      );

      await repo.actualizarRecordatorioCuotas(c, estOn, true);
      await repo.actualizarRecordatorioCuotas(c, estOff, false);

      const suscritos = await repo.listarEstudiantesConRecordatorioCuotas(c);
      expect(suscritos).toContain(estOn);
      expect(suscritos).not.toContain(estOff);
      expect(suscritos).not.toContain(admin.rows[0]!.id);
      expect(suscritos).not.toContain(com.rows[0]!.id);
    });
  });

  describe('administración de usuarios y protección RLS/trigger', () => {
    function claimsJson(
      sub: string,
      role: 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'COMUNICADOR' | 'ADMIN' | 'ADMIN_SISTEMA',
      decanatoId: number | null,
    ): string {
      return JSON.stringify({ sub, role, decanato_id: decanatoId, nombre: 'Test RLS' });
    }

    async function setClaims(client: PoolClient, json: string): Promise<void> {
      await client.query('SELECT set_config($1, $2, true)', ['request.jwt.claims', json]);
    }

    async function seedConRol(
      client: PoolClient,
      cedula: string,
      rol: 'ESTUDIANTE' | 'COMUNICADOR' | 'ADMIN' | 'ADMIN_SISTEMA',
      decanatoId: number | null,
    ): Promise<string> {
      const result = await client.query<{ id: string }>(
        `INSERT INTO usuarios (cedula, nombre, email, rol_id, decanato_id)
         VALUES ($1, $2, $3, (SELECT id FROM roles WHERE nombre = $4), $5)
         RETURNING id`,
        [cedula, `Nombre ${cedula}`, `${cedula.toLowerCase()}@unimar.edu.ve`, rol, decanatoId],
      );
      return result.rows[0]!.id;
    }

    it('ADMIN_SISTEMA puede crear, listar con filtros, contar por rol y editar otro usuario', async () => {
      const repo = new PostgresUsuarioRepository();
      await withTx(async (c) => {
        const ts = Date.now();
        const sysId = await seedConRol(c, cedulaDePrueba(`SYS-${ts}`), 'ADMIN_SISTEMA', null);
        await setClaims(c, claimsJson(sysId, 'ADMIN_SISTEMA', null));

        const creado = await repo.crearUsuario(c, {
          cedula: cedulaDePrueba(`PRE-${ts}`),
          nombre: 'Pre Aprovisionado',
          email: `pre-${ts}@unimar.edu.ve`,
          perfiles: [
            { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
            { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
          ],
        });
        expect(creado.rol).toBe('COMUNICADOR');
        expect(creado.decanatoId).toBe(5);
        expect(creado.perfiles).toHaveLength(2);

        const lista = await repo.listarUsuarios(c, {
          q: cedulaDePrueba(`PRE-${ts}`),
          rol: 'ESTUDIANTE',
          decanatoId: 6,
          limit: 10,
          offset: 0,
        });
        expect(lista.total).toBe(1);
        expect(lista.items[0]?.id).toBe(creado.id);

        const resumen = await repo.contarPorRol(c);
        expect(resumen.some((r) => r.rol === 'ADMIN_SISTEMA' && r.total >= 1)).toBe(true);

        const actualizado = await repo.actualizarUsuario(c, creado.id, {
          perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
          nombre: 'Promovido Dirección',
          email: 'test@unimar.edu.ve',
        });
        expect(actualizado.rol).toBe('ADMIN');
        expect(actualizado.decanatoId).toBeNull();
        expect(actualizado.perfiles).toHaveLength(1);
        expect(actualizado.nombre).toBe('Promovido Dirección');
      });
    });

    it('trigger bloquea combinar ADMIN_SISTEMA con otro rol (23514) y respeta autoedición de nombre', async () => {
      const repo = new PostgresUsuarioRepository();
      await withTx(async (c) => {
        const ts = Date.now();
        const sysId = await seedConRol(c, cedulaDePrueba(`SYS-MIX-${ts}`), 'ADMIN_SISTEMA', null);
        const otroId = await seedConRol(c, cedulaDePrueba(`OTR-MIX-${ts}`), 'ESTUDIANTE', 5);
        await setClaims(c, claimsJson(sysId, 'ADMIN_SISTEMA', null));

        await c.query('SAVEPOINT sp_sys_mix');
        await expect(
          c.query(
            `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, es_principal)
             VALUES ($1, (SELECT id FROM roles WHERE nombre = 'PROFESOR'), 5, false)`,
            [sysId],
          ),
        ).rejects.toThrow();
        await c.query('ROLLBACK TO SAVEPOINT sp_sys_mix');

        await c.query('SAVEPOINT sp_otr_mix');
        await expect(
          c.query(
            `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, es_principal)
             VALUES ($1, (SELECT id FROM roles WHERE nombre = 'ADMIN_SISTEMA'), NULL, false)`,
            [otroId],
          ),
        ).rejects.toThrow();
        await c.query('ROLLBACK TO SAVEPOINT sp_otr_mix');

        // Puede editar su propio nombre/email conservando intacto su perfil ADMIN_SISTEMA.
        const selfEdit = await repo.actualizarUsuario(c, sysId, {
          perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
          nombre: 'Sofía Renombrada',
          email: 'sofia.r@unimar.edu.ve',
        });
        expect(selfEdit.nombre).toBe('Sofía Renombrada');
        expect(selfEdit.rol).toBe('ADMIN_SISTEMA');
      });
    });

    it('ADMIN_SISTEMA no puede cambiar su propio rol en BD (trigger 42501)', async () => {
      const repo = new PostgresUsuarioRepository();
      await withTx(async (c) => {
        const ts = Date.now();
        const sysId = await seedConRol(c, cedulaDePrueba(`SELF-${ts}`), 'ADMIN_SISTEMA', null);
        await setClaims(c, claimsJson(sysId, 'ADMIN_SISTEMA', null));

        await expect(
          repo.actualizarUsuario(c, sysId, {
            perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
            nombre: 'Intento Autodegradación',
            email: 'test@unimar.edu.ve',
          }),
        ).rejects.toThrow();
      });
    });

    it.each(['ESTUDIANTE', 'COMUNICADOR', 'ADMIN'] as const)(
      '%s no puede insertar usuarios con claims activos (RLS)',
      async (rol) => {
        const repo = new PostgresUsuarioRepository();
        await withTx(async (c) => {
          const ts = Date.now();
          const decanato = rol === 'ADMIN' ? null : 5;
          const actorId = await seedConRol(c, cedulaDePrueba(`ACT-${rol}-${ts}`), rol, decanato);
          await setClaims(c, claimsJson(actorId, rol, decanato));

          await expect(
            repo.crearUsuario(c, {
              cedula: cedulaDePrueba(`NO-${ts}`),
              nombre: 'Bloqueado',
              email: 'test@unimar.edu.ve',
              perfiles: [{ rol: 'PERSONAL', decanatoId: null, esPrincipal: true }],
            }),
          ).rejects.toThrow();
        });
      },
    );

    it.each(['ESTUDIANTE', 'COMUNICADOR', 'ADMIN'] as const)(
      '%s no puede modificar rol o identidad propia (trigger 42501)',
      async (rol) => {
        const repo = new PostgresUsuarioRepository();
        await withTx(async (c) => {
          const ts = Date.now();
          const decanato = rol === 'ADMIN' ? null : 5;
          const actorId = await seedConRol(c, cedulaDePrueba(`MOD-${rol}-${ts}`), rol, decanato);
          await setClaims(c, claimsJson(actorId, rol, decanato));

          await expect(
            repo.actualizarUsuario(c, actorId, {
              perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
              nombre: 'Escalada',
              email: 'test@unimar.edu.ve',
            }),
          ).rejects.toThrow();
        });
      },
    );

    it('upsertDesdePerfil conserva roles no-ESTUDIANTE y sincroniza solo el perfil ESTUDIANTE en mixtos', async () => {
      const repo = new PostgresUsuarioRepository();
      await withTx(async (c) => {
        const ts = Date.now();
        const cedula = cedulaDePrueba(`UPS-${ts}`);
        const comId = await seedConRol(c, cedula, 'COMUNICADOR', 5);

        const soloCom = await repo.upsertDesdePerfil(c, {
          cedula,
          nombre: 'Comunicador Actualizado',
          decanatoId: null,
          email: `nuevo-${ts}@unimar.edu.ve`,
        });

        expect(soloCom.rolNombre).toBe('COMUNICADOR');
        expect(soloCom.decanatoId).toBe(5);
        expect(soloCom.nombre).toBe('Comunicador Actualizado');
        expect(soloCom.perfiles).toHaveLength(1);

        // Si además tiene perfil ESTUDIANTE en Postgrado, actualiza solo ese perfil.
        await c.query(
          `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, trimestre, es_principal)
           VALUES ($1, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), 6, 1, false)`,
          [comId],
        );

        const mixto = await repo.upsertDesdePerfil(c, {
          cedula,
          nombre: 'Mixto Actualizado',
          decanatoId: 6,
          trimestre: 2,
          esEgresado: false,
          email: `mix-${ts}@unimar.edu.ve`,
        });

        expect(mixto.rolNombre).toBe('COMUNICADOR');
        expect(mixto.decanatoId).toBe(5);
        const perfilEst = mixto.perfiles.find((p) => p.rol === 'ESTUDIANTE');
        const perfilCom = mixto.perfiles.find((p) => p.rol === 'COMUNICADOR');
        expect(perfilEst?.decanatoId).toBe(6);
        expect(perfilEst?.trimestre).toBe(2);
        expect(perfilCom?.decanatoId).toBe(5);
      });
    });

    it('listarEstudiantesConRecordatorioCuotas incluye usuarios mixtos cuyo principal no es ESTUDIANTE', async () => {
      const repo = new PostgresUsuarioRepository();
      await withTx(async (c) => {
        const ts = Date.now();
        const mixId = await seedConRol(c, cedulaDePrueba(`CUO-MIX-${ts}`), 'COMUNICADOR', 5);
        await c.query(
          `INSERT INTO usuario_perfiles (usuario_id, rol_id, decanato_id, trimestre, es_principal)
           VALUES ($1, (SELECT id FROM roles WHERE nombre = 'ESTUDIANTE'), 6, 2, false)`,
          [mixId],
        );
        await repo.actualizarRecordatorioCuotas(c, mixId, true);

        const suscritos = await repo.listarEstudiantesConRecordatorioCuotas(c);
        expect(suscritos).toContain(mixId);
      });
    });

    it('ESTUDIANTE no puede modificar carrera_id, trimestre o es_egresado vía UPDATE (trigger 42501)', async () => {
      await withTx(async (c) => {
        const ts = Date.now();
        const estId = await seedConRol(c, cedulaDePrueba(`SEG-EST-${ts}`), 'ESTUDIANTE', 5);
        await setClaims(c, claimsJson(estId, 'ESTUDIANTE', 5));

        await expect(
          c.query(
            'UPDATE usuarios SET carrera_id = 10, trimestre = 12 WHERE id = $1',
            [estId],
          ),
        ).rejects.toThrow();

        await expect(
          c.query(
            'UPDATE usuarios SET es_egresado = true, trimestre = NULL WHERE id = $1',
            [estId],
          ),
        ).rejects.toThrow();
      });
    });
  });
});
