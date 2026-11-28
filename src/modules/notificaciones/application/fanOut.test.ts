// Tests unitarios de los handlers de fan-out (sin base de datos ni red).
// Se usan mocks de repositorios, UnitOfWork e IPushService. El `evento.tx` es un
// objeto con `query` que emula las consultas sobre `usuario_perfiles`/`usuarios`,
// y `uow.run` emula la resolución de tokens post-COMMIT.

import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Role } from '../../../shared/security/rbac';
import type { INotificacionRepository, IDispositivoRepository, IPushService, PushMensaje } from '../domain/ports';
import { FanOutComunicadoPublicado } from './fanOutComunicadoPublicado';
import { FanOutComunicadoRechazado } from './fanOutComunicadoRechazado';
import { FanOutEventoOficialCreado } from './fanOutEventoOficialCreado';
import { FanOutNotaPublicada } from './fanOutNotaPublicada';

interface UsuarioFake {
  id: string;
  decanatoId: number | null;
  carreraId?: number | null;
  pensumId?: number | null;
  trimestre?: number | null;
  esEgresado?: boolean;
  rol?: 'ESTUDIANTE' | 'PROFESOR' | 'ADMIN' | 'COMUNICADOR' | 'PERSONAL';
}

const CARRERAS_DECANATOS: Record<number, number> = {
  8: 3,
  10: 5,
  11: 5,
};

const PENSUMS_CARRERAS: Record<number, { carreraId: number; decanatoId: number }> = {
  11: { carreraId: 8, decanatoId: 3 },
  15: { carreraId: 10, decanatoId: 5 },
  16: { carreraId: 10, decanatoId: 5 },
};

