// Tests unitarios de los handlers de fan-out (sin base de datos ni red).
// Se usan mocks de repositorios, UnitOfWork e IPushService. El `evento.tx` es un
// objeto con `query` que emula el resultado de `resolveDestinatarios` (usuarios
// y sus decanatos), y `uow.run` emula la resolución de tokens post-COMMIT.

import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { INotificacionRepository, IDispositivoRepository, IPushService, PushMensaje } from '../domain/ports';
import { FanOutComunicadoPublicado } from './fanOutComunicadoPublicado';
import { FanOutComunicadoRechazado } from './fanOutComunicadoRechazado';

interface UsuarioFake {
  id: string;
  decanatoId: number | null;
  carreraId?: number | null;
  trimestre?: number | null;
  esEgresado?: boolean;
  rol?: 'ESTUDIANTE' | 'PROFESOR' | 'ADMIN';
}

const CARRERAS_DECANATOS: Record<number, number> = {
  8: 3,
  10: 5,
  11: 5,
};

function makeTx(usuarios: UsuarioFake[]): DbTx {
  const query = async (sql: string, params: unknown[]) => {
    const autorId = params[0] as string;
    if (sql.includes('FROM usuarios u') && !sql.includes('decanato_id = ANY')) {
      // Consulta parametrizada de segmentación multinivel (o solo trimestres/carreras).
      let idx = 1;
      const soloEstudiantes = sql.includes("r.nombre = 'ESTUDIANTE'");
      const carreraIds = sql.includes('u.carrera_id = ANY') ? (params[idx++] as number[]) : null;
      const trimestres = sql.includes('EGRESADO') ? (params[idx] as string[]) : null;
      const rows = usuarios
        .filter((u) => {
          if (u.id === autorId) return false;
          if (soloEstudiantes && (u.rol ?? 'ESTUDIANTE') !== 'ESTUDIANTE') return false;
          if (carreraIds) {
            if (soloEstudiantes) {
              if (u.carreraId == null || !carreraIds.includes(u.carreraId)) return false;
            } else {
              const restringe =
                u.decanatoId !== null &&
                carreraIds.some((cid) => CARRERAS_DECANATOS[cid] === u.decanatoId);
              if (restringe && (u.carreraId == null || !carreraIds.includes(u.carreraId))) {
                return false;
              }
            }
          }
          if (trimestres) {
            const clave = u.esEgresado
              ? 'EGRESADO'
              : u.trimestre != null
                ? String(u.trimestre)
                : null;
            if (!clave || !trimestres.includes(clave)) return false;
          }
          return true;
        })
        .map((u) => ({ id: u.id }));
      return { rows };
    }
    if (sql.includes('FROM usuarios u') && sql.includes('decanato_id = ANY')) {
      let idx = 1;
      const decanatos = params[idx++] as number[];
      const soloEstudiantes = sql.includes("r.nombre = 'ESTUDIANTE'");
      const carreraIds = sql.includes('u.carrera_id = ANY') ? (params[idx++] as number[]) : null;
      const trimestres = sql.includes('EGRESADO') ? (params[idx] as string[]) : null;
      const rows = usuarios
        .filter((u) => {
          if (u.id === autorId) return false;
          if (u.decanatoId === null || !decanatos.includes(u.decanatoId)) return false;
          if (soloEstudiantes && (u.rol ?? 'ESTUDIANTE') !== 'ESTUDIANTE') return false;
          if (carreraIds) {
            if (soloEstudiantes) {
              if (u.carreraId == null || !carreraIds.includes(u.carreraId)) return false;
            } else {
              const restringe = carreraIds.some(
                (cid) => CARRERAS_DECANATOS[cid] === u.decanatoId,
              );
              if (restringe && (u.carreraId == null || !carreraIds.includes(u.carreraId))) {
                return false;
              }
            }
          }
          if (trimestres) {
            const clave = u.esEgresado
              ? 'EGRESADO'
              : u.trimestre != null
                ? String(u.trimestre)
                : null;
            if (!clave || !trimestres.includes(clave)) return false;
          }
          return true;
        })
        .map((u) => ({ id: u.id }));
      return { rows };
    }
    if (sql.includes('decanato_id = ANY')) {
      const decanatos = params[1] as number[];
      const soloEstudiantes = sql.includes("r.nombre = 'ESTUDIANTE'");
      const rows = usuarios
        .filter(
          (u) =>
            u.id !== autorId &&
            u.decanatoId !== null &&
            decanatos.includes(u.decanatoId) &&
            (!soloEstudiantes || (u.rol ?? 'ESTUDIANTE') === 'ESTUDIANTE'),
        )
        .map((u) => ({ id: u.id }));
      return { rows };
    }
    if (sql.includes('FROM usuarios')) {
      const rows = usuarios.filter((u) => u.id !== autorId).map((u) => ({ id: u.id }));
      return { rows };
    }
    return { rows: [] };
  };
  return { query } as unknown as DbTx;
}

