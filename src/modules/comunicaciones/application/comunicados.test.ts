// Tests unitarios de los casos de uso de Comunicados (sin base de datos ni red).
// Los colaboradores se sustituyen por mocks estructurales que cumplen las
// interfaces de puertos (IComunicadoRepository + UnitOfWork): esto aísla la
// lógica pura del caso de uso — "qué recibe, qué delega a quién y qué reglas
// aplica" — sin depender de que haya Supabase arriba.
// fakeTx es un objeto vacío porque los repositorios mock nunca lo tocan.

import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';
import type { AlcanceComunicado, Comunicado } from '../domain/comunicado';
import { CrearComunicado } from './crearComunicado';
import { EditarComunicado } from './editarComunicado';
import { SolicitarRevision } from './solicitarRevision';
import { AprobarComunicado } from './aprobarComunicado';
import { RechazarComunicado } from './rechazarComunicado';
import { PublicarComunicado } from './publicarComunicado';
import { ArchivarComunicado } from './archivarComunicado';
import { DesarchivarComunicado } from './desarchivarComunicado';
import { EliminarComunicado } from './eliminarComunicado';
import { EstadisticasComunicado } from './estadisticasComunicado';
import { ObtenerComunicado } from './obtenerComunicado';
import { ListarComunicados } from './listarComunicados';
import { ConteosComunicados } from './conteosComunicados';