function makeTx(perfiles: UsuarioFake[]): DbTx {
  const query = async (sql: string, params: unknown[]) => {
    const autorId = params[0] as string;

    // FanOutEventoOficialCreado: perfiles completos de usuarios con algún perfil coincidente.
    if (sql.includes('AS coincide') && sql.includes('FROM usuario_perfiles up')) {
      const decanatos = params[1] as number[];
      const usuariosQueCoinciden = new Set(
        perfiles
          .filter((p) => p.id !== autorId && p.decanatoId !== null && decanatos.includes(p.decanatoId))
          .map((p) => p.id),
      );
      const rows = perfiles
        .filter((p) => usuariosQueCoinciden.has(p.id))
        .map((p) => ({
          usuario_id: p.id,
          rol: (p.rol ?? 'ESTUDIANTE') as Role,
          coincide: p.decanatoId !== null && decanatos.includes(p.decanatoId),
        }));
      return { rows };
    }

    // FanOutComunicadoPublicado segmentado sobre `usuario_perfiles up`.
    if (
      sql.includes('FROM usuario_perfiles up') &&
      (sql.includes('up.carrera_id') ||
        sql.includes('up.pensum_id') ||
        sql.includes('EGRESADO'))
    ) {
      let idx = 1;
      const soloEstudiantes = sql.includes("r.nombre = 'ESTUDIANTE'");
      const decanatos = sql.includes('up.decanato_id = ANY') ? (params[idx++] as number[]) : null;
      const carreraIds = sql.includes('up.carrera_id = ANY') ? (params[idx++] as number[]) : null;
      const trimestres = sql.includes('EGRESADO') ? (params[idx++] as string[]) : null;
      const pensumIds = sql.includes('up.pensum_id = ANY')
        ? (params[idx] as number[])
        : null;

      const vistos = new Set<string>();
      const rows: { id: string }[] = [];
      for (const u of perfiles) {
        if (u.id === autorId) continue;
        if (soloEstudiantes && (u.rol ?? 'ESTUDIANTE') !== 'ESTUDIANTE') continue;
        if (decanatos && (u.decanatoId === null || !decanatos.includes(u.decanatoId))) continue;
        if (carreraIds) {
          if (soloEstudiantes) {
            if (u.carreraId == null || !carreraIds.includes(u.carreraId)) continue;
          } else {
            const restringe =
              u.decanatoId !== null &&
              carreraIds.some((cid) => CARRERAS_DECANATOS[cid] === u.decanatoId);
            if (restringe && (u.carreraId == null || !carreraIds.includes(u.carreraId))) {
              continue;
            }
          }
        }
        if (trimestres) {
          const clave = u.esEgresado
            ? 'EGRESADO'
            : u.trimestre != null
              ? String(u.trimestre)
              : null;
          if (!clave || !trimestres.includes(clave)) continue;
        }
        if (pensumIds) {
          if (soloEstudiantes) {
            if (u.pensumId == null || !pensumIds.includes(u.pensumId)) continue;
          } else {
            const restringe =
              u.decanatoId !== null &&
              pensumIds.some(
                (pid) => PENSUMS_CARRERAS[pid]?.decanatoId === u.decanatoId,
              );
            if (restringe && (u.pensumId == null || !pensumIds.includes(u.pensumId))) {
              continue;
            }
          }
        }
        if (!vistos.has(u.id)) {
          vistos.add(u.id);
          rows.push({ id: u.id });
        }
      }
      return { rows };
    }

    if (sql.includes('FROM usuario_perfiles up') && sql.includes('decanato_id = ANY')) {
      const decanatos = params[1] as number[];
      const soloEstudiantes = sql.includes("r.nombre = 'ESTUDIANTE'");
      const vistos = new Set<string>();
      const rows: { id: string }[] = [];
      for (const u of perfiles) {
        if (u.id === autorId) continue;
        if (u.decanatoId === null || !decanatos.includes(u.decanatoId)) continue;
        if (soloEstudiantes && (u.rol ?? 'ESTUDIANTE') !== 'ESTUDIANTE') continue;
        if (!vistos.has(u.id)) {
          vistos.add(u.id);
          rows.push({ id: u.id });
        }
      }
      return { rows };
    }

    if (sql.includes('FROM usuarios')) {
      const vistos = new Set<string>();
      const rows: { id: string }[] = [];
      for (const u of perfiles) {
        if (u.id === autorId || vistos.has(u.id)) continue;
        vistos.add(u.id);
        rows.push({ id: u.id });
      }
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
  it('GLOBAL: excluye al autor e inserta masivamente sin duplicar perfiles mixtos', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5, rol: 'PROFESOR' },
      { id: 'u2', decanatoId: 6, rol: 'ESTUDIANTE' },
      { id: 'u3', decanatoId: null, rol: 'PERSONAL' },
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
      rolDestino: Role | null;
    };
    expect(args.usuarioIds.sort()).toEqual(['u2', 'u3']);
    expect(args.tipo).toBe('COMUNICADO_PUBLICADO');
    expect(args.referenciaId).toBe('com-id');
    expect(args.rolDestino).toBeNull();
  });

  it('audiencia: filtra por decanato, excluye al autor y deduplica usuarios mixtos', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'u2', decanatoId: 5, rol: 'PROFESOR' },
      { id: 'u2', decanatoId: 5, rol: 'COMUNICADOR' },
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

  it('aviso: solo estudiantes del decanato emisor y marca rolDestino ESTUDIANTE', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5, rol: 'ADMIN' },
      { id: 'u2', decanatoId: 5, rol: 'ESTUDIANTE' },
      { id: 'u3', decanatoId: 5, rol: 'PROFESOR' },
      { id: 'u4', decanatoId: 3, rol: 'ESTUDIANTE' },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({ u2: ['tok-u2'] });
    const { enviar, service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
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
      rolDestino: Role | null;
    };
    expect(args.usuarioIds).toEqual(['u2']);
    expect(args.titulo).toBe('Tu decanato tiene un aviso');
    expect(args.rolDestino).toBe('ESTUDIANTE');

    await job!();
    const mensajes = enviar.mock.calls[0]![0] as PushMensaje[];
    expect(mensajes[0]?.data).toMatchObject({
      tipo: 'COMUNICADO_PUBLICADO',
      referencia_id: 'com-id',
      rol_destino: 'ESTUDIANTE',
    });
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
      title: 'Hay un comunicado nuevo para ti',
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

  it('segmentación: aviso por pensum solo notifica a estudiantes del plan exacto', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5 },
      { id: 'sis-175', decanatoId: 5, carreraId: 10, pensumId: 15, rol: 'ESTUDIANTE' },
      { id: 'sis-176', decanatoId: 5, carreraId: 10, pensumId: 16, rol: 'ESTUDIANTE' },
      { id: 'sis-sin-plan', decanatoId: 5, carreraId: 10, rol: 'ESTUDIANTE' },
      { id: 'ind-280', decanatoId: 5, carreraId: 11, rol: 'ESTUDIANTE' },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({});
    const { service: push } = makePush();

    const handler = new FanOutComunicadoPublicado(repo, dispRepo, push, makeUow());
    await handler.manejar({
      tipo: 'COMUNICADO_PUBLICADO',
      tx: makeTx(usuarios),
      comunicadoId: 'com-id',
      titulo: 'Plan 17-6',
      autorId: 'autor-1',
      tipoComunicado: 'AVISO_DECANATO',
      decanatoIds: [5],
      pensumIds: [16],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as { usuarioIds: string[] };
    expect(args.usuarioIds).toEqual(['sis-176']);
  });
});

