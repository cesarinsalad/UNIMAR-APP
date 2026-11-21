import { describe, expect, it, vi } from 'vitest';
import { ForbiddenError } from '../../../shared/errors';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IPreferenciasRepository } from '../domain/ports';
import { ObtenerPreferencias } from './obtenerPreferencias';
import { ActualizarPreferencias } from './actualizarPreferencias';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  const calls: { method: string; claims: Claims }[] = [];
  return {
    runAs: async <T>(claims: Claims, fn: (tx: DbTx) => Promise<T>) => {
      calls.push({ method: 'runAs', claims });
      return fn(fakeTx);
    },
    _calls: calls,
  } as unknown as UnitOfWork & { _calls: typeof calls };
}

function makeClaims(
  role:
    | 'ESTUDIANTE'
    | 'PROFESOR'
    | 'PERSONAL'
    | 'COMUNICADOR'
    | 'ADMIN'
    | 'ADMIN_SISTEMA' = 'ESTUDIANTE',
  sub = 'uuid-est',
): Claims {
  const sinDecanato = role === 'ADMIN' || role === 'ADMIN_SISTEMA' || role === 'PERSONAL';
  return { sub, role, decanato_id: sinDecanato ? null : 5, nombre: 'Usuario Test' };
}

describe('ObtenerPreferencias', () => {
  it('ejecuta bajo uow.runAs con claims.sub y devuelve las preferencias del usuario', async () => {
    const uow = makeUnitOfWork();
    const obtenerPreferencias = vi.fn(async () => ({ recordatorioCuotas: true }));
    const repo: IPreferenciasRepository = {
      obtenerPreferencias,
      actualizarRecordatorioCuotas: vi.fn(),
    };

    const uc = new ObtenerPreferencias(repo, uow);
    const claims = makeClaims('ESTUDIANTE', 'uuid-est-1');
    const resultado = await uc.ejecutar(claims);

    expect(resultado).toEqual({ recordatorioCuotas: true });
    expect(uow._calls).toHaveLength(1);
    expect(uow._calls[0]).toEqual({ method: 'runAs', claims });
    expect(obtenerPreferencias).toHaveBeenCalledWith(fakeTx, 'uuid-est-1');
  });
});

describe('ActualizarPreferencias', () => {
  it('permite a ESTUDIANTE activar y desactivar recordatorioCuotas bajo uow.runAs', async () => {
    const uow = makeUnitOfWork();
    const actualizarRecordatorioCuotas = vi.fn(
      async (_tx: DbTx, _usuarioId: string, activo: boolean) => ({ recordatorioCuotas: activo }),
    );
    const repo: IPreferenciasRepository = {
      obtenerPreferencias: vi.fn(),
      actualizarRecordatorioCuotas,
    };

    const uc = new ActualizarPreferencias(repo, uow);
    const claims = makeClaims('ESTUDIANTE', 'uuid-est-2');

    await expect(uc.ejecutar(claims, { recordatorioCuotas: true })).resolves.toEqual({
      recordatorioCuotas: true,
    });
    await expect(uc.ejecutar(claims, { recordatorioCuotas: false })).resolves.toEqual({
      recordatorioCuotas: false,
    });

    expect(uow._calls).toHaveLength(2);
    expect(actualizarRecordatorioCuotas).toHaveBeenNthCalledWith(1, fakeTx, 'uuid-est-2', true);
    expect(actualizarRecordatorioCuotas).toHaveBeenNthCalledWith(2, fakeTx, 'uuid-est-2', false);
  });

  it.each(['PROFESOR', 'PERSONAL', 'COMUNICADOR', 'ADMIN', 'ADMIN_SISTEMA'] as const)(
    'rechaza a %s con ForbiddenError sin consultar el repositorio',
    async (rol) => {
      const uow = makeUnitOfWork();
      const actualizarRecordatorioCuotas = vi.fn();
      const repo: IPreferenciasRepository = {
        obtenerPreferencias: vi.fn(),
        actualizarRecordatorioCuotas,
      };

      const uc = new ActualizarPreferencias(repo, uow);

      await expect(
        uc.ejecutar(makeClaims(rol), { recordatorioCuotas: true }),
      ).rejects.toThrow(ForbiddenError);
      expect(uow._calls).toHaveLength(0);
      expect(actualizarRecordatorioCuotas).not.toHaveBeenCalled();
    },
  );
});
