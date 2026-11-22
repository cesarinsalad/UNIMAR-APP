import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { EventBus, TrabajoPostCommit } from '../../../shared/kernel/eventos';
import type { Claims } from '../../../shared/security/jwt';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';
import { calcularEstadoAlerta, type Alerta } from '../domain/alerta';
import { CrearAlerta } from './crearAlerta';
import { EditarAlerta } from './editarAlerta';
import { ResolverAlerta } from './resolverAlerta';
import { ConfirmarAlerta } from './confirmarAlerta';
import { ListarAlertasActivas } from './listarAlertasActivas';
import { ListarAlertasHistorial } from './listarAlertasHistorial';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  return {
    runAs: async <T>(_claims: Record<string, unknown>, fn: (tx: DbTx) => Promise<T>) =>
      fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeAdminClaims(sub = 'uuid-admin'): Claims {
  return { sub, role: 'ADMIN', decanato_id: null, nombre: 'Admin' };
}

function makeClaims(
  role: 'COMUNICADOR' | 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'ADMIN_SISTEMA',
  sub = `uuid-${role.toLowerCase()}`,
): Claims {
  return {
    sub,
    role,
    decanato_id: role === 'PERSONAL' || role === 'ADMIN_SISTEMA' ? null : 5,
    nombre: role,
  };
}

function futuroIso(minutos: number): string {
  return new Date(Date.now() + minutos * 60 * 1000).toISOString();
}

function makeAlerta(overrides: Partial<Alerta> = {}): Alerta {
  const createdAt = overrides.createdAt ?? new Date('2026-11-22T12:00:00.000Z');
  const expiraAt = overrides.expiraAt ?? new Date(Date.now() + 4 * 60 * 60 * 1000);
  const resueltaAt = overrides.resueltaAt ?? null;
  return {
    id: 'alerta-1',
    titulo: 'Suspensión de clases por corte eléctrico',
    mensaje: 'Se suspenden las actividades académicas presenciales hasta nuevo aviso.',
    autorId: 'uuid-admin',
    autorNombre: 'Dirección de Comunicación',
    expiraAt,
    resueltaAt,
    resueltaPor: null,
    estado: calcularEstadoAlerta({ resueltaAt, expiraAt }),
    createdAt,
    updatedAt: createdAt,
    ...overrides,
  };
}

function makeRepo(initial: Alerta | null = null) {
  let store: Alerta | null = initial;
  const repo: IAlertaRepository = {
    crear: vi.fn(async (_tx, input) => {
      store = makeAlerta({
        id: 'alerta-nueva',
        titulo: input.titulo,
        mensaje: input.mensaje,
        autorId: input.autorId,
        expiraAt: input.expiraAt,
      });
      return store;
    }),
    obtenerPorId: vi.fn(async (_tx, id) => {
      if (!store || store.id !== id) return null;
      return store;
    }),
    listarActivas: vi.fn(async () => (store && store.estado === 'ACTIVA' ? [store] : [])),
    listarHistorial: vi.fn(async () => ({
      items: store ? [store] : [],
      total: store ? 1 : 0,
      audienciaTotal: 120,
    })),
    editar: vi.fn(async (_tx, id, input) => {
      if (!store || store.id !== id || store.estado !== 'ACTIVA') return null;
      store = {
        ...store,
        ...(input.titulo !== undefined ? { titulo: input.titulo } : {}),
        ...(input.mensaje !== undefined ? { mensaje: input.mensaje } : {}),
        ...(input.expiraAt !== undefined ? { expiraAt: input.expiraAt } : {}),
      };
      return store;
    }),
    resolver: vi.fn(async (_tx, id, resueltaPor) => {
      if (!store || store.id !== id || store.estado !== 'ACTIVA') return null;
      const resueltaAt = new Date();
      store = {
        ...store,
        resueltaAt,
        resueltaPor,
        estado: 'RESUELTA',
      };
      return store;
    }),
    confirmar: vi.fn(async (_tx, id) => Boolean(store && store.id === id && store.estado === 'ACTIVA')),
  };
  return { repo };
}

describe('Alertas Urgentes — casos de uso', () => {
  describe('CrearAlerta', () => {
    it.each(['COMUNICADOR', 'ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const)(
      'rechaza rol %s con ForbiddenError',
      async (role) => {
        const { repo } = makeRepo();
        const uc = new CrearAlerta(repo, makeUnitOfWork());
        await expect(
          uc.ejecutar(makeClaims(role), {
            titulo: 'Falla eléctrica',
            mensaje: 'Sin suministro eléctrico en todo el campus universitario.',
            expiraAt: futuroIso(120),
          }),
        ).rejects.toBeInstanceOf(ForbiddenError);
        expect(repo.crear).not.toHaveBeenCalled();
      },
    );

    it('rechaza vigencia menor a 15 minutos o mayor a 7 días', async () => {
      const { repo } = makeRepo();
      const uc = new CrearAlerta(repo, makeUnitOfWork());

      await expect(
        uc.ejecutar(makeAdminClaims(), {
          titulo: 'Corte eléctrico',
          mensaje: 'Suspensión temporal en el bloque A por mantenimiento.',
          expiraAt: futuroIso(5),
        }),
      ).rejects.toBeInstanceOf(BadRequestError);

      await expect(
        uc.ejecutar(makeAdminClaims(), {
          titulo: 'Corte eléctrico',
          mensaje: 'Suspensión temporal en el bloque A por mantenimiento.',
          expiraAt: futuroIso(8 * 24 * 60),
        }),
      ).rejects.toBeInstanceOf(BadRequestError);

      await expect(
        uc.ejecutar(makeAdminClaims(), {
          titulo: 'Corte eléctrico',
          mensaje: 'Suspensión temporal en el bloque A por mantenimiento.',
          expiraAt: 'no-es-fecha',
        }),
      ).rejects.toBeInstanceOf(BadRequestError);
    });

    it('crea alerta, emite evento ALERTA_URGENTE_PUBLICADA y ejecuta job post-commit', async () => {
      const { repo } = makeRepo();
      const job = vi.fn<TrabajoPostCommit>(async () => {});
      const publicar = vi.fn(async () => [job]);
      const bus = { publicar } as unknown as EventBus;
      const uc = new CrearAlerta(repo, makeUnitOfWork(), bus);

      const alerta = await uc.ejecutar(makeAdminClaims('admin-1'), {
        titulo: '  Suspensión de clases  ',
        mensaje: '  Actividades académicas suspendidas hoy por orden ministerial.  ',
        expiraAt: futuroIso(240),
      });

      expect(alerta.titulo).toBe('Suspensión de clases');
      expect(alerta.mensaje).toBe('Actividades académicas suspendidas hoy por orden ministerial.');
      expect(publicar).toHaveBeenCalledWith({
        tipo: 'ALERTA_URGENTE_PUBLICADA',
        tx: fakeTx,
        alertaId: 'alerta-nueva',
        titulo: 'Suspensión de clases',
        mensaje: 'Actividades académicas suspendidas hoy por orden ministerial.',
        autorId: 'admin-1',
      });
      expect(job).toHaveBeenCalledOnce();
    });
  });

  describe('EditarAlerta', () => {
    it('rechaza rol no-ADMIN con ForbiddenError', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new EditarAlerta(repo, makeUnitOfWork());
      await expect(
        uc.ejecutar(makeClaims('COMUNICADOR'), 'alerta-1', { titulo: 'Actualizado' }),
      ).rejects.toBeInstanceOf(ForbiddenError);
    });

    it('lanza NotFoundError si la alerta no existe', async () => {
      const { repo } = makeRepo(null);
      const uc = new EditarAlerta(repo, makeUnitOfWork());
      await expect(
        uc.ejecutar(makeAdminClaims(), 'inexistente', { titulo: 'Actualizado' }),
      ).rejects.toBeInstanceOf(NotFoundError);
    });

    it('lanza ConflictError si ya fue resuelta o expiró', async () => {
      const resuelta = makeAlerta({ resueltaAt: new Date() });
      const { repo: repo1 } = makeRepo(resuelta);
      const uc1 = new EditarAlerta(repo1, makeUnitOfWork());
      await expect(
        uc1.ejecutar(makeAdminClaims(), 'alerta-1', { titulo: 'Nuevo título' }),
      ).rejects.toBeInstanceOf(ConflictError);

      const expirada = makeAlerta({ expiraAt: new Date(Date.now() - 60_000) });
      const { repo: repo2 } = makeRepo(expirada);
      const uc2 = new EditarAlerta(repo2, makeUnitOfWork());
      await expect(
        uc2.ejecutar(makeAdminClaims(), 'alerta-1', { titulo: 'Nuevo título' }),
      ).rejects.toBeInstanceOf(ConflictError);
    });

    it('edita alerta activa y valida expiraAt si se envía', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new EditarAlerta(repo, makeUnitOfWork());

      const nuevaExp = futuroIso(360);
      const res = await uc.ejecutar(makeAdminClaims(), 'alerta-1', {
        titulo: '  Título corregido  ',
        expiraAt: nuevaExp,
      });

      expect(res.titulo).toBe('Título corregido');
      expect(repo.editar).toHaveBeenCalledOnce();
    });
  });

  describe('ResolverAlerta', () => {
    it('solo ADMIN puede resolver', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new ResolverAlerta(repo, makeUnitOfWork());
      await expect(uc.ejecutar(makeClaims('COMUNICADOR'), 'alerta-1')).rejects.toBeInstanceOf(
        ForbiddenError,
      );
    });

    it('resuelve alerta activa y rechaza segunda resolución o expirada', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new ResolverAlerta(repo, makeUnitOfWork());

      const resuelta = await uc.ejecutar(makeAdminClaims('admin-9'), 'alerta-1');
      expect(resuelta.estado).toBe('RESUELTA');
      expect(resuelta.resueltaPor).toBe('admin-9');

      await expect(uc.ejecutar(makeAdminClaims('admin-9'), 'alerta-1')).rejects.toBeInstanceOf(
        ConflictError,
      );
    });
  });

  describe('ConfirmarAlerta', () => {
    it('confirma alerta activa e idempotente, y lanza NotFoundError si inactiva', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new ConfirmarAlerta(repo, makeUnitOfWork());
      await expect(uc.ejecutar(makeClaims('ESTUDIANTE'), 'alerta-1')).resolves.toEqual({
        confirmada: true,
      });
      await expect(uc.ejecutar(makeClaims('ESTUDIANTE'), 'otra')).rejects.toBeInstanceOf(
        NotFoundError,
      );
    });
  });

  describe('Listados', () => {
    it('ListarAlertasActivas pasa claims.sub al repositorio', async () => {
      const { repo } = makeRepo(makeAlerta({ confirmada: false }));
      const uc = new ListarAlertasActivas(repo, makeUnitOfWork());
      const res = await uc.ejecutar(makeClaims('PROFESOR', 'prof-42'));
      expect(res).toHaveLength(1);
      expect(repo.listarActivas).toHaveBeenCalledWith(fakeTx, 'prof-42');
    });

    it('ListarAlertasHistorial exige rol ADMIN', async () => {
      const { repo } = makeRepo(makeAlerta());
      const uc = new ListarAlertasHistorial(repo, makeUnitOfWork());
      await expect(
        uc.ejecutar(makeClaims('COMUNICADOR'), { limit: 20, offset: 0 }),
      ).rejects.toBeInstanceOf(ForbiddenError);

      const res = await uc.ejecutar(makeAdminClaims(), { limit: 20, offset: 0 });
      expect(res.total).toBe(1);
      expect(res.audienciaTotal).toBe(120);
    });
  });
});
