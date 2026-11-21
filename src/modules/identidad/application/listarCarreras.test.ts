import { describe, expect, it } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { ICarreraRepository } from '../domain/ports';
import { ListarCarreras } from './listarCarreras';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  return {
    runAs: async <T>(claims: unknown, fn: (tx: DbTx) => Promise<T>) => {
      expect(claims).toBeDefined();
      return fn(fakeTx);
    },
  } as unknown as UnitOfWork;
}

function makeClaims(): Claims {
  return { sub: 'uuid-user', role: 'ADMIN', decanato_id: null, nombre: 'Admin' };
}

describe('ListarCarreras', () => {
  it('delega al repo y devuelve todas las carreras', async () => {
    const catalogo = [
      { id: 10, decanatoId: 5, nombre: 'Ingeniería de Sistemas' },
      { id: 11, decanatoId: 5, nombre: 'Ingeniería Industrial' },
    ];
    const repo: ICarreraRepository = {
      listar: async () => catalogo,
    };
    const uc = new ListarCarreras(repo, makeUnitOfWork());

    const resultado = await uc.ejecutar(makeClaims());

    expect(resultado).toEqual(catalogo);
  });

  it('propaga el filtro opcional por decanatoId al repo', async () => {
    let decanatoRecibido: number | undefined;
    const repo: ICarreraRepository = {
      listar: async (_tx, decanatoId) => {
        decanatoRecibido = decanatoId;
        return [{ id: 7, decanatoId: 4, nombre: 'Derecho' }];
      },
    };
    const uc = new ListarCarreras(repo, makeUnitOfWork());

    const resultado = await uc.ejecutar(makeClaims(), 4);

    expect(decanatoRecibido).toBe(4);
    expect(resultado).toHaveLength(1);
    expect(resultado[0]?.nombre).toBe('Derecho');
  });
});