// fakeTx es un objeto vacío: los repositorios mock no lo tocan realmente.
const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  return {
    runAs: async <T>(claims: Record<string, unknown>, fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeComComunicador(sub = 'uuid-com-1', decanato_id: number | null = 5): Claims {
  return { sub, role: 'COMUNICADOR', decanato_id, nombre: 'COM' };
}

function makeAdminClaims(sub = 'uuid-admin', decanato_id = null): Claims {
  return { sub, role: 'ADMIN', decanato_id, nombre: 'Admin' };
}

function makeEstudianteClaims(sub = 'uuid-est', decanato_id = 5): Claims {
  return { sub, role: 'ESTUDIANTE', decanato_id, nombre: 'Estudiante' };
}

function makeLectorClaims(
  role: 'ESTUDIANTE' | 'PROFESOR' | 'PERSONAL' | 'ADMIN_SISTEMA',
  sub = 'uuid-lector',
): Claims {
  const decanato_id = role === 'PERSONAL' || role === 'ADMIN_SISTEMA' ? null : 5;
  return { sub, role, decanato_id, nombre: role };
}

function makeComunicado(overrides: Partial<Comunicado> = {}): Comunicado {
  return {
    id: 'com-id',
    titulo: 't',
    cuerpo: 'c',
    autorId: 'uuid-com-1',
    tipo: 'COMUNICADO',
    decanatoEmisorId: null,
    estado: 'BORRADOR',
    aprobadoPor: null,
    motivoRechazo: null,
    publicadoAt: null,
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

interface RepoCall {
  method: string;
  args: unknown[];
}

const CARRERAS_DECANATO_DEFAULT = new Map<number, number>([
  [7, 4],
  [8, 3],
  [9, 3],
  [10, 5],
  [11, 5],
]);

const PENSUMS_DECANATO_DEFAULT = new Map<
  number,
  { carreraId: number; decanatoId: number }
>([
  [15, { carreraId: 10, decanatoId: 5 }],
  [16, { carreraId: 10, decanatoId: 5 }],
  [11, { carreraId: 8, decanatoId: 3 }],
]);

function makeRepo(
  initial: Comunicado | null = null,
  alcance: AlcanceComunicado[] = [],
  opciones: {
    fallaEliminar?: boolean;
    carrerasDecanatos?: Map<number, number>;
  } = {},
): { repo: IComunicadoRepository; calls: RepoCall[] } {
  const calls: RepoCall[] = [];
  let store: Comunicado | null = initial;
  const carrerasMap = opciones.carrerasDecanatos ?? CARRERAS_DECANATO_DEFAULT;
  const repo: IComunicadoRepository = {
    crear: async (tx, input) => {
      calls.push({ method: 'crear', args: [input] });
      const id = 'com-new';
      const creado = makeComunicado({
        id,
        titulo: input.titulo,
        cuerpo: input.cuerpo,
        autorId: input.autorId,
        tipo: input.tipo,
        decanatoEmisorId: input.decanatoEmisorId,
        programadoPara: input.programadoPara ? new Date(input.programadoPara) : null,
        expiraAt: input.expiraAt ? new Date(input.expiraAt) : null,
        decanatoIds: input.decanatoEmisorId ? [input.decanatoEmisorId] : [],
        carreraIds: [],
        trimestres: [],
      });
      store = creado;
      return creado;
    },
    agregarAudiencias: async (tx, id, decanatoIds) => {
      calls.push({ method: 'agregarAudiencias', args: [id, decanatoIds] });
      if (store && store.id === id) {
        store = { ...store, decanatoIds };
      }
    },
    agregarAudienciaCarreras: async (tx, id, carreraIds) => {
      calls.push({ method: 'agregarAudienciaCarreras', args: [id, carreraIds] });
      if (store && store.id === id) {
        store = { ...store, carreraIds };
      }
    },
    agregarAudienciaPensums: async (tx, id, pensumIds) => {
      calls.push({ method: 'agregarAudienciaPensums', args: [id, pensumIds] });
      if (store && store.id === id) {
        store = { ...store, pensumIds };
      }
    },
    obtenerCarrerasDePensums: async (_tx, pensumIds) => {
      calls.push({ method: 'obtenerCarrerasDePensums', args: [pensumIds] });
      const out = new Map<number, { carreraId: number; decanatoId: number }>();
      for (const [pensumId, info] of PENSUMS_DECANATO_DEFAULT) {
        if (pensumIds.includes(pensumId)) out.set(pensumId, info);
      }
      return out;
    },
    agregarAudienciaTrimestres: async (tx, id, trimestres) => {
      calls.push({ method: 'agregarAudienciaTrimestres', args: [id, trimestres] });
      if (store && store.id === id) {
        store = { ...store, trimestres };
      }
    },
    obtenerDecanatosDeCarreras: async (_tx, carreraIds) => {
      calls.push({ method: 'obtenerDecanatosDeCarreras', args: [carreraIds] });
      const out = new Map<number, number>();
      for (const id of carreraIds) {
        const dec = carrerasMap.get(id);
        if (dec !== undefined) out.set(id, dec);
      }
      return out;
    },
    buscarPorId: async (tx, id) => {
      calls.push({ method: 'buscarPorId', args: [id] });
      return store && store.id === id ? store : null;
    },
    listar: async (tx, filtro) => {
      calls.push({ method: 'listar', args: [filtro] });
      return store ? [store] : [];
    },
    contar: async (_tx, filtro) => {
      calls.push({ method: 'contar', args: [filtro] });
      return store ? 1 : 0;
    },
    contarPorEstado: async (_tx) => {
      calls.push({ method: 'contarPorEstado', args: [] });
      return { BORRADOR: store && store.estado === 'BORRADOR' ? 1 : 0, PENDIENTE: 0, PUBLICADO: 0, ARCHIVADO: 0 };
    },
    archivarVencidos: async (_tx) => {
      calls.push({ method: 'archivarVencidos', args: [] });
      return 0;
    },
    actualizar: async (tx, id, input) => {
      calls.push({ method: 'actualizar', args: [id, input] });
      return store ? ({ ...store, ...input } as Comunicado) : null;
    },
    transicionarEstado: async (tx, id, input) => {
      calls.push({ method: 'transicionarEstado', args: [id, input] });
      return store ? ({ ...store, ...input } as Comunicado) : null;
    },
    marcarEliminado: async (tx, id, eliminadoPor) => {
      calls.push({ method: 'marcarEliminado', args: [id, eliminadoPor] });
      if (opciones.fallaEliminar) return false;
      if (store && store.id === id) {
        store = null;
        return true;
      }
      return false;
    },
    registrarLectura: async (tx, id, userId) => {
      calls.push({ method: 'registrarLectura', args: [id, userId] });
    },
    contarLecturas: async (tx, id) => {
      calls.push({ method: 'contarLecturas', args: [id] });
      return 0;
    },
    marcarInteres: async (tx, id, userId) => {
      calls.push({ method: 'marcarInteres', args: [id, userId] });
    },
    retirarInteres: async (tx, id, userId) => {
      calls.push({ method: 'retirarInteres', args: [id, userId] });
    },
    estaInteresado: async (tx, id, userId) => {
      calls.push({ method: 'estaInteresado', args: [id, userId] });
      return false;
    },
    contarInteresados: async (tx, id) => {
      calls.push({ method: 'contarInteresados', args: [id] });
      return 0;
    },
    obtenerEstadisticas: async (tx, id) => {
      calls.push({ method: 'obtenerEstadisticas', args: [id] });
      return { lecturas: 0, interesados: 0, audiencia: 0 };
    },
    listarAlcanceComunicados: async (_tx, dias) => {
      calls.push({ method: 'listarAlcanceComunicados', args: [dias] });
      return alcance;
    },
    asignarPortada: async (tx, id, imagenPath) => {
      calls.push({ method: 'asignarPortada', args: [id, imagenPath] });
      if (store && store.id === id) {
        store = { ...store, imagenPath } as Comunicado;
      }
      return store;
    },
  };
  return { repo, calls };
}

describe('CrearComunicado', () => {
  it('COMUNICADOR crea a su propio decanato OK', async () => {
    const { repo, calls } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 't',
      cuerpo: 'c',
      decanatoIds: [5],
      categoria: 'OTROS',
    });
    expect(result.id).toBe('com-new');
    expect(calls.some((c) => c.method === 'crear')).toBe(true);
    expect(calls.some((c) => c.method === 'agregarAudiencias')).toBe(true);
  });

  it('COMUNICADOR a otro decanato -> BadRequestError', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 't',
        cuerpo: 'c',
        decanatoIds: [3],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('COMUNICADOR con audiencia vacía (GLOBAL) -> BadRequestError', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 't',
        cuerpo: 'c',
        decanatoIds: [],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('COMUNICADOR con audiencia de varios decanatos -> BadRequestError', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 't',
        cuerpo: 'c',
        decanatoIds: [5, 3],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('ADMIN puede crear GLOBAL (audiencia vacía)', async () => {
    const { repo, calls } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), {
      titulo: 'global',
      cuerpo: 'c',
      decanatoIds: [],
      categoria: 'OTROS',
    });
    expect(calls.some((c) => c.method === 'crear')).toBe(true);
  });

  it('ADMIN puede crear a cualquier decanato', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeAdminClaims(), {
        titulo: 't',
        cuerpo: 'c',
        decanatoIds: [3],
        categoria: 'OTROS',
      }),
    ).resolves.toBeDefined();
  });

  it('COMUNICADOR crea un aviso para su decanato, sin pivot de audiencia', async () => {
    const { repo, calls } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 'Aviso',
      cuerpo: 'c',
      decanatoIds: [5],
      categoria: 'DECANATOS',
      tipo: 'AVISO_DECANATO',
    });

    const crear = calls.find((c) => c.method === 'crear');
    expect((crear?.args[0] as { tipo: string }).tipo).toBe('AVISO_DECANATO');
    expect((crear?.args[0] as { decanatoEmisorId: number }).decanatoEmisorId).toBe(5);
    expect(calls.some((c) => c.method === 'agregarAudiencias')).toBe(false);
    expect(result.tipo).toBe('AVISO_DECANATO');
    expect(result.decanatoEmisorId).toBe(5);
    expect(result.decanatoIds).toEqual([5]);
  });

  it('ADMIN no puede emitir avisos de decanato', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeAdminClaims(), {
        titulo: 'Aviso',
        cuerpo: 'c',
        decanatoIds: [3],
        categoria: 'DECANATOS',
        tipo: 'AVISO_DECANATO',
      }),
    ).rejects.toThrow(ForbiddenError);
  });

  it('COMUNICADOR sin decanato no puede emitir aviso', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', null), {
        titulo: 'Aviso',
        cuerpo: 'c',
        decanatoIds: [],
        categoria: 'DECANATOS',
        tipo: 'AVISO_DECANATO',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('un aviso no admite programación ni caducidad personalizada', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 'Aviso',
        cuerpo: 'c',
        decanatoIds: [5],
        categoria: 'DECANATOS',
        tipo: 'AVISO_DECANATO',
        programadoPara: '2026-12-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestError);
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 'Aviso',
        cuerpo: 'c',
        decanatoIds: [5],
        categoria: 'DECANATOS',
        tipo: 'AVISO_DECANATO',
        expiraAt: '2027-01-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it.each(['ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const)(
    '%s -> ForbiddenError',
    async (rol) => {
      const { repo } = makeRepo();
      const uc = new CrearComunicado(repo, makeUnitOfWork());
      await expect(
        uc.ejecutar(makeLectorClaims(rol), {
          titulo: 't',
          cuerpo: 'c',
          decanatoIds: [5],
          categoria: 'OTROS',
        }),
      ).rejects.toThrow(ForbiddenError);
    },
  );
});

