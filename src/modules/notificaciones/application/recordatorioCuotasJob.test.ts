import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { ISuscriptoresRecordatorioCuotas } from '../../../shared/kernel/recordatorioCuotas';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  IDispositivoRepository,
  INotificacionRepository,
  IPushService,
  IRecordatorioCuotasRepository,
} from '../domain/ports';
import {
  CUERPO_RECORDATORIO_CUOTA,
  periodoRecordatorioCuota,
  RecordatorioCuotasJob,
  TITULO_RECORDATORIO_CUOTA,
} from './recordatorioCuotasJob';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  const run = vi.fn(async <T>(fn: (tx: DbTx) => Promise<T>) => fn(fakeTx));
  return { run } as unknown as UnitOfWork & { run: typeof run };
}

function makeDeps(suscritos: string[] = ['u-1', 'u-2']) {
  const listarEstudiantesConRecordatorioCuotas = vi.fn(async () => suscritos);
  const suscriptores: ISuscriptoresRecordatorioCuotas = {
    listarEstudiantesConRecordatorioCuotas,
  };

  const filtrarYaEnviados = vi.fn(
    async (_tx: DbTx, _periodo: string, usuarioIds: string[]) => usuarioIds,
  );
  const marcarEnviados = vi.fn(async () => undefined);
  const recordatorioRepo: IRecordatorioCuotasRepository = {
    filtrarYaEnviados,
    marcarEnviados,
  };

  const crearMasivo = vi.fn(async () => undefined);
  const notifRepo = { crearMasivo } as unknown as INotificacionRepository;

  const tokensDeUsuarios = vi.fn(async () => ['ExpoPushToken[u1]', 'ExpoPushToken[u2]']);
  const dispRepo = { tokensDeUsuarios } as unknown as IDispositivoRepository;

  const enviar = vi.fn(async () => undefined);
  const push: IPushService = { enviar };

  const uow = makeUnitOfWork();

  return {
    suscriptores,
    recordatorioRepo,
    notifRepo,
    dispRepo,
    push,
    uow,
    spies: {
      listarEstudiantesConRecordatorioCuotas,
      filtrarYaEnviados,
      marcarEnviados,
      crearMasivo,
      tokensDeUsuarios,
      enviar,
      run: uow.run,
    },
  };
}

describe('periodoRecordatorioCuota', () => {
  it('retorna null antes de las 9:00 a. m. del día 15 y otros días en hora de Venezuela', () => {
    // 14 nov 2026 23:59 VET = 15 nov 2026 03:59 UTC
    expect(periodoRecordatorioCuota(new Date('2026-11-15T03:59:00Z'))).toBeNull();
    // 14 nov 2026 22:00 VET = 15 nov 2026 02:00 UTC (frontera UTC ya es 15, pero en VET es 14)
    expect(periodoRecordatorioCuota(new Date('2026-11-15T02:00:00Z'))).toBeNull();
    // 15 nov 2026 08:59 VET = 15 nov 2026 12:59 UTC
    expect(periodoRecordatorioCuota(new Date('2026-11-15T12:59:00Z'))).toBeNull();
    // 16 nov 2026 00:00 VET = 16 nov 2026 04:00 UTC
    expect(periodoRecordatorioCuota(new Date('2026-11-16T04:00:00Z'))).toBeNull();
  });

  it('retorna YYYY-MM desde las 9:00 a. m. hasta el final del día 15 en Venezuela', () => {
    // 15 nov 2026 09:00 VET = 15 nov 2026 13:00 UTC
    expect(periodoRecordatorioCuota(new Date('2026-11-15T13:00:00Z'))).toBe('2026-11');
    // 15 nov 2026 23:59 VET = 16 nov 2026 03:59 UTC
    expect(periodoRecordatorioCuota(new Date('2026-11-16T03:59:00Z'))).toBe('2026-11');
    // Mes con cero inicial: 15 ene 2027 09:00 VET = 15 ene 2027 13:00 UTC
    expect(periodoRecordatorioCuota(new Date('2027-01-15T13:00:00Z'))).toBe('2027-01');
  });
});

