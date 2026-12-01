import { describe, expect, it, vi } from 'vitest';

import type { DbTx } from '../../../shared/kernel/db';
import { PostgresDispositivoRepository } from './postgresDispositivoRepository';

describe('PostgresDispositivoRepository.upsert', () => {
  it('envía push_token como primer argumento y usuario_id como UUID del segundo', async () => {
    const usuarioId = '11111111-1111-4111-8111-111111111111';
    const pushToken = 'ExponentPushToken[token-regresion]';
    const query = vi.fn(async () => ({
      rows: [
        {
          id: '22222222-2222-4222-8222-222222222222',
          usuario_id: usuarioId,
          push_token: pushToken,
          plataforma: 'android',
          registrado_at: new Date('2026-11-30T12:00:00.000Z'),
          ultimo_uso_at: null,
        },
      ],
    }));

    const repo = new PostgresDispositivoRepository();
    const dispositivo = await repo.upsert({ query } as unknown as DbTx, {
      usuarioId,
      pushToken,
      plataforma: 'android',
    });

    expect(query).toHaveBeenCalledWith(expect.stringContaining('reasignar_dispositivo($1, $2, $3)'), [
      pushToken,
      usuarioId,
      'android',
    ]);
    expect(dispositivo).toMatchObject({ usuarioId, pushToken, plataforma: 'android' });
  });
});