describe('EditarComunicado', () => {
  it('COMUNICADOR edita su propio BORRADOR OK', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR', decanatoIds: [5] }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { titulo: 'nuevo' });
    expect(calls.some((c) => c.method === 'actualizar')).toBe(true);
  });

  it('COMUNICADOR edita en PENDIENTE -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'PENDIENTE' }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { titulo: 'x' }),
    ).rejects.toThrow(BadRequestError);
  });

  it('COMUNICADOR edita en ARCHIVADO -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'ARCHIVADO' }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { titulo: 'x' }),
    ).rejects.toThrow(BadRequestError);
  });

  it('COMUNICADOR edita comunicado ajeno -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'BORRADOR' }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { titulo: 'x' }),
    ).rejects.toThrow(ForbiddenError);
  });

  it('ADMIN edita cualquier comunicado', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'BORRADOR' }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), 'com-id', { titulo: 'x' });
    expect(calls.some((c) => c.method === 'actualizar')).toBe(true);
  });

  it('COMUNICADOR cambia audiencia a otro decanato -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR', decanatoIds: [5] }));
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { decanatoIds: [3] }),
    ).rejects.toThrow(BadRequestError);
  });

  it('edita un aviso sin tocar emisor, programación ni caducidad', async () => {
    const { repo, calls } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
        decanatoIds: [5],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {
      titulo: 'Actualizado',
      decanatoIds: [5],
    });

    const call = calls.find((c) => c.method === 'actualizar');
    expect((call?.args[1] as { decanatoIds?: number[] }).decanatoIds).toBeUndefined();
    expect((call?.args[1] as { expiraAt?: string }).expiraAt).toBeUndefined();
  });

  it('no permite cambiar el decanato emisor de un aviso', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
        decanatoIds: [5],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', { decanatoIds: [3] }),
    ).rejects.toThrow(BadRequestError);
  });

  it('no permite programar ni extender la caducidad de un aviso', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
        decanatoIds: [5],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {
        expiraAt: '2027-01-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('Limpia motivoRechazo al editar un borrador devuelto', async () => {
    const { repo, calls } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        estado: 'BORRADOR',
        motivoRechazo: 'Falta adjunto',
        decanatoIds: [5],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {
      titulo: 'Corregido',
    });
    const call = calls.find((c) => c.method === 'actualizar');
    expect(call).toBeDefined();
    expect((call!.args[1] as { motivoRechazo?: string | null }).motivoRechazo).toBeNull();
    expect(result.estado).toBe('BORRADOR');
    expect(result.motivoRechazo).toBeNull();
  });

  it('ADMIN no puede editar un aviso de decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PUBLICADO',
        decanatoIds: [5],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeAdminClaims(), 'com-id', { titulo: 'Intento admin' }),
    ).rejects.toThrow(ForbiddenError);
  });

  it('No existe -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new EditarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador(), 'com-missing', { titulo: 'x' }),
    ).rejects.toThrow(NotFoundError);
  });
});