describe('RecordatorioCuotasJob', () => {
  it('no abre transacción ni consulta repositorios fuera de la ventana del día 15 ≥ 9:00 VET', async () => {
    const { suscriptores, recordatorioRepo, notifRepo, dispRepo, push, uow, spies } = makeDeps();
    const job = new RecordatorioCuotasJob(
      suscriptores,
      recordatorioRepo,
      notifRepo,
      dispRepo,
      push,
      uow,
    );

    await job.ejecutarUnaVez(new Date('2026-11-15T12:59:00Z'));

    expect(spies.run).not.toHaveBeenCalled();
    expect(spies.listarEstudiantesConRecordatorioCuotas).not.toHaveBeenCalled();
    expect(spies.crearMasivo).not.toHaveBeenCalled();
    expect(spies.enviar).not.toHaveBeenCalled();
  });

  it('crea notificaciones in-app, marca periodo y envía push post-commit el día 15 ≥ 9:00 VET', async () => {
    const { suscriptores, recordatorioRepo, notifRepo, dispRepo, push, uow, spies } = makeDeps([
      'u-1',
      'u-2',
    ]);
    const orden: string[] = [];
    spies.crearMasivo.mockImplementationOnce(async () => {
      orden.push('crearMasivo');
    });
    spies.marcarEnviados.mockImplementationOnce(async () => {
      orden.push('marcarEnviados');
    });
    spies.enviar.mockImplementationOnce(async () => {
      orden.push('push');
    });

    const job = new RecordatorioCuotasJob(
      suscriptores,
      recordatorioRepo,
      notifRepo,
      dispRepo,
      push,
      uow,
    );

    await job.ejecutarUnaVez(new Date('2026-11-15T13:00:00Z'));

    expect(spies.run).toHaveBeenCalledTimes(1);
    expect(spies.listarEstudiantesConRecordatorioCuotas).toHaveBeenCalledWith(fakeTx);
    expect(spies.filtrarYaEnviados).toHaveBeenCalledWith(fakeTx, '2026-11', ['u-1', 'u-2']);
    expect(spies.crearMasivo).toHaveBeenCalledWith(fakeTx, {
      usuarioIds: ['u-1', 'u-2'],
      tipo: 'CUOTA_RECORDATORIO',
      titulo: TITULO_RECORDATORIO_CUOTA,
      cuerpo: CUERPO_RECORDATORIO_CUOTA,
      referenciaId: null,
      rolDestino: 'ESTUDIANTE',
    });
    expect(spies.tokensDeUsuarios).toHaveBeenCalledWith(fakeTx, ['u-1', 'u-2']);
    expect(spies.marcarEnviados).toHaveBeenCalledWith(fakeTx, '2026-11', ['u-1', 'u-2']);
    expect(spies.enviar).toHaveBeenCalledWith([
      {
        to: 'ExpoPushToken[u1]',
        title: TITULO_RECORDATORIO_CUOTA,
        body: CUERPO_RECORDATORIO_CUOTA,
        data: { tipo: 'CUOTA_RECORDATORIO', rol_destino: 'ESTUDIANTE' },
      },
      {
        to: 'ExpoPushToken[u2]',
        title: TITULO_RECORDATORIO_CUOTA,
        body: CUERPO_RECORDATORIO_CUOTA,
        data: { tipo: 'CUOTA_RECORDATORIO', rol_destino: 'ESTUDIANTE' },
      },
    ]);
    expect(orden).toEqual(['crearMasivo', 'marcarEnviados', 'push']);
  });

  it('no hace nada si no hay estudiantes suscritos', async () => {
    const { suscriptores, recordatorioRepo, notifRepo, dispRepo, push, uow, spies } = makeDeps([]);
    const job = new RecordatorioCuotasJob(
      suscriptores,
      recordatorioRepo,
      notifRepo,
      dispRepo,
      push,
      uow,
    );

    await job.ejecutarUnaVez(new Date('2026-11-15T14:00:00Z'));

    expect(spies.filtrarYaEnviados).not.toHaveBeenCalled();
    expect(spies.crearMasivo).not.toHaveBeenCalled();
    expect(spies.marcarEnviados).not.toHaveBeenCalled();
    expect(spies.enviar).not.toHaveBeenCalled();
  });

  it('omite envío cuando todos los suscriptores ya recibieron el recordatorio del mes', async () => {
    const { suscriptores, recordatorioRepo, notifRepo, dispRepo, push, uow, spies } = makeDeps([
      'u-1',
    ]);
    spies.filtrarYaEnviados.mockResolvedValueOnce([]);
    const job = new RecordatorioCuotasJob(
      suscriptores,
      recordatorioRepo,
      notifRepo,
      dispRepo,
      push,
      uow,
    );

    await job.ejecutarUnaVez(new Date('2026-11-15T14:00:00Z'));

    expect(spies.crearMasivo).not.toHaveBeenCalled();
    expect(spies.tokensDeUsuarios).not.toHaveBeenCalled();
    expect(spies.marcarEnviados).not.toHaveBeenCalled();
    expect(spies.enviar).not.toHaveBeenCalled();
  });

  it('crea notificación in-app y marca enviado aunque no existan tokens push', async () => {
    const { suscriptores, recordatorioRepo, notifRepo, dispRepo, push, uow, spies } = makeDeps([
      'u-1',
    ]);
    spies.tokensDeUsuarios.mockResolvedValueOnce([]);
    const job = new RecordatorioCuotasJob(
      suscriptores,
      recordatorioRepo,
      notifRepo,
      dispRepo,
      push,
      uow,
    );

    await job.ejecutarUnaVez(new Date('2026-11-15T14:00:00Z'));

    expect(spies.crearMasivo).toHaveBeenCalledTimes(1);
    expect(spies.marcarEnviados).toHaveBeenCalledWith(fakeTx, '2026-11', ['u-1']);
    expect(spies.enviar).not.toHaveBeenCalled();
  });
});
