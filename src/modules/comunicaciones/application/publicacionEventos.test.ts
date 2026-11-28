// Tests de los hooks de eventos de Comunicaciones.
// Verifican que AprobarComunicado, PublicarComunicado y RechazarComunicado
// emiten el evento correcto DENTRO de la transacción y ejecutan los jobs de
// push (post-COMMIT) SOLO si la transacción se resolvió con éxito.

import { describe, expect, it } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IComunicadoRepository } from '../domain/ports';
import type { Comunicado } from '../domain/comunicado';
import { EventBus } from '../../../shared/kernel/eventos';
import type { EventoComunicadoPublicado, EventoComunicadoRechazado } from '../../../shared/kernel/eventos';
import { AprobarComunicado } from './aprobarComunicado';
import { PublicarComunicado } from './publicarComunicado';
import { RechazarComunicado } from './rechazarComunicado';

const fakeTx = {} as DbTx;

function makeAdminClaims(): Claims {
  return { sub: 'uuid-admin', role: 'ADMIN', decanato_id: null, nombre: 'Admin' };
}

function makeComunicadorClaims(): Claims {
  return { sub: 'uuid-com', role: 'COMUNICADOR', decanato_id: 5, nombre: 'Com' };
}

function makeComunicado(overrides: Partial<Comunicado> = {}): Comunicado {
  return {
    id: 'com-id',
    titulo: 'Titulo',
    cuerpo: 'c',
    autorId: 'uuid-com',
    tipo: 'COMUNICADO',
    decanatoEmisorId: null,
    estado: 'BORRADOR',
    aprobadoPor: null,
    motivoRechazo: null,
    publicadoAt: null,
    programadoPara: null,
    expiraAt: null,
    imagenPath: null,
    imagenPie: null,
    categoria: 'OTROS',
    autorNombre: 'Autor',
    createdAt: new Date(),
    updatedAt: new Date(),
    decanatoIds: [],
    carreraIds: [],
    pensumIds: [],
    trimestres: [],
    ...overrides,
  };
}

function makeRepo(
  estadoInicial: Comunicado['estado'],
  overrides: Partial<Comunicado> = {},
): IComunicadoRepository {
  let store = makeComunicado({ estado: estadoInicial, ...overrides });
  return {
    crear: async () => store,
    agregarAudiencias: async () => {},
    agregarAudienciaCarreras: async () => {},
    agregarAudienciaPensums: async () => {},
    agregarAudienciaTrimestres: async () => {},
    obtenerDecanatosDeCarreras: async () => new Map(),
    obtenerCarrerasDePensums: async () => new Map(),
    buscarPorId: async () => store,
    listar: async () => [store],
    actualizar: async () => store,
    transicionarEstado: async (_tx, _id, input) => {
      store = { ...store, ...input } as Comunicado;
      return store;
    },
    marcarEliminado: async () => false,
    asignarPortada: async (tx, id, imagenPath) => {
      store = { ...store, imagenPath } as Comunicado;
      return store;
    },
    registrarLectura: async () => {},
    contar: async () => 0,
    contarPorEstado: async () => ({ BORRADOR: 0, PENDIENTE: 0, PUBLICADO: 0, ARCHIVADO: 0 }),
    archivarVencidos: async () => 0,
    contarLecturas: async () => 0,
    marcarInteres: async () => {},
    retirarInteres: async () => {},
    estaInteresado: async () => false,
    contarInteresados: async () => 0,
    obtenerEstadisticas: async () => ({ lecturas: 0, interesados: 0, audiencia: 0 }),
    listarAlcanceComunicados: async () => [],
  };
}

// Fake UnitOfWork que controla cuándo "commitea" y si falla.
function makeControlledUow(opts: { failOnCommit?: boolean } = {}) {
  let committed = false;
  const uow = {
    runAs: async <T>(_claims: Record<string, unknown>, fn: (tx: DbTx) => Promise<T>): Promise<T> => {
      const result = await fn(fakeTx);
      if (opts.failOnCommit) {
        throw new Error('rollback simulado');
      }
      committed = true;
      return result;
    },
  } as unknown as UnitOfWork;
  return { uow, wasCommitted: () => committed };
}