describe('FanOutComunicadoRechazado', () => {
  it('inserta una sola notificación al autor con el motivo y rolDestino COMUNICADOR', async () => {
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
      rolDestino: Role | null;
    };
    expect(args.usuarioIds).toEqual(['autor-1']);
    expect(args.tipo).toBe('COMUNICADO_RECHAZADO');
    expect(args.cuerpo).toBe('ajusta el título');
    expect(args.rolDestino).toBe('COMUNICADOR');
  });

  it('envía push solo a los dispositivos del autor con rol_destino COMUNICADOR', async () => {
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
      title: 'Tu comunicado necesita un ajuste',
      body: 'ajusta el título',
      data: {
        tipo: 'COMUNICADO_RECHAZADO',
        referencia_id: 'com-id',
        rol_destino: 'COMUNICADOR',
      },
    });
  });
});

describe('FanOutNotaPublicada', () => {
  it('asigna rolDestino ESTUDIANTE y referencia_id en push', async () => {
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({ 'est-1': ['tok-est'] });
    const { enviar, service: push } = makePush();

    const handler = new FanOutNotaPublicada(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'NOTA_PUBLICADA',
      tx: {} as DbTx,
      usuarioId: 'est-1',
      materiaId: 'mat-1',
      materiaNombre: 'Sistemas Distribuidos',
      nota: 19,
      periodo: '2026-3',
    });

    expect(crearMasivo).toHaveBeenCalledWith(expect.anything(), {
      usuarioIds: ['est-1'],
      tipo: 'NOTA_PUBLICADA',
      titulo: 'Ya tienes tu nota de Sistemas Distribuidos',
      cuerpo: 'Tu nota del periodo 2026-3 es 19 de 20',
      referenciaId: 'mat-1',
      rolDestino: 'ESTUDIANTE',
    });

    await job!();
    const mensajes = enviar.mock.calls[0]![0] as PushMensaje[];
    expect(mensajes[0]?.data).toMatchObject({
      tipo: 'NOTA_PUBLICADA',
      referencia_id: 'mat-1',
      materia_id: 'mat-1',
      rol_destino: 'ESTUDIANTE',
    });
  });
});

describe('FanOutEventoOficialCreado', () => {
  it('deduplica usuarios mixtos y calcula rolDestino cuando solo uno de sus perfiles coincide', async () => {
    const usuarios: UsuarioFake[] = [
      { id: 'autor-1', decanatoId: 5, rol: 'COMUNICADOR' },
      // u-solo: un único perfil en decanato 6 -> rolDestino null
      { id: 'u-solo', decanatoId: 6, rol: 'ESTUDIANTE' },
      // u-mixto: profesor dec 5 + estudiante dec 6 -> para evento en dec 6, rolDestino ESTUDIANTE
      { id: 'u-mixto', decanatoId: 5, rol: 'PROFESOR' },
      { id: 'u-mixto', decanatoId: 6, rol: 'ESTUDIANTE' },
      // u-ajeno: solo dec 3 -> no recibe
      { id: 'u-ajeno', decanatoId: 3, rol: 'ESTUDIANTE' },
    ];
    const { crearMasivo, repo } = makeNotifRepo();
    const { repo: dispRepo } = makeDispRepo({
      'u-solo': ['tok-solo'],
      'u-mixto': ['tok-mixto'],
    });
    const { enviar, service: push } = makePush();

    const handler = new FanOutEventoOficialCreado(repo, dispRepo, push, makeUow());
    const job = await handler.manejar({
      tipo: 'EVENTO_OFICIAL_CREADO',
      tx: makeTx(usuarios),
      eventoId: 'evt-1',
      titulo: 'Jornada de Postgrado',
      autorId: 'autor-1',
      decanatoIds: [6],
    });

    const args = crearMasivo.mock.calls[0]![1] as unknown as {
      usuarioIds: string[];
      destinatariosConRol: { usuarioId: string; rolDestino: Role | null }[];
    };
    expect(args.usuarioIds.sort()).toEqual(['u-mixto', 'u-solo']);
    expect(args.destinatariosConRol).toEqual(
      expect.arrayContaining([
        { usuarioId: 'u-solo', rolDestino: null },
        { usuarioId: 'u-mixto', rolDestino: 'ESTUDIANTE' },
      ]),
    );

    await job!();
    const todosMensajes = enviar.mock.calls.flatMap((c) => c[0] as PushMensaje[]);
    expect(todosMensajes).toHaveLength(2);
    expect(todosMensajes.find((m) => m.to === 'tok-solo')?.data).toEqual({
      tipo: 'EVENTO_OFICIAL_CREADO',
      referencia_id: 'evt-1',
    });
    expect(todosMensajes.find((m) => m.to === 'tok-mixto')?.data).toEqual({
      tipo: 'EVENTO_OFICIAL_CREADO',
      referencia_id: 'evt-1',
      rol_destino: 'ESTUDIANTE',
    });
  });
});