describe('SolicitarRevision', () => {
  it('Autor pasa de BORRADOR a PENDIENTE y limpia motivo de rechazo', async () => {
    const { repo, calls } = makeRepo(
      makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR', motivoRechazo: 'rechazo previo' }),
    );
    const uc = new SolicitarRevision(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    const call = calls.find((c) => c.method === 'transicionarEstado');
    expect(call).toBeDefined();
    expect(result.estado).toBe('PENDIENTE');
  });

  it('un aviso no se envía a revisión', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
      }),
    );
    const uc = new SolicitarRevision(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(
      BadRequestError,
    );
  });

  it('Otro autor -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'BORRADOR' }));
    const uc = new SolicitarRevision(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('Estado != BORRADOR -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'PUBLICADO' }));
    const uc = new SolicitarRevision(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(BadRequestError);
  });
});

describe('AprobarComunicado', () => {
  it('ADMIN aprueba PENDIENTE -> PUBLICADO con aprobadoPor y publicadoAt', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'PENDIENTE' }));
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id', {});
    expect(result.estado).toBe('PUBLICADO');
    const call = calls.find((c) => c.method === 'transicionarEstado');
    expect(call).toBeDefined();
  });

  it('COMUNICADOR -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'PENDIENTE' }));
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador(), 'com-id', {})).rejects.toThrow(ForbiddenError);
  });

  it('ADMIN aprueba en BORRADOR -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id', {})).rejects.toThrow(BadRequestError);
  });

  it('un aviso nunca se aprueba', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PENDIENTE',
      }),
    );
    const uc = new AprobarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id', {})).rejects.toThrow(BadRequestError);
  });
});

describe('RechazarComunicado', () => {
  it('ADMIN rechaza PENDIENTE -> BORRADOR con motivo', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'PENDIENTE' }));
    const uc = new RechazarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims(), 'com-id', { motivo: 'no cumple' });
    expect(result.estado).toBe('BORRADOR');
    expect(result.motivoRechazo).toBe('no cumple');
  });

  it('COMUNICADOR -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'PENDIENTE' }));
    const uc = new RechazarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador(), 'com-id', { motivo: 'x' }),
    ).rejects.toThrow(ForbiddenError);
  });

  it('ADMIN rechaza en BORRADOR -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new RechazarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeAdminClaims(), 'com-id', { motivo: 'x' }),
    ).rejects.toThrow(BadRequestError);
  });

  it('un aviso nunca se rechaza', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PENDIENTE',
      }),
    );
    const uc = new RechazarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeAdminClaims(), 'com-id', { motivo: 'x' }),
    ).rejects.toThrow(BadRequestError);
  });
});

describe('PublicarComunicado', () => {
  it('ADMIN publica BORRADOR directo -> PUBLICADO', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id', {});
    expect(result.estado).toBe('PUBLICADO');
    expect(result.aprobadoPor).toBe('uuid-a');
  });

  it('COMUNICADOR -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador(), 'com-id', {})).rejects.toThrow(ForbiddenError);
  });

  it('ADMIN publica en PENDIENTE -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'PENDIENTE' }));
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id', {})).rejects.toThrow(BadRequestError);
  });

  it('el autor COMUNICADOR publica su aviso directo, sin aprobador y con 14 días', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-20T12:00:00.000Z'));
    const { repo, calls } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
        decanatoIds: [5],
      }),
    );
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {});

    const transicion = calls.find((c) => c.method === 'transicionarEstado');
    expect(transicion?.args[1]).toMatchObject({
      estado: 'PUBLICADO',
      aprobadoPor: null,
      programadoPara: null,
      expiraAt: '2026-12-04T12:00:00.000Z',
    });
    expect(result.estado).toBe('PUBLICADO');
    vi.useRealTimers();
  });

  it('el ADMIN no publica un aviso', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
      }),
    );
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id', {})).rejects.toThrow(
      ForbiddenError,
    );
  });

  it('un COMUNICADOR no publica el aviso de otro ni con emisor distinto', async () => {
    const ajeno = makeRepo(
      makeComunicado({
        autorId: 'uuid-other',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
      }),
    );
    await expect(
      new PublicarComunicado(ajeno.repo, makeUnitOfWork()).ejecutar(
        makeComComunicador('uuid-c', 5),
        'com-id',
        {},
      ),
    ).rejects.toThrow(ForbiddenError);

    const emisorAjeno = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 3,
        estado: 'BORRADOR',
      }),
    );
    await expect(
      new PublicarComunicado(emisorAjeno.repo, makeUnitOfWork()).ejecutar(
        makeComComunicador('uuid-c', 5),
        'com-id',
        {},
      ),
    ).rejects.toThrow(ForbiddenError);
  });

  it('un aviso no admite programación ni caducidad al publicar', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'BORRADOR',
      }),
    );
    const uc = new PublicarComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {
        programadoPara: '2026-12-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestError);
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id', {
        expiraAt: '2027-01-01T00:00:00.000Z',
      }),
    ).rejects.toThrow(BadRequestError);
  });
});