function makeNotifRepo() {
  const crearMasivo = vi.fn();
  return {
    crearMasivo,
    repo: {
      crearMasivo: async (...args: unknown[]) => {
        crearMasivo(...args);
      },
    } as unknown as INotificacionRepository,
  };
}

function makeDispRepo(tokens: Record<string, string[]>) {
  const tokensDeUsuarios = vi.fn(async (_tx: DbTx, usuarioIds: string[]) =>
    usuarioIds.flatMap((id) => tokens[id] ?? []),
  );
  return {
    tokensDeUsuarios,
    repo: { tokensDeUsuarios } as unknown as IDispositivoRepository,
  };
}

function makePush() {
  const enviar = vi.fn(async (_mensajes: PushMensaje[]) => {});
  return { enviar, service: { enviar } as unknown as IPushService };
}

function makeUow() {
  return {
    run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn({} as DbTx),
  } as unknown as UnitOfWork;
}

const autores = {
  comId: 'com-id',
  autorId: 'autor-1',
};

describe('FanOutComunicadoPublicado', () => {
  it('GLOBAL: excluye al autor e inserta masivamente para todos los demás', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5 },
      { id: 'u3', decanatoId: null },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: autores.comId,
      titulo: 'Titulo',
      autorId: autores.autorId,
      decanatoIds: [],
    });

    expect(crearMasivo).toHaveBeenCalledOnce();
    const args = crearMasivo.mock.calls[0]![1] as unknown as {
      usuarioIds: string[];
      tipo: string;
      referenciaId: string;
    };
    expect(args.usuarioIds.sort()).toEqual(['u2', 'u3']);
    expect(args.tipo).toBe('COMUNICADO_PUBLICADO');
    expect(args.referenciaId).toBe('com-id');
  });

  it('audiencia: filtra por decanato y excluye al autor', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5 },
      { id: 'u3', decanatoId: 3 },
      { id: 'u4', decanatoId: null },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      decanatoIds: [5],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as { usuarioIds: string[] };
    expect(args.usuarioIds).toEqual(['u2']);
  });

  it('aviso: solo estudiantes del decanato emisor y copia propia', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5, rol: 'ADMIN' },
      { id: 'u2', decanatoId: 5, rol: 'ESTUDIANTE' },
      { id: 'u3', decanatoId: 5, rol: 'PROFESOR' },
      { id: 'u4', decanatoId: 3, rol: 'ESTUDIANTE' },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Aviso de Ingeniería',
      autorId: 'autor-1',
      tipoComunicado: 'AVISO_DECANATO',
      decanatoIds: [5],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as {
      usuarioIds: string[];
      titulo: string;
    };
    expect(args.usuarioIds).toEqual(['u2']);
    expect(args.titulo).toBe('Nuevo aviso de decanato');
  });

  it('sin destinatarios: no inserta y no devuelve job', async () => {
    const usuarios: UsuarioFake[] = [{ id: 'autor-1', decanatoId: 5 }];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      decanatoIds: [],
    });

    expect(crearMasivo).not.toHaveBeenCalled();
    expect(job).toBeNull();
  });

  it('job post-COMMIT: resuelve tokens y envía un push por token con data deep-link', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5 },
    ];
    const tokens: Record<string, string[]> = { u2: ['tok-1', 'tok-2'] };
    const { repo } = makeNotifRepo();
    const { repo: dispRepo, tokensDeUsuarios } = makeDispRepo(tokens);
    const { enviar, service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      decanatoIds: [],
    });

    expect(job).not.toBeNull();
    await job!();

    expect(tokensDeUsuarios).toHaveBeenCalledWith(expect.anything(), ['u2']);
    expect(enviar).toHaveBeenCalledOnce();
    const mensajes = enviar.mock.calls[0]![0] as PushMensaje[];
    expect(mensajes.map((m) => m.to)).toEqual(['tok-1', 'tok-2']);
    expect(mensajes[0]).toMatchObject({
      title: 'Nuevo comunicado publicado',
      body: 'Titulo',
      data: { tipo: 'COMUNICADO_PUBLICADO', referencia_id: 'com-id' },
    });
  });

  it('job post-COMMIT: sin tokens no llama a push', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5 },
    ];
    const { repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { enviar, service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      decanatoIds: [],
    });

    await job!();
    expect(enviar).not.toHaveBeenCalled();
  });

  it('segmentación: multi-decanato aplica refinamiento por decanato en carreras', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: null, rol: 'ADMIN' },
      { id: 'sis', decanatoId: 5, carreraId: 10, trimestre: 12 },
      { id: 'ind', decanatoId: 5, carreraId: 11, trimestre: 12 },
      { id: 'post', decanatoId: 6, carreraId: null, trimestre: 1 },
      { id: 'der', decanatoId: 4, carreraId: 7, trimestre: 5 },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Posgrado + Sistemas',
      autorId: 'autor-1',
      decanatoIds: [5, 6],
      carreraIds: [10],
      trimestres: [],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as { usuarioIds: string[] };
    expect(args.usuarioIds.sort()).toEqual(['post', 'sis']);
  });

  it('segmentación: GLOBAL solo para egresados excluye estudiantes regulares', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: null, rol: 'ADMIN' },
      { id: 'est-12', decanatoId: 5, carreraId: 10, trimestre: 12, esEgresado: false },
      { id: 'egr-5', decanatoId: 5, carreraId: 10, trimestre: null, esEgresado: true },
      { id: 'egr-3', decanatoId: 3, carreraId: 8, trimestre: null, esEgresado: true },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Acto de egresados',
      autorId: 'autor-1',
      decanatoIds: [],
      carreraIds: [],
      trimestres: ['EGRESADO'],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as { usuarioIds: string[] };
    expect(args.usuarioIds.sort()).toEqual(['egr-3', 'egr-5']);
  });

  it('segmentación: aviso por carrera y trimestre solo notifica a estudiantes exactos', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'sis-11', decanatoId: 5, carreraId: 10, trimestre: 11, rol: 'ESTUDIANTE' },
      { id: 'sis-12', decanatoId: 5, carreraId: 10, trimestre: 12, rol: 'ESTUDIANTE' },
      { id: 'ind-12', decanatoId: 5, carreraId: 11, trimestre: 12, rol: 'ESTUDIANTE' },
      { id: 'sis-egr', decanatoId: 5, carreraId: 10, trimestre: null, esEgresado: true, rol: 'ESTUDIANTE' },
      { id: 'prof-5', decanatoId: 5, carreraId: 10, trimestre: 12, rol: 'PROFESOR' },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Defensa Sistemas',
      autorId: 'autor-1',
      tipoComunicado: 'AVISO_DECANATO',
      decanatoIds: [5],
      carreraIds: [10],
      trimestres: ['12', 'EGRESADO'],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as { usuarioIds: string[] };
    expect(args.usuarioIds.sort()).toEqual(['sis-12', 'sis-egr']);
  });
});