describe('hooks de eventos en Comunicaciones', () => {
  it('AprobarComunicado publica COMUNICADO_PUBLICADO y ejecuta el job post-commit', async () => {
    const bus = new EventBus();
    const eventos: EventoComunicadoPublicado[] = [];
    let jobRan = false;
    bus.suscribir('COMUNICADO_PUBLICADO', async (e) => {
      eventos.push(e);
      return async () => {
        jobRan = true;
      };
    });

    const { uow } = makeControlledUow();
    const uc = new AprobarComunicado(makeRepo('PENDIENTE'), uow, bus);
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toMatchObject({
      tipo: 'COMUNICADO_PUBLICADO',
      comunicadoId: 'com-id',
      decanatoIds: [],
    });
    expect(jobRan).toBe(true);
  });

  it('PublicarComunicado publica COMUNICADO_PUBLICADO', async () => {
    const bus = new EventBus();
    let publicado = false;
    bus.suscribir('COMUNICADO_PUBLICADO', async () => {
      publicado = true;
      return null;
    });

    const { uow } = makeControlledUow();
    const uc = new PublicarComunicado(makeRepo('BORRADOR'), uow, bus);
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(publicado).toBe(true);
  });

  it('el aviso emite el tipo y la audiencia derivada de su decanato', async () => {
    const bus = new EventBus();
    const eventos: EventoComunicadoPublicado[] = [];
    bus.suscribir('COMUNICADO_PUBLICADO', async (e) => {
      eventos.push(e);
      return null;
    });

    const { uow } = makeControlledUow();
    const uc = new PublicarComunicado(
      makeRepo('BORRADOR', {
        autorId: 'uuid-com',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
      }),
      uow,
      bus,
    );
    await uc.ejecutar(makeComunicadorClaims(), 'com-id', {});

    expect(eventos[0]).toMatchObject({
      tipo: 'COMUNICADO_PUBLICADO',
      tipoComunicado: 'AVISO_DECANATO',
      decanatoIds: [5],
      autorId: 'uuid-com',
    });
  });

  it('propaga carreraIds y trimestres al publicar o aprobar', async () => {
    const bus = new EventBus();
    const eventos: EventoComunicadoPublicado[] = [];
    bus.suscribir('COMUNICADO_PUBLICADO', async (e) => {
      eventos.push(e);
      return null;
    });

    const { uow } = makeControlledUow();
    const uc = new AprobarComunicado(
      makeRepo('PENDIENTE', {
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['11', '12', 'EGRESADO'],
      }),
      uow,
      bus,
    );
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(eventos[0]).toMatchObject({
      decanatoIds: [5],
      carreraIds: [10],
      trimestres: ['11', '12', 'EGRESADO'],
    });
  });

  it('RechazarComunicado publica COMUNICADO_RECHAZADO con el motivo', async () => {
    const bus = new EventBus();
    const eventos: EventoComunicadoRechazado[] = [];
    bus.suscribir('COMUNICADO_RECHAZADO', async (e) => {
      eventos.push(e);
      return null;
    });

    const { uow } = makeControlledUow();
    const uc = new RechazarComunicado(makeRepo('PENDIENTE'), uow, bus);
    await uc.ejecutar(makeAdminClaims(), 'com-id', { motivo: 'ajusta el título' });

    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toMatchObject({
      tipo: 'COMUNICADO_RECHAZADO',
      motivo: 'ajusta el título',
      autorId: 'uuid-com',
    });
  });

  it('si la transacción hace rollback, los jobs post-commit NO se ejecutan', async () => {
    const bus = new EventBus();
    let jobRan = false;
    bus.suscribir('COMUNICADO_PUBLICADO', async () => {
      return async () => {
        jobRan = true;
      };
    });

    const { uow } = makeControlledUow({ failOnCommit: true });
    const uc = new AprobarComunicado(makeRepo('PENDIENTE'), uow, bus);

    await expect(uc.ejecutar(makeAdminClaims(), 'com-id', {})).rejects.toThrow(
      'rollback simulado',
    );
    expect(jobRan).toBe(false);
  });

  it('un fallo en el job post-commit no revierte la publicación', async () => {
    const bus = new EventBus();
    bus.suscribir('COMUNICADO_PUBLICADO', async () => {
      return async () => {
        throw new Error('push caído');
      };
    });

    const { uow } = makeControlledUow();
    const uc = new AprobarComunicado(makeRepo('PENDIENTE'), uow, bus);
    const result = await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(result.estado).toBe('PUBLICADO');
  });

  it('sin EventBus inyectado conserva el comportamiento (no publica)', async () => {
    const { uow } = makeControlledUow();
    const uc = new AprobarComunicado(makeRepo('PENDIENTE'), uow);
    const result = await uc.ejecutar(makeAdminClaims(), 'com-id', {});
    expect(result.estado).toBe('PUBLICADO');
  });
});