describe('ArchivarComunicado', () => {
  it('Autor archiva su PUBLICADO', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'PUBLICADO' }));
    const uc = new ArchivarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    expect(result.estado).toBe('ARCHIVADO');
    expect(calls.some((c) => c.method === 'transicionarEstado')).toBe(true);
  });

  it('ADMIN archiva cualquier PUBLICADO', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'PUBLICADO' }));
    const uc = new ArchivarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims(), 'com-id');
    expect(result.estado).toBe('ARCHIVADO');
  });

  it('COMUNICADOR archiva comunicado ajeno -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'PUBLICADO' }));
    const uc = new ArchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('Archivar en BORRADOR -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR' }));
    const uc = new ArchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(BadRequestError);
  });

  it('ADMIN no puede archivar un aviso de decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PUBLICADO',
      }),
    );
    const uc = new ArchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id')).rejects.toThrow(ForbiddenError);
  });
});

describe('DesarchivarComunicado', () => {
  it('Autor desarchiva su ARCHIVADO -> BORRADOR y limpia metadatos publicados', async () => {
    const { repo, calls } = makeRepo(
      makeComunicado({ autorId: 'uuid-c', estado: 'ARCHIVADO', aprobadoPor: 'uuid-a', publicadoAt: new Date() }),
    );
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    expect(result.estado).toBe('BORRADOR');
    expect(result.aprobadoPor).toBeNull();
    expect(result.publicadoAt).toBeNull();
    const call = calls.find((c) => c.method === 'transicionarEstado');
    expect(call).toBeDefined();
    expect((call!.args[1] as Record<string, unknown>).estado).toBe('BORRADOR');
  });

  it('ADMIN desarchiva cualquier ARCHIVADO', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'ARCHIVADO' }));
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims(), 'com-id');
    expect(result.estado).toBe('BORRADOR');
  });

  it('ADMIN no puede desarchivar un aviso de decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'ARCHIVADO',
      }),
    );
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('COMUNICADOR desarchiva comunicado ajeno -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'ARCHIVADO' }));
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('Desarchivar un BORRADOR -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR' }));
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(BadRequestError);
  });

  it('Desarchivar un PUBLICADO -> BadRequestError', async () => {
    const { repo } = makeRepo(makeComunicado({ estado: 'PUBLICADO' }));
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id')).rejects.toThrow(BadRequestError);
  });

  it('No existe -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new DesarchivarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-missing')).rejects.toThrow(NotFoundError);
  });
});

describe('EliminarComunicado', () => {
  it('Autor elimina su BORRADOR (borrado lógico) y delega el usuario que elimina', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR' }));
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).resolves.toBeUndefined();
    const call = calls.find((c) => c.method === 'marcarEliminado');
    expect(call).toBeDefined();
    expect(call!.args).toEqual(['com-id', 'uuid-c']);
  });

  it('ADMIN elimina cualquier comunicado, en cualquier estado', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'PUBLICADO' }));
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id');
    expect(calls.some((c) => c.method === 'marcarEliminado')).toBe(true);
  });

  it('ADMIN no puede eliminar un aviso de decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PUBLICADO',
      }),
    );
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('COMUNICADOR ajeno -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'BORRADOR' }));
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it.each(['ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const)(
    '%s -> ForbiddenError',
    async (rol) => {
      const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-lector', estado: 'BORRADOR' }));
      const uc = new EliminarComunicado(repo, makeUnitOfWork());
      await expect(uc.ejecutar(makeLectorClaims(rol), 'com-id')).rejects.toThrow(ForbiddenError);
    },
  );

  it('No existe -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-missing')).rejects.toThrow(NotFoundError);
  });

  it('RLS no deja marcar (0 filas) -> NotFoundError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c' }), [], { fallaEliminar: true });
    const uc = new EliminarComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id')).rejects.toThrow(
      NotFoundError,
    );
  });
});

