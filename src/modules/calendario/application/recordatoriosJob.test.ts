import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  INotificadorInApp,
  IProveedorTokens,
  IPushService,
} from '../../../shared/kernel/notificacion';
import type { IEventoRepository } from '../domain/ports';
import {
  textoRecordatorio,
  type Evento,
  type HitoRecordatorio,
  type RecordatorioPendiente,
} from '../domain/evento';
import { RecordatoriosJob } from './recordatoriosJob';

const fakeTx = {} as DbTx;

function makeUnitOfWork(): UnitOfWork {
  return {
    run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeEvento(overrides: Partial<Evento> = {}): Evento {
  return {
    id: 'evt-1',
    titulo: 'Jornada de Ingeniería',
    descripcion: null,
    tipo: 'OFICIAL',
    usuarioId: 'u-creador',
    inicioAt: new Date('2030-05-10T14:00:00Z'),
    finAt: null,
    diaCompleto: false,
    lugar: null,
    organizadorNombre: 'UNIMAR',
    createdAt: new Date('2030-05-01T10:00:00Z'),
    decanatoIds: [5],
    participo: false,
    ...overrides,
  };
}

function makeDeps(pendientes: RecordatorioPendiente[] = []) {
  const filtrarYaEnviados = vi.fn(
    async (_tx: DbTx, _eventoId: string, _hito: HitoRecordatorio, ids: string[]) => ids,
  );
  const marcarRecordatoriosEnviados = vi.fn(async () => undefined);
  const destinatariosDeEvento = vi.fn(async () => ['u-1', 'u-2']);
  const eventosConRecordatorioPendiente = vi.fn(async () => pendientes);

  const eventoRepo = {
    eventosConRecordatorioPendiente,
    destinatariosDeEvento,
    filtrarYaEnviados,
    marcarRecordatoriosEnviados,
  } as unknown as IEventoRepository;

  const crearMasivo = vi.fn(async () => undefined);
  const notifRepo: INotificadorInApp = { crearMasivo };

  const tokensDeUsuarios = vi.fn(async () => ['ExpoPushToken[u1]', 'ExpoPushToken[u2]']);
  const dispRepo: IProveedorTokens = { tokensDeUsuarios };

  const enviar = vi.fn(async () => undefined);
  const push: IPushService = { enviar };

  return {
    eventoRepo,
    notifRepo,
    dispRepo,
    push,
    spies: {
      eventosConRecordatorioPendiente,
      destinatariosDeEvento,
      filtrarYaEnviados,
      marcarRecordatoriosEnviados,
      crearMasivo,
      tokensDeUsuarios,
      enviar,
    },
  };
}

describe('textoRecordatorio', () => {
  it('devuelve los cuerpos esperados para las 4 combinaciones de diaCompleto × hito', () => {
    expect(textoRecordatorio({ titulo: 'Parcial', diaCompleto: false }, 'DIA_ANTES')).toEqual({
      titulo: 'Recordatorio: Parcial',
      cuerpo: 'El evento comienza mañana',
    });
    expect(textoRecordatorio({ titulo: 'Parcial', diaCompleto: false }, 'PROXIMO')).toEqual({
      titulo: 'Recordatorio: Parcial',
      cuerpo: 'El evento comienza en 2 horas',
    });
    expect(textoRecordatorio({ titulo: 'Feriado', diaCompleto: true }, 'DIA_ANTES')).toEqual({
      titulo: 'Recordatorio: Feriado',
      cuerpo: 'El evento es mañana',
    });
    expect(textoRecordatorio({ titulo: 'Feriado', diaCompleto: true }, 'PROXIMO')).toEqual({
      titulo: 'Recordatorio: Feriado',
      cuerpo: 'El evento es hoy',
    });
  });
});

describe('RecordatoriosJob', () => {
  it('procesa DIA_ANTES y PROXIMO de forma independiente con ventana default 120s', async () => {
    const evtHora = makeEvento({ id: 'evt-hora', titulo: 'Charla IA', diaCompleto: false });
    const evtDia = makeEvento({ id: 'evt-dia', titulo: 'Día del Campus', diaCompleto: true });
    const pendientes: RecordatorioPendiente[] = [
      { evento: evtHora, hito: 'DIA_ANTES' },
      { evento: evtHora, hito: 'PROXIMO' },
      { evento: evtDia, hito: 'DIA_ANTES' },
    ];
    const { eventoRepo, notifRepo, dispRepo, push, spies } = makeDeps(pendientes);
    const job = new RecordatoriosJob(eventoRepo, notifRepo, dispRepo, push, makeUnitOfWork());

    await job.ejecutarUnaVez();

    expect(spies.eventosConRecordatorioPendiente).toHaveBeenCalledWith(fakeTx, 120);
    expect(spies.filtrarYaEnviados).toHaveBeenNthCalledWith(
      1,
      fakeTx,
      'evt-hora',
      'DIA_ANTES',
      ['u-1', 'u-2'],
    );
    expect(spies.filtrarYaEnviados).toHaveBeenNthCalledWith(
      2,
      fakeTx,
      'evt-hora',
      'PROXIMO',
      ['u-1', 'u-2'],
    );
    expect(spies.filtrarYaEnviados).toHaveBeenNthCalledWith(
      3,
      fakeTx,
      'evt-dia',
      'DIA_ANTES',
      ['u-1', 'u-2'],
    );

    expect(spies.crearMasivo).toHaveBeenCalledTimes(3);
    expect(spies.crearMasivo).toHaveBeenNthCalledWith(1, fakeTx, {
      usuarioIds: ['u-1', 'u-2'],
      tipo: 'EVENTO_RECORDATORIO',
      titulo: 'Recordatorio: Charla IA',
      cuerpo: 'El evento comienza mañana',
      referenciaId: 'evt-hora',
    });
    expect(spies.crearMasivo).toHaveBeenNthCalledWith(2, fakeTx, {
      usuarioIds: ['u-1', 'u-2'],
      tipo: 'EVENTO_RECORDATORIO',
      titulo: 'Recordatorio: Charla IA',
      cuerpo: 'El evento comienza en 2 horas',
      referenciaId: 'evt-hora',
    });
    expect(spies.crearMasivo).toHaveBeenNthCalledWith(3, fakeTx, {
      usuarioIds: ['u-1', 'u-2'],
      tipo: 'EVENTO_RECORDATORIO',
      titulo: 'Recordatorio: Día del Campus',
      cuerpo: 'El evento es mañana',
      referenciaId: 'evt-dia',
    });

    expect(spies.enviar).toHaveBeenCalledTimes(3);
    expect(spies.enviar).toHaveBeenNthCalledWith(1, [
      {
        to: 'ExpoPushToken[u1]',
        title: 'Recordatorio: Charla IA',
        body: 'El evento comienza mañana',
        data: { tipo: 'EVENTO_RECORDATORIO', referencia_id: 'evt-hora' },
      },
      {
        to: 'ExpoPushToken[u2]',
        title: 'Recordatorio: Charla IA',
        body: 'El evento comienza mañana',
        data: { tipo: 'EVENTO_RECORDATORIO', referencia_id: 'evt-hora' },
      },
    ]);

    expect(spies.marcarRecordatoriosEnviados).toHaveBeenNthCalledWith(
      1,
      fakeTx,
      'evt-hora',
      'DIA_ANTES',
      ['u-1', 'u-2'],
    );
    expect(spies.marcarRecordatoriosEnviados).toHaveBeenNthCalledWith(
      2,
      fakeTx,
      'evt-hora',
      'PROXIMO',
      ['u-1', 'u-2'],
    );
    expect(spies.marcarRecordatoriosEnviados).toHaveBeenNthCalledWith(
      3,
      fakeTx,
      'evt-dia',
      'DIA_ANTES',
      ['u-1', 'u-2'],
    );
  });

  it('omite notificación, push y marcado cuando todos los destinatarios ya recibieron ese hito', async () => {
    const { eventoRepo, notifRepo, dispRepo, push, spies } = makeDeps([
      { evento: makeEvento(), hito: 'PROXIMO' },
    ]);
    spies.filtrarYaEnviados.mockResolvedValueOnce([]);

    const job = new RecordatoriosJob(eventoRepo, notifRepo, dispRepo, push, makeUnitOfWork());
    await job.ejecutarUnaVez();

    expect(spies.crearMasivo).not.toHaveBeenCalled();
    expect(spies.tokensDeUsuarios).not.toHaveBeenCalled();
    expect(spies.enviar).not.toHaveBeenCalled();
    expect(spies.marcarRecordatoriosEnviados).not.toHaveBeenCalled();
  });

  it('crea notificación in-app y marca como enviado aunque no existan tokens push', async () => {
    const { eventoRepo, notifRepo, dispRepo, push, spies } = makeDeps([
      { evento: makeEvento({ diaCompleto: true }), hito: 'PROXIMO' },
    ]);
    spies.tokensDeUsuarios.mockResolvedValueOnce([]);

    const job = new RecordatoriosJob(eventoRepo, notifRepo, dispRepo, push, makeUnitOfWork());
    await job.ejecutarUnaVez();

    expect(spies.crearMasivo).toHaveBeenCalledTimes(1);
    expect(spies.enviar).not.toHaveBeenCalled();
    expect(spies.marcarRecordatoriosEnviados).toHaveBeenCalledWith(
      fakeTx,
      'evt-1',
      'PROXIMO',
      ['u-1', 'u-2'],
    );
  });
});
