import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IComunicadoRepository } from '../domain/ports';
import {
  calcularExpiraAvisoAt,
  calcularExpiraAt,
  type Comunicado,
} from '../domain/comunicado';
import { AprobarComunicado } from './aprobarComunicado';
import { PublicarComunicado } from './publicarComunicado';
import { DesarchivarComunicado } from './desarchivarComunicado';
import { ArchivarComunicadosVencidosJob } from './archivarComunicadosVencidosJob';

const fakeTx = {} as DbTx;

function makeUnitOfWork(): UnitOfWork {
  return {
    runAs: async <T>(_claims: Record<string, unknown>, fn: (tx: DbTx) => Promise<T>) =>
      fn(fakeTx),
    run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeAdminClaims(): Claims {
  return { sub: 'uuid-admin', role: 'ADMIN', decanato_id: null, nombre: 'Admin' };
}

function makeComunicado(overrides: Partial<Comunicado> = {}): Comunicado {
  return {
    id: 'com-id',
    titulo: 't',
    cuerpo: 'c',
    autorId: 'uuid-admin',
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
    createdAt: new Date('2026-11-01T12:00:00Z'),
    updatedAt: new Date('2026-11-01T12:00:00Z'),
    decanatoIds: [],
    carreraIds: [],
    pensumIds: [],
    trimestres: [],
    ...overrides,
  };
}

interface RepoTest {
  repo: IComunicadoRepository;
  transiciones: Array<Record<string, unknown>>;
}

function makeRepo(initial: Comunicado): RepoTest {
  let store = initial;
  const transiciones: Array<Record<string, unknown>> = [];

  const repo: IComunicadoRepository = {
    crear: async () => store,
    agregarAudiencias: async () => {},
    agregarAudienciaCarreras: async () => {},
    agregarAudienciaPensums: async () => {},
    agregarAudienciaTrimestres: async () => {},
    obtenerDecanatosDeCarreras: async () => new Map(),
    obtenerCarrerasDePensums: async () => new Map(),
    buscarPorId: async () => store,
    listar: async () => [store],
    contar: async () => 1,
    contarPorEstado: async () => ({ BORRADOR: 0, PENDIENTE: 1, PUBLICADO: 0, ARCHIVADO: 0 }),
    archivarVencidos: async () => 0,
    actualizar: async () => store,
    transicionarEstado: async (_tx, _id, input) => {
      transiciones.push(input as Record<string, unknown>);
      store = { ...store, ...input } as Comunicado;
      return store;
    },
    marcarEliminado: async () => false,
    registrarLectura: async () => {},
    contarLecturas: async () => 0,
    marcarInteres: async () => {},
    retirarInteres: async () => {},
    estaInteresado: async () => false,
    contarInteresados: async () => 0,
    obtenerEstadisticas: async () => ({ lecturas: 0, interesados: 0, audiencia: 0 }),
    listarAlcanceComunicados: async () => [],
    asignarPortada: async () => store,
  };

  return { repo, transiciones };
}

afterEach(() => {
  vi.useRealTimers();
});

describe('calcularExpiraAt', () => {
  it('suma un mes calendario y conserva la hora', () => {
    expect(calcularExpiraAt(new Date('2026-11-20T12:00:00.000Z')).toISOString()).toBe(
      '2026-12-20T12:00:00.000Z',
    );
  });

  it('recorta al último día del mes destino (31 ene → 28 feb)', () => {
    expect(calcularExpiraAt(new Date('2026-01-31T12:00:00.000Z')).toISOString()).toBe(
      '2026-02-28T12:00:00.000Z',
    );
  });

  it('los avisos vencen 14 días exactos después', () => {
    expect(calcularExpiraAvisoAt(new Date('2026-11-20T12:00:00.000Z')).toISOString()).toBe(
      '2026-12-04T12:00:00.000Z',
    );
  });
});

describe('caducidad al publicar', () => {
  it('AprobarComunicado aplica un mes desde la publicación si no hay fechas', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-20T12:00:00.000Z'));

    const { repo, transiciones } = makeRepo(makeComunicado({ estado: 'PENDIENTE' }));
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(transiciones[0]?.expiraAt).toBe('2026-12-20T12:00:00.000Z');
  });

  it('usa programado_para como inicio de la ventana visible', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-20T12:00:00.000Z'));

    const { repo, transiciones } = makeRepo(
      makeComunicado({ estado: 'PENDIENTE', programadoPara: new Date('2026-12-01T12:00:00.000Z') }),
    );
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(transiciones[0]?.programadoPara).toBe('2026-12-01T12:00:00.000Z');
    expect(transiciones[0]?.expiraAt).toBe('2027-01-01T12:00:00.000Z');
  });

  it('PublicarComunicado respeta un expiraAt explícito', async () => {
    const { repo, transiciones } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id', {
      expiraAt: '2027-03-15T00:00:00.000Z',
    });

    expect(transiciones[0]?.expiraAt).toBe('2027-03-15T00:00:00.000Z');
  });

  it('conserva una caducidad ya guardada en el borrador si no llega override', async () => {
    const { repo, transiciones } = makeRepo(
      makeComunicado({
        estado: 'BORRADOR',
        expiraAt: new Date('2027-02-01T00:00:00.000Z'),
      }),
    );
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id', {});

    expect(transiciones[0]?.expiraAt).toBe('2027-02-01T00:00:00.000Z');
  });
});

describe('desarchivar', () => {
  it('limpia la caducidad y la programación de la vida anterior', async () => {
    const { repo, transiciones } = makeRepo(
      makeComunicado({
        estado: 'ARCHIVADO',
        aprobadoPor: 'uuid-admin',
        publicadoAt: new Date('2026-10-01T12:00:00.000Z'),
        programadoPara: new Date('2026-10-02T12:00:00.000Z'),
        expiraAt: new Date('2026-11-02T12:00:00.000Z'),
      }),
    );
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id');

    expect(transiciones[0]).toMatchObject({
      estado: 'BORRADOR',
      aprobadoPor: null,
      publicadoAt: null,
      programadoPara: null,
      expiraAt: null,
    });
  });
});

describe('ArchivarComunicadosVencidosJob', () => {
  it('delega el barrido al repositorio en modo sistema y devuelve el conteo', async () => {
    let llamado = 0;
    const repo = {
      archivarVencidos: async () => {
        llamado += 1;
        return 3;
      },
    } as unknown as IComunicadoRepository;

    const job = new ArchivarComunicadosVencidosJob(repo, makeUnitOfWork());
    await expect(job.ejecutarUnaVez()).resolves.toBe(3);
    expect(llamado).toBe(1);
  });
});