describe('FanOutComunicadoRechazado', () => {
  it('inserta una sola notificación al autor con el motivo', async () => {
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoRechazado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_RECHAZADO',
      tx: {} as DbTx,
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      motivo: 'ajusta el título',
    });

    expect(crearMasivo).toHaveBeenCalledOnce();
    const args = crearMasivo.mock.calls[0]![1] as unknown as {
      usuarioIds: string[];
      tipo: string;
      cuerpo: string;
    };
    expect(args.usuarioIds).toEqual(['autor-1']);
    expect(args.tipo).toBe('COMUNICADO_RECHAZADO');
    expect(args.cuerpo).toBe('ajusta el título');
  });

  it('envía push solo a los dispositivos del autor', async () => {
    const tokens: Record<string, string[]> = { 'autor-1': ['tok-a'] };
    const { repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo(tokens);
    const { enviar, service: push } = makePush();

    const handler = new FanOutComunicadoRechazado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'COMUNICADO_RECHAZADO',
      tx: {} as DbTx,
      comunicadoId: 'com-id',
      titulo: 'Titulo',
      autorId: 'autor-1',
      motivo: 'ajusta el título',
    });

    await job!();
    const mensajes = enviar.mock.calls[0]![0] as PushMensaje[];
    expect(mensajes.map((m) => m.to)).toEqual(['tok-a']);
    expect(mensajes[0]).toMatchObject({
      title: 'Comunicado rechazado',
      body: 'ajusta el título',
      data: { tipo: 'COMUNICADO_RECHAZADO', referencia_id: 'com-id' },
    });
  });
});