describe('EstadisticasComunicado', () => {
  it('Autor ve lecturas', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c' }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    expect(result).toEqual({ lecturas: 0, interesados: 0, audiencia: 0 });
  });

  it('ADMIN ve lecturas', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other' }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id')).resolves.toEqual({
      lecturas: 0,
      interesados: 0,
      audiencia: 0,
    });
  });

  it('ADMIN no puede ver estadísticas de un aviso de decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        decanatoIds: [5],
      }),
    );
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  // Política del panel del comunicador: quien gestiona el decanato mide sus
  // comunicados. Audiencia [5] + comunicador del decanato 5 = permitido.
  it('COMUNICADOR del decanato de la audiencia ve lecturas de un ajeno', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', decanatoIds: [5] }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id'),
    ).resolves.toEqual({ lecturas: 0, interesados: 0, audiencia: 0 });
  });

  it('Audiencia global ([]): cualquier COMUNICADOR ve lecturas', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', decanatoIds: [] }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', null), 'com-id'),
    ).resolves.toEqual({ lecturas: 0, interesados: 0, audiencia: 0 });
  });

  it('COMUNICADOR de otro decanato -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other', decanatoIds: [5] }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador('uuid-c', 7), 'com-id')).rejects.toThrow(
      ForbiddenError,
    );
  });

  it('Estudiante -> ForbiddenError', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-other' }));
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeEstudianteClaims(), 'com-id')).rejects.toThrow(ForbiddenError);
  });

  it('No existe -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new EstadisticasComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims(), 'com-missing')).rejects.toThrow(NotFoundError);
  });
});

describe('ObtenerComunicado', () => {
  it('Autor obtiene su comunicado sin registrar lectura', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR' }));
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    expect(calls.some((c) => c.method === 'registrarLectura')).toBe(false);
  });

  it('No autor registra lectura y recibe el comunicado', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-other', estado: 'PUBLICADO' }));
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador('uuid-c', 5), 'com-id');
    expect(result.id).toBe('com-id');
    expect(calls.some((c) => c.method === 'registrarLectura')).toBe(true);
  });

  it('No autor (incluido ADMIN) no puede obtener un BORRADOR ajeno -> NotFoundError', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'BORRADOR' }));
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id')).rejects.toThrow(NotFoundError);
    expect(calls.some((c) => c.method === 'registrarLectura')).toBe(false);
  });

  it('ADMIN obtiene un PENDIENTE ajeno', async () => {
    const { repo } = makeRepo(makeComunicado({ autorId: 'uuid-c', estado: 'PENDIENTE' }));
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id');
    expect(result.id).toBe('com-id');
    expect(result.estado).toBe('PENDIENTE');
  });

  it('ADMIN no puede obtener un aviso de decanato -> NotFoundError', async () => {
    const { repo, calls } = makeRepo(
      makeComunicado({
        autorId: 'uuid-c',
        tipo: 'AVISO_DECANATO',
        decanatoEmisorId: 5,
        estado: 'PUBLICADO',
      }),
    );
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeAdminClaims('uuid-a'), 'com-id')).rejects.toThrow(NotFoundError);
    expect(calls.some((c) => c.method === 'registrarLectura')).toBe(false);
  });

  it('No existe -> NotFoundError', async () => {
    const { repo } = makeRepo(null);
    const uc = new ObtenerComunicado(repo, makeUnitOfWork());
    await expect(uc.ejecutar(makeComComunicador(), 'com-missing')).rejects.toThrow(NotFoundError);
  });
});

describe('ListarComunicados', () => {
  it('delega al repo con los filtros recibidos (items + total con el mismo filtro)', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ estado: 'PUBLICADO' }));
    const uc = new ListarComunicados(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador(), { estado: 'PUBLICADO', limit: 10, offset: 0 });
    expect(result.total).toBe(1);
    expect(result.items.length).toBe(1);
    expect(calls[0]?.method).toBe('listar');
    expect(calls.some((c) => c.method === 'contar' && (c.args[0] as { estado?: string }).estado === 'PUBLICADO')).toBe(true);
  });

  it('sin filtro de estado, delega con filtro parcial', async () => {
    const { repo, calls } = makeRepo();
    const uc = new ListarComunicados(repo, makeUnitOfWork());
    const result = await uc.ejecutar(makeComComunicador(), { limit: 5, offset: 0 });
    expect(calls[0]?.method).toBe('listar');
    expect(result.items.length).toBe(0);
    expect(result.total).toBe(0);
  });

  it('propaga decanatoId a listar y contar (filtro del ADMIN en gestión)', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ decanatoIds: [3] }));
    const uc = new ListarComunicados(repo, makeUnitOfWork());
    await uc.ejecutar(makeAdminClaims(), { decanatoId: 3, limit: 10, offset: 0 });
    const listar = calls.find((c) => c.method === 'listar');
    const contar = calls.find((c) => c.method === 'contar');
    expect((listar!.args[0] as { decanatoId?: number }).decanatoId).toBe(3);
    expect((contar!.args[0] as { decanatoId?: number }).decanatoId).toBe(3);
  });

  it('propaga autorId a listar y contar (última publicación del Home)', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ estado: 'PUBLICADO' }));
    const uc = new ListarComunicados(repo, makeUnitOfWork());
    await uc.ejecutar(makeComComunicador(), {
      estado: 'PUBLICADO',
      autorId: 'uuid-autor',
      limit: 1,
      offset: 0,
    });
    const listar = calls.find((c) => c.method === 'listar');
    const contar = calls.find((c) => c.method === 'contar');
    expect((listar!.args[0] as { autorId?: string }).autorId).toBe('uuid-autor');
    expect((contar!.args[0] as { autorId?: string }).autorId).toBe('uuid-autor');
  });

  it('el ADMIN excluye avisos en feed y en consola; el COMUNICADOR no', async () => {
    const { repo, calls } = makeRepo();
    const uc = new ListarComunicados(repo, makeUnitOfWork());

    await uc.ejecutar(makeAdminClaims(), { limit: 10, offset: 0 });
    const feed = calls.find((c) => c.method === 'listar');
    expect((feed!.args[0] as { excluirAvisos?: boolean }).excluirAvisos).toBe(true);

    calls.length = 0;
    await uc.ejecutar(makeAdminClaims(), { gestion: true, limit: 10, offset: 0 });
    const consola = calls.find((c) => c.method === 'listar');
    expect((consola!.args[0] as { excluirAvisos?: boolean }).excluirAvisos).toBe(true);

    calls.length = 0;
    await uc.ejecutar(makeComComunicador('uuid-c', 5), { gestion: true, limit: 10, offset: 0 });
    const consolaCom = calls.find((c) => c.method === 'listar');
    expect((consolaCom!.args[0] as { excluirAvisos?: boolean }).excluirAvisos).toBeUndefined();
  });

  it('gestion=true acota al COMUNICADOR a su decanato y no toca al ADMIN', async () => {
    const { repo, calls } = makeRepo();
    const uc = new ListarComunicados(repo, makeUnitOfWork());

    await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      gestion: true,
      limit: 10,
      offset: 0,
    });
    const listar = calls.find((c) => c.method === 'listar');
    expect((listar!.args[0] as { gestion?: { autorId: string; decanatoId: number | null } }).gestion)
      .toEqual({ autorId: 'uuid-c', decanatoId: 5 });

    calls.length = 0;
    await uc.ejecutar(makeAdminClaims(), { gestion: true, limit: 10, offset: 0 });
    const listarAdmin = calls.find((c) => c.method === 'listar');
    expect(
      (listarAdmin!.args[0] as { gestion?: { autorId: string; decanatoId: number | null } }).gestion,
    ).toBeUndefined();
  });
});

