import { describe, expect, it, vi } from 'vitest';

import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IPensumRepository } from '../domain/ports';
import { ListarPensums } from './listarPensums';

const claims: Claims = {
  sub: 'uuid-1',
  role: 'ESTUDIANTE',
  decanato_id: 5,
  nombre: 'Estudiante',
};

const fakeTx = {} as DbTx;

function makeUow(): UnitOfWork {
  return {
    runAs: async <T>(_claims: Claims, fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

describe('ListarPensums', () => {
  it('devuelve el catálogo y propaga el filtro por carrera', async () => {
    const listar = vi.fn(async () => [
      { id: 15, carreraId: 10, codigo: '17-5', nombre: 'Ingeniería de Sistemas 17-5' },
      { id: 16, carreraId: 10, codigo: '17-6', nombre: 'Ingeniería de Sistemas 17-6' },
    ]);
    const repo: IPensumRepository = { listar };
    const uc = new ListarPensums(repo, makeUow());

    const result = await uc.ejecutar(claims, 10);

    expect(listar).toHaveBeenCalledWith(fakeTx, 10);
    expect(result.map((p) => p.codigo)).toEqual(['17-5', '17-6']);
  });
});
