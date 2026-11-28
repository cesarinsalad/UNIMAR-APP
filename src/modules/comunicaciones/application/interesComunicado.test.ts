// Tests unitarios de la confirmación positiva de interés en comunicados.
// Repositorio y UnitOfWork son mocks estructurales: no hay DB ni red.

import { describe, expect, it } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';
import type { Comunicado } from '../domain/comunicado';
import { MarcarInteresComunicado } from './marcarInteresComunicado';
import { RetirarInteresComunicado } from './retirarInteresComunicado';
import { ObtenerComunicado } from './obtenerComunicado';
import { EstadisticasComunicado } from './estadisticasComunicado';

const fakeTx = {} as DbTx;

const LECTOR: Claims = {
  sub: 'uuid-lector',
  role: 'ESTUDIANTE',
  decanato_id: 5,
  nombre: 'Lector',
};

const AUTOR: Claims = {
  sub: 'uuid-autor',
  role: 'COMUNICADOR',
  decanato_id: 5,
  nombre: 'Autor',
};

function makeComunicado(overrides: Partial<Comunicado> = {}): Comunicado {
  return {
    id: 'com-id',
    titulo: 't',
    cuerpo: 'c',
    autorId: 'uuid-autor',
    tipo: 'COMUNICADO',
    decanatoEmisorId: null,
    estado: 'PUBLICADO',
    aprobadoPor: null,
    motivoRechazo: null,
    publicadoAt: new Date(),
    programadoPara: null,
    expiraAt: null,
    imagenPath: null,
    imagenPie: null,
    categoria: 'OTROS',
    autorNombre: 'Autor',
    createdAt: new Date(),
    updatedAt: new Date(),
    decanatoIds: [5],
    carreraIds: [],
    pensumIds: [],
    trimestres: [],
    ...overrides,
  };
}

function makeUnitOfWork(): UnitOfWork {
  return {
    runAs: async <T>(_claims: Record<string, unknown>, fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeRepo(
  comunicado: Comunicado | null = makeComunicado(),
  estadoInteres = false,
  estadisticas: { lecturas: number; interesados: number; audiencia: number } | null = {
    lecturas: 2,
    interesados: 1,
    audiencia: 5,
  },
): { repo: IComunicadoRepository; calls: Array<{ method: string; args: unknown[] }> } {
  const calls: Array<{ method: string; args: unknown[] }> = [];
  const repo = {
    buscarPorId: async () => comunicado,
    marcarInteres: async (_tx: DbTx, id: string, usuarioId: string) => {
      calls.push({ method: 'marcarInteres', args: [id, usuarioId] });
    },
    retirarInteres: async (_tx: DbTx, id: string, usuarioId: string) => {
      calls.push({ method: 'retirarInteres', args: [id, usuarioId] });
    },
    estaInteresado: async () => {
      calls.push({ method: 'estaInteresado', args: [] });
      return estadoInteres;
    },
    contarLecturas: async () => 2,
    contarInteresados: async () => 1,
    obtenerEstadisticas: async () => estadisticas,
    registrarLectura: async () => undefined,
  } as unknown as IComunicadoRepository;
  return { repo, calls };
}

describe('MarcarInteresComunicado', () => {
  it('lector confirma interés en un comunicado PUBLICADO ajeno', async () => {
    const { repo, calls } = makeRepo();
    const uc = new MarcarInteresComunicado(repo, makeUnitOfWork());

    await uc.ejecutar(LECTOR, 'com-id');

    expect(calls).toContainEqual({
      method: 'marcarInteres',
      args: ['com-id', LECTOR.sub],
    });
  });

  it('es idempotente: repetir la confirmación delega igual y no falla', async () => {
    const { repo, calls } = makeRepo();
    const uc = new MarcarInteresComunicado(repo, makeUnitOfWork());

    await uc.ejecutar(LECTOR, 'com-id');
    await uc.ejecutar(LECTOR, 'com-id');

    expect(calls.filter((c) => c.method === 'marcarInteres')).toHaveLength(2);
  });

  it('el autor no puede confirmar interés en su propio comunicado', async () => {
    const { repo } = makeRepo();
    const uc = new MarcarInteresComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(AUTOR, 'com-id')).rejects.toThrow(BadRequestError);
  });

  it('solo se confirma interés en publicaciones PUBLICADAS', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new MarcarInteresComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(LECTOR, 'com-id')).rejects.toThrow(BadRequestError);
  });

  it('comunicado no visible/no existente -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new MarcarInteresComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(LECTOR, 'com-missing')).rejects.toThrow(NotFoundError);
  });
});

describe('RetirarInteresComunicado', () => {
  it('retira la confirmación del propio usuario', async () => {
    const { repo, calls } = makeRepo();
    const uc = new RetirarInteresComunicado(repo, makeUnitOfWork());

    await uc.ejecutar(LECTOR, 'com-id');

    expect(calls).toContainEqual({
      method: 'retirarInteres',
      args: ['com-id', LECTOR.sub],
    });
  });

  it('comunicado no visible/no existente -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new RetirarInteresComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(LECTOR, 'com-missing')).rejects.toThrow(NotFoundError);
  });
});

describe('ObtenerComunicado: estado de interés', () => {
  it('devuelve interesMarcado=true si el lector ya confirmó', async () => {
    const { repo } = makeRepo(makeComunicado(), true);
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(LECTOR, 'com-id')).resolves.toMatchObject({
      id: 'com-id',
      interesMarcado: true,
    });
  });

  it('devuelve interesMarcado=false si no ha confirmado', async () => {
    const { repo } = makeRepo(makeComunicado(), false);
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(LECTOR, 'com-id')).resolves.toMatchObject({
      interesMarcado: false,
    });
  });
});

describe('EstadisticasComunicado: interés', () => {
  it('el autor recibe lecturas + interesados + audiencia (nunca identidades)', async () => {
    const { repo } = makeRepo();
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(AUTOR, 'com-id')).resolves.toEqual({
      lecturas: 2,
      interesados: 1,
      audiencia: 5,
    });
  });

  it('si la función no devuelve fila, responde Forbidden (defensa en profundidad)', async () => {
    const { repo } = makeRepo(makeComunicado(), false, null);
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());

    await expect(uc.ejecutar(AUTOR, 'com-id')).rejects.toThrow(ForbiddenError);
  });
});