describe('ConteosComunicados', () => {
  it('devuelve conteos por estado y un resumen vacío de alcance', async () => {
    const { repo, calls } = makeRepo(makeComunicado({ estado: 'BORRADOR' }));
    const uc = new ConteosComunicados(repo, makeUnitOfWork());
    const conteos = await uc.ejecutar(makeComComunicador());
    expect(conteos.BORRADOR).toBe(1);
    expect(conteos.PENDIENTE).toBe(0);
    expect(conteos.tasaLecturaPromedio30d).toBeNull();
    expect(conteos.publicacionesAnalizadas).toBe(0);
    expect(conteos.recientes).toEqual([]);
    expect(calls.some((c) => c.method === 'contarPorEstado')).toBe(true);
    expect(
      calls.some(
        (c) => c.method === 'listarAlcanceComunicados' && c.args[0] === 30,
      ),
    ).toBe(true);
  });

  it('calcula la tasa promedio, excluye audiencia cero y ordena recientes', async () => {
    const alcance: AlcanceComunicado[] = [
      {
        id: 'a',
        titulo: 'A',
        publicadoAt: new Date('2026-11-10T12:00:00Z'),
        lecturas: 42,
        audiencia: 60,
      },
      {
        id: 'b',
        titulo: 'B',
        publicadoAt: new Date('2026-11-11T12:00:00Z'),
        lecturas: 3,
        audiencia: 0,
      },
      {
        id: 'c',
        titulo: 'C',
        publicadoAt: new Date('2026-11-12T12:00:00Z'),
        lecturas: 5,
        audiencia: 10,
      },
    ];
    const { repo } = makeRepo(null, alcance);
    const uc = new ConteosComunicados(repo, makeUnitOfWork());

    const conteos = await uc.ejecutar(makeComComunicador());

    // (70 + 50) / 2: la publicación con audiencia 0 no entra al promedio.
    expect(conteos.tasaLecturaPromedio30d).toBe(60);
    expect(conteos.publicacionesAnalizadas).toBe(2);
    expect(conteos.recientes.map((r) => r.id)).toEqual(['c', 'b', 'a']);
    expect(conteos.recientes[0]).toMatchObject({
      lecturas: 5,
      audiencia: 10,
      tasa: 50,
    });
    expect(conteos.recientes[1]?.tasa).toBeNull();
  });
});

