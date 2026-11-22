import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  IDispositivoRepository,
  INotificacionRepository,
  IPushService,
  PushMensaje,
} from '../domain/ports';
import { FanOutAlertaUrgente } from './fanOutAlertaUrgente';

function makeTx(userIds: string[]): DbTx {
  return {
    query: vi.fn(async (_sql: string, params: unknown[]) => {
      const autorId = params[0] as string;
      return {
        rows: userIds.filter((id) => id !== autorId).map((id) => ({ id })),
      };
    }),
  } as unknown as DbTx;
}

describe('FanOutAlertaUrgente', () => {
  it('excluye al autor, inserta notificación ALERTA_URGENTE in-app y envía push prioritario', async () => {
    const crearMasivo = vi.fn(async () => {});
    const notifRepo = { crearMasivo } as unknown as INotificacionRepository;
    const dispRepo = {
      tokensDeUsuarios: vi.fn(async () => ['tok-1', 'tok-2']),
    } as unknown as IDispositivoRepository;
    const enviar = vi.fn(async (_mensajes: PushMensaje[]) => {});
    const push = { enviar } as IPushService;
    const uow = {
      run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn({} as DbTx),
    } as unknown as UnitOfWork;

    const handler = new FanOutAlertaUrgente(notifRepo, dispRepo, push, uow);
    const job = await handler.manejar({
      tipo: 'ALERTA_URGENTE_PUBLICADA',
      tx: makeTx(['admin-1', 'est-1', 'prof-1']),
      alertaId: 'alerta-99',
      titulo: 'Clases suspendidas',
      mensaje: 'No hay suministro eléctrico en la sede principal.',
      autorId: 'admin-1',
    });

    expect(crearMasivo).toHaveBeenCalledWith(expect.anything(), {
      usuarioIds: ['est-1', 'prof-1'],
      tipo: 'ALERTA_URGENTE',
      titulo: 'Clases suspendidas',
      cuerpo: 'No hay suministro eléctrico en la sede principal.',
      referenciaId: 'alerta-99',
      rolDestino: null,
    });

    expect(job).not.toBeNull();
    await job!();

    expect(enviar).toHaveBeenCalledWith([
      {
        to: 'tok-1',
        title: 'Alerta urgente: Clases suspendidas',
        body: 'No hay suministro eléctrico en la sede principal.',
        sound: 'default',
        priority: 'high',
        channelId: 'alertas-urgentes',
        interruptionLevel: 'time-sensitive',
        data: {
          tipo: 'ALERTA_URGENTE',
          referencia_id: 'alerta-99',
        },
      },
      {
        to: 'tok-2',
        title: 'Alerta urgente: Clases suspendidas',
        body: 'No hay suministro eléctrico en la sede principal.',
        sound: 'default',
        priority: 'high',
        channelId: 'alertas-urgentes',
        interruptionLevel: 'time-sensitive',
        data: {
          tipo: 'ALERTA_URGENTE',
          referencia_id: 'alerta-99',
        },
      },
    ]);
  });

  it('retorna null si no hay destinatarios además del autor', async () => {
    const crearMasivo = vi.fn(async () => {});
    const notifRepo = { crearMasivo } as unknown as INotificacionRepository;
    const dispRepo = { tokensDeUsuarios: vi.fn() } as unknown as IDispositivoRepository;
    const push = { enviar: vi.fn() } as IPushService;
    const uow = {} as UnitOfWork;

    const handler = new FanOutAlertaUrgente(notifRepo, dispRepo, push, uow);
    const job = await handler.manejar({
      tipo: 'ALERTA_URGENTE_PUBLICADA',
      tx: makeTx(['admin-1']),
      alertaId: 'alerta-solo',
      titulo: 'Prueba',
      mensaje: 'Mensaje de prueba suficientemente largo.',
      autorId: 'admin-1',
    });

    expect(job).toBeNull();
    expect(crearMasivo).not.toHaveBeenCalled();
  });
});