describe('Segmentación en 3 niveles (Decanato → Carrera → Trimestre/Egresado)', () => {
  it('COMUNICADOR puede segmentar por carreras de su decanato y trimestres, deduplicando valores', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    const res = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 'Tesis Ingeniería',
      cuerpo: 'cuerpo',
      decanatoIds: [5],
      carreraIds: [10, 10],
      trimestres: ['12', 'EGRESADO', '12'],
      categoria: 'DECANATOS',
    });

    expect(res.decanatoIds).toEqual([5]);
    expect(res.carreraIds).toEqual([10]);
    expect(res.trimestres).toEqual(['12', 'EGRESADO']);
  });

  it('AVISO_DECANATO admite carreras del decanato emisor y filtro de egresados', async () => {
    const { repo, calls } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    const res = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 'Aviso Sistemas',
      cuerpo: 'cuerpo',
      decanatoIds: [5],
      carreraIds: [10],
      trimestres: ['EGRESADO'],
      categoria: 'DECANATOS',
      tipo: 'AVISO_DECANATO',
    });

    expect(calls.some((c) => c.method === 'agregarAudiencias')).toBe(false);
    expect(res.carreraIds).toEqual([10]);
    expect(res.trimestres).toEqual(['EGRESADO']);
  });

  it('ADMIN puede segmentar un comunicado GLOBAL solo a egresados sin elegir carreras', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    const res = await uc.ejecutar(makeAdminClaims(), {
      titulo: 'Encuentro de Egresados',
      cuerpo: 'cuerpo',
      decanatoIds: [],
      carreraIds: [],
      trimestres: ['EGRESADO'],
      categoria: 'PROMOCIONES_GRADO',
    });

    expect(res.decanatoIds).toEqual([]);
    expect(res.carreraIds).toEqual([]);
    expect(res.trimestres).toEqual(['EGRESADO']);
  });

  it('rechaza seleccionar carreras si el comunicado es GLOBAL (sin decanatos)', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeAdminClaims(), {
        titulo: 'Invalido',
        cuerpo: 'cuerpo',
        decanatoIds: [],
        carreraIds: [10],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('rechaza carreras de otro decanato o carreras inexistentes', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 'Ajena',
        cuerpo: 'cuerpo',
        decanatoIds: [5],
        carreraIds: [8], // Administración pertenece al decanato 3
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);

    await expect(
      uc.ejecutar(makeAdminClaims(), {
        titulo: 'Inexistente',
        cuerpo: 'cuerpo',
        decanatoIds: [5],
        carreraIds: [999],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('EditarComunicado valida coherencia si cambian decanatoIds dejando carreras huérfanas', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        id: 'com-seg',
        estado: 'BORRADOR',
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12'],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeAdminClaims(), 'com-seg', {
        decanatoIds: [3],
      }),
    ).rejects.toThrow(BadRequestError);

    const ok = await uc.ejecutar(makeAdminClaims(), 'com-seg', {
      decanatoIds: [3],
      carreraIds: [8],
      trimestres: ['6'],
    });
    expect(ok.decanatoIds).toEqual([3]);
    expect(ok.carreraIds).toEqual([8]);
    expect(ok.trimestres).toEqual(['6']);
  });
});

describe('Segmentación por pensum (plan de estudios)', () => {
  it('COMUNICADOR puede segmentar por un plan de su decanato sin elegir carrera', async () => {
    const { repo, calls } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    const res = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 'Plan nuevo de Sistemas',
      cuerpo: 'cuerpo',
      decanatoIds: [5],
      pensumIds: [16, 16],
      categoria: 'DECANATOS',
    });

    expect(res.pensumIds).toEqual([16]);
    expect(calls.some((c) => c.method === 'agregarAudienciaPensums')).toBe(true);
  });

  it('rechaza planes de otro decanato o inexistentes', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 'Plan ajeno',
        cuerpo: 'cuerpo',
        decanatoIds: [5],
        pensumIds: [11], // Administración pertenece al decanato 3
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);

    await expect(
      uc.ejecutar(makeAdminClaims(), {
        titulo: 'Plan inexistente',
        cuerpo: 'cuerpo',
        decanatoIds: [5],
        pensumIds: [999],
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);
  });

  it('rechaza planes que no pertenecen a las carreras elegidas', async () => {
    const { repo } = makeRepo();
    const uc = new CrearComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeComComunicador('uuid-c', 5), {
        titulo: 'Combinación imposible',
        cuerpo: 'cuerpo',
        decanatoIds: [5],
        carreraIds: [11], // Industrial
        pensumIds: [16], // Sistemas 17-6
        categoria: 'OTROS',
      }),
    ).rejects.toThrow(BadRequestError);

    const ok = await uc.ejecutar(makeComComunicador('uuid-c', 5), {
      titulo: 'Combinación válida',
      cuerpo: 'cuerpo',
      decanatoIds: [5],
      carreraIds: [10],
      pensumIds: [16],
      categoria: 'OTROS',
    });
    expect(ok.carreraIds).toEqual([10]);
    expect(ok.pensumIds).toEqual([16]);
  });

  it('EditarComunicado valida pensums huérfanos al cambiar carreras', async () => {
    const { repo } = makeRepo(
      makeComunicado({
        id: 'com-pensum',
        estado: 'BORRADOR',
        decanatoIds: [5],
        carreraIds: [10],
        pensumIds: [16],
      }),
    );
    const uc = new EditarComunicado(repo, makeUnitOfWork());

    await expect(
      uc.ejecutar(makeAdminClaims(), 'com-pensum', { carreraIds: [11] }),
    ).rejects.toThrow(BadRequestError);

    const ok = await uc.ejecutar(makeAdminClaims(), 'com-pensum', {
      carreraIds: [11],
      pensumIds: [],
    });
    expect(ok.pensumIds).toEqual([]);
  });
});
