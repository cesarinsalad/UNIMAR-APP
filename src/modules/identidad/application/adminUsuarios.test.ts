import { describe, expect, it, vi } from 'vitest';
import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../../../shared/errors';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { Role } from '../../../shared/security/rbac';
import {
  validarAsignacionRolDecanato,
  validarPerfilesAsignacion,
} from '../domain/administracion';
import type { IAdminUsuariosRepository, PerfilUsuario, UsuarioAdmin } from '../domain/ports';
import { ActualizarUsuarioAdmin } from './actualizarUsuarioAdmin';
import { CrearUsuarioAdmin } from './crearUsuarioAdmin';
import { ListarUsuariosAdmin } from './listarUsuariosAdmin';
import { ObtenerResumenRoles } from './obtenerResumenRoles';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  const calls: { claims: Claims }[] = [];
  return {
    runAs: async <T>(claims: Claims, fn: (tx: DbTx) => Promise<T>) => {
      calls.push({ claims });
      return fn(fakeTx);
    },
    _calls: calls,
  } as unknown as UnitOfWork & { _calls: typeof calls };
}

function makeClaims(role: Role = 'ADMIN_SISTEMA', sub = 'uuid-sys'): Claims {
  const sinDecanato = role === 'ADMIN' || role === 'ADMIN_SISTEMA' || role === 'PERSONAL';
  return { sub, role, decanato_id: sinDecanato ? null : 5, nombre: 'Usuario Test' };
}

function makePerfil(
  rol: Role = 'ESTUDIANTE',
  decanatoId: number | null = 5,
  esPrincipal = true,
): PerfilUsuario {
  return {
    id: `perf-${rol}`,
    rol,
    decanatoId,
    decanatoNombre: decanatoId === 5 ? 'Ingeniería y Afines' : null,
    carreraId: null,
    trimestre: null,
    esEgresado: false,
    esPrincipal,
  };
}

function makeUsuarioAdmin(overrides: Partial<UsuarioAdmin> = {}): UsuarioAdmin {
  const rol = overrides.rol ?? 'ESTUDIANTE';
  const decanatoId =
    overrides.decanatoId !== undefined ? overrides.decanatoId : rol === 'ESTUDIANTE' ? 5 : null;
  return {
    id: 'uuid-user-1',
    cedula: '30065516',
    nombre: 'César García',
    email: 'cgarcia@unimar.edu.ve',
    rol,
    decanatoId,
    decanatoNombre: decanatoId === 5 ? 'Ingeniería y Afines' : null,
    perfiles: overrides.perfiles ?? [makePerfil(rol, decanatoId, true)],
    createdAt: '2026-11-21T12:00:00.000Z',
    ...overrides,
  };
}

function makeRepo(overrides: Partial<IAdminUsuariosRepository> = {}): IAdminUsuariosRepository {
  return {
    listarUsuarios: vi.fn(async () => ({ items: [], total: 0 })),
    contarPorRol: vi.fn(async () => []),
    contarTotalUsuarios: vi.fn(async () => 0),
    obtenerUsuarioPorId: vi.fn(async () => null),
    crearUsuario: vi.fn(async () => makeUsuarioAdmin()),
    actualizarUsuario: vi.fn(async () => makeUsuarioAdmin()),
    contarUsuariosPorRol: vi.fn(async () => 2),
    existeDecanato: vi.fn(async () => true),
    ...overrides,
  };
}

const ROLES_NO_ADMIN_SISTEMA: readonly Role[] = [
  'ESTUDIANTE',
  'PROFESOR',
  'PERSONAL',
  'COMUNICADOR',
  'ADMIN',
];

describe('validarAsignacionRolDecanato', () => {
  it.each(['ESTUDIANTE', 'PROFESOR', 'COMUNICADOR'] as const)(
    '%s exige decanatoId no nulo',
    (rol) => {
      expect(() => validarAsignacionRolDecanato(rol, 5)).not.toThrow();
      expect(() => validarAsignacionRolDecanato(rol, null)).toThrow(BadRequestError);
    },
  );

  it.each(['PERSONAL', 'ADMIN', 'ADMIN_SISTEMA'] as const)(
    '%s rechaza decanatoId distinto de null',
    (rol) => {
      expect(() => validarAsignacionRolDecanato(rol, null)).not.toThrow();
      expect(() => validarAsignacionRolDecanato(rol, 5)).toThrow(BadRequestError);
    },
  );
});

describe('validarPerfilesAsignacion', () => {
  it('acepta combinación libre de roles excepto ADMIN_SISTEMA', () => {
    expect(() =>
      validarPerfilesAsignacion([
        { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
        { rol: 'PROFESOR', decanatoId: 5, esPrincipal: false },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
        { rol: 'PERSONAL', decanatoId: null, esPrincipal: false },
      ]),
    ).not.toThrow();
  });

  it('rechaza perfiles vacíos, duplicados, sin principal único o combinar ADMIN_SISTEMA', () => {
    expect(() => validarPerfilesAsignacion([])).toThrow(BadRequestError);
    expect(() =>
      validarPerfilesAsignacion([
        { rol: 'PROFESOR', decanatoId: 5, esPrincipal: true },
        { rol: 'PROFESOR', decanatoId: 3, esPrincipal: false },
      ]),
    ).toThrow(BadRequestError);
    expect(() =>
      validarPerfilesAsignacion([
        { rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true },
        { rol: 'ESTUDIANTE', decanatoId: 5, esPrincipal: false },
      ]),
    ).toThrow(BadRequestError);
    expect(() =>
      validarPerfilesAsignacion([
        { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: false },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
      ]),
    ).toThrow(BadRequestError);
  });
});

describe('ListarUsuariosAdmin', () => {
  it('permite a ADMIN_SISTEMA listar bajo uow.runAs con los filtros indicados', async () => {
    const uow = makeUnitOfWork();
    const esperado = { items: [makeUsuarioAdmin()], total: 1 };
    const listarUsuarios = vi.fn(async () => esperado);
    const repo = makeRepo({ listarUsuarios });

    const uc = new ListarUsuariosAdmin(repo, uow);
    const claims = makeClaims('ADMIN_SISTEMA');
    const filtro = { q: 'César', rol: 'ESTUDIANTE' as const, decanatoId: 5, limit: 20, offset: 0 };

    const res = await uc.ejecutar(claims, filtro);

    expect(res).toEqual(esperado);
    expect(uow._calls).toEqual([{ claims }]);
    expect(listarUsuarios).toHaveBeenCalledWith(fakeTx, filtro);
  });

  it.each(ROLES_NO_ADMIN_SISTEMA)(
    'rechaza a %s con ForbiddenError sin abrir transacción',
    async (rol) => {
      const uow = makeUnitOfWork();
      const repo = makeRepo();
      const uc = new ListarUsuariosAdmin(repo, uow);

      await expect(uc.ejecutar(makeClaims(rol), { limit: 20, offset: 0 })).rejects.toThrow(
        ForbiddenError,
      );
      expect(uow._calls).toHaveLength(0);
      expect(repo.listarUsuarios).not.toHaveBeenCalled();
    },
  );
});

describe('ObtenerResumenRoles', () => {
  it('devuelve totalUsuarios de personas únicas (no suma de porRol) bajo uow.runAs', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo({
      contarTotalUsuarios: vi.fn(async () => 86),
      contarPorRol: vi.fn(async () => [
        { rol: 'ESTUDIANTE' as const, total: 84 },
        { rol: 'PROFESOR' as const, total: 3 },
        { rol: 'COMUNICADOR' as const, total: 2 },
        { rol: 'ADMIN' as const, total: 1 },
        { rol: 'ADMIN_SISTEMA' as const, total: 1 },
      ]),
    });

    const uc = new ObtenerResumenRoles(repo, uow);
    const res = await uc.ejecutar(makeClaims('ADMIN_SISTEMA'));

    expect(res).toEqual({
      totalUsuarios: 86,
      porRol: [
        { rol: 'ESTUDIANTE', total: 84 },
        { rol: 'PROFESOR', total: 3 },
        { rol: 'COMUNICADOR', total: 2 },
        { rol: 'ADMIN', total: 1 },
        { rol: 'ADMIN_SISTEMA', total: 1 },
      ],
    });
    expect(uow._calls).toHaveLength(1);
  });

  it.each(ROLES_NO_ADMIN_SISTEMA)('rechaza a %s con ForbiddenError', async (rol) => {
    const uow = makeUnitOfWork();
    const repo = makeRepo();
    const uc = new ObtenerResumenRoles(repo, uow);

    await expect(uc.ejecutar(makeClaims(rol))).rejects.toThrow(ForbiddenError);
    expect(uow._calls).toHaveLength(0);
  });
});

describe('CrearUsuarioAdmin', () => {
  it('normaliza campos, valida decanatos únicos y crea usuario multi-perfil bajo uow.runAs', async () => {
    const uow = makeUnitOfWork();
    const creado = makeUsuarioAdmin({
      id: 'uuid-nuevo',
      cedula: 'V-19111222',
      nombre: 'Laura Gómez',
      email: 'laura.gomez@unimar.edu.ve',
      rol: 'COMUNICADOR',
      decanatoId: 5,
      perfiles: [
        makePerfil('COMUNICADOR', 5, true),
        makePerfil('ESTUDIANTE', 6, false),
      ],
    });
    const crearUsuario = vi.fn(async () => creado);
    const existeDecanato = vi.fn(async () => true);
    const repo = makeRepo({ crearUsuario, existeDecanato });

    const uc = new CrearUsuarioAdmin(repo, uow);
    const claims = makeClaims('ADMIN_SISTEMA');
    const res = await uc.ejecutar(claims, {
      cedula: ' V-19111222 ',
      nombre: ' Laura Gómez ',
      email: ' LAURA.GOMEZ@UNIMAR.EDU.VE ',
      perfiles: [
        { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
      ],
    });

    expect(res).toEqual(creado);
    expect(existeDecanato).toHaveBeenCalledWith(fakeTx, 5);
    expect(existeDecanato).toHaveBeenCalledWith(fakeTx, 6);
    expect(crearUsuario).toHaveBeenCalledWith(fakeTx, {
      cedula: 'V-19111222',
      nombre: 'Laura Gómez',
      email: 'laura.gomez@unimar.edu.ve',
      perfiles: [
        { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
      ],
    });
  });

  it('normaliza el email a minúsculas y sin espacios al crear', async () => {
    const uow = makeUnitOfWork();
    const crearUsuario = vi.fn(async () =>
      makeUsuarioAdmin({ rol: 'ADMIN', decanatoId: null, email: 'carlos@unimar.edu.ve' }),
    );
    const repo = makeRepo({ crearUsuario });

    const uc = new CrearUsuarioAdmin(repo, uow);
    await uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
      cedula: '22334455',
      nombre: 'Carlos Global',
      email: '  CARLOS@UNIMAR.EDU.VE  ',
      perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
    });

    expect(crearUsuario).toHaveBeenCalledWith(fakeTx, {
      cedula: 'V-22334455',
      nombre: 'Carlos Global',
      email: 'carlos@unimar.edu.ve',
      perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
    });
    expect(repo.existeDecanato).not.toHaveBeenCalled();
  });

  it('rechaza combinación rol/decanato incompatible o ADMIN_SISTEMA combinado antes de abrir transacción', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo();
    const uc = new CrearUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Sin Decanato',
        email: 'usuario.edu.ve',
        perfiles: [{ rol: 'COMUNICADOR', decanatoId: null, esPrincipal: true }],
      }),
    ).rejects.toThrow(BadRequestError);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Con Decanato',
        email: 'usuario.edu.ve',
        perfiles: [{ rol: 'ADMIN', decanatoId: 5, esPrincipal: true }],
      }),
    ).rejects.toThrow(BadRequestError);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Admin Mixto',
        email: 'usuario.edu.ve',
        perfiles: [
          { rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true },
          { rol: 'PERSONAL', decanatoId: null, esPrincipal: false },
        ],
      }),
    ).rejects.toThrow(BadRequestError);

    expect(uow._calls).toHaveLength(0);
  });

  it('lanza BadRequestError si el decanato no existe', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo({ existeDecanato: vi.fn(async () => false) });
    const uc = new CrearUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Profesor X',
        email: 'usuario.edu.ve',
        perfiles: [{ rol: 'PROFESOR', decanatoId: 99, esPrincipal: true }],
      }),
    ).rejects.toThrow(BadRequestError);
    expect(repo.crearUsuario).not.toHaveBeenCalled();
  });

  it('propaga ConflictError si la cédula ya existe', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo({
      crearUsuario: vi.fn(async () => {
        throw new ConflictError('Ya existe un usuario registrado con esa cédula');
      }),
    });
    const uc = new CrearUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '20123456',
        nombre: 'Duplicado',
        email: 'usuario.edu.ve',
        perfiles: [{ rol: 'PERSONAL', decanatoId: null, esPrincipal: true }],
      }),
    ).rejects.toThrow(ConflictError);
  });

  it.each(ROLES_NO_ADMIN_SISTEMA)('rechaza a %s con ForbiddenError', async (rol) => {
    const uow = makeUnitOfWork();
    const repo = makeRepo();
    const uc = new CrearUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims(rol), {
        cedula: '22334455',
        nombre: 'Nuevo',
        email: 'usuario.edu.ve',
        perfiles: [{ rol: 'PERSONAL', decanatoId: null, esPrincipal: true }],
      }),
    ).rejects.toThrow(ForbiddenError);
    expect(uow._calls).toHaveLength(0);
  });
});

describe('ActualizarUsuarioAdmin', () => {
  it.each(ROLES_NO_ADMIN_SISTEMA)('rechaza a %s con ForbiddenError', async (rol) => {
    const uow = makeUnitOfWork();
    const repo = makeRepo();
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims(rol), 'uuid-user-1', { nombre: 'Otro' }),
    ).rejects.toThrow(ForbiddenError);
    expect(uow._calls).toHaveLength(0);
  });

  it('lanza NotFoundError si el usuario no existe', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo({ obtenerUsuarioPorId: vi.fn(async () => null) });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-inexistente', { nombre: 'Alguien' }),
    ).rejects.toThrow(NotFoundError);
  });

  it('prohíbe al ADMIN_SISTEMA cambiar su propio rol (anti-autodegradación)', async () => {
    const uow = makeUnitOfWork();
    const propio = makeUsuarioAdmin({
      id: 'uuid-sys',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
      decanatoNombre: null,
    });
    const repo = makeRepo({ obtenerUsuarioPorId: vi.fn(async () => propio) });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-sys', {
        perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
      }),
    ).rejects.toThrow(ForbiddenError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('permite al ADMIN_SISTEMA editar su propio nombre o correo sin cambiar perfiles', async () => {
    const uow = makeUnitOfWork();
    const propio = makeUsuarioAdmin({
      id: 'uuid-sys',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
      decanatoNombre: null,
    });
    const actualizado = { ...propio, nombre: 'Sofía Actualizada', email: 'sofia.nueva@unimar.edu.ve' };
    const actualizarUsuario = vi.fn(async () => actualizado);
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => propio),
      actualizarUsuario,
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    const res = await uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-sys', {
      perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
      nombre: ' Sofía Actualizada ',
      email: 'SOFIA.NUEVA@UNIMAR.EDU.VE',
    });

    expect(res).toEqual(actualizado);
    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-sys', {
      perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
      nombre: 'Sofía Actualizada',
      email: 'sofia.nueva@unimar.edu.ve',
    });
  });

  it('impide degradar al último ADMIN_SISTEMA activo con ConflictError', async () => {
    const uow = makeUnitOfWork();
    const otroAdmin = makeUsuarioAdmin({
      id: 'uuid-otro-sys',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
      decanatoNombre: null,
    });
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => otroAdmin),
      contarUsuariosPorRol: vi.fn(async () => 1),
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-otro-sys', {
        perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
      }),
    ).rejects.toThrow(ConflictError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('permite cambiar rol de un ADMIN_SISTEMA si hay al menos otro activo', async () => {
    const uow = makeUnitOfWork();
    const otroAdmin = makeUsuarioAdmin({
      id: 'uuid-otro-sys',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
      decanatoNombre: null,
    });
    const actualizarUsuario = vi.fn(async () => ({ ...otroAdmin, rol: 'ADMIN' as const }));
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => otroAdmin),
      contarUsuariosPorRol: vi.fn(async () => 2),
      actualizarUsuario,
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-otro-sys', {
      perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
    });

    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-otro-sys', {
      perfiles: [{ rol: 'ADMIN', decanatoId: null, esPrincipal: true }],
      nombre: otroAdmin.nombre,
      email: otroAdmin.email,
    });
  });

  it('rechaza combinar ADMIN_SISTEMA al actualizar un usuario', async () => {
    const uow = makeUnitOfWork();
    const estudiante = makeUsuarioAdmin({ id: 'uuid-est', rol: 'ESTUDIANTE', decanatoId: 5 });
    const repo = makeRepo({ obtenerUsuarioPorId: vi.fn(async () => estudiante) });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-est', {
        perfiles: [
          { rol: 'ESTUDIANTE', decanatoId: 5, esPrincipal: true },
          { rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: false },
        ],
      }),
    ).rejects.toThrow(BadRequestError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('lanza BadRequestError si algún decanato nuevo no existe', async () => {
    const uow = makeUnitOfWork();
    const estudiante = makeUsuarioAdmin({ id: 'uuid-est', rol: 'ESTUDIANTE', decanatoId: 5 });
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => estudiante),
      existeDecanato: vi.fn(async () => false),
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-est', {
        perfiles: [{ rol: 'ESTUDIANTE', decanatoId: 999, esPrincipal: true }],
      }),
    ).rejects.toThrow(BadRequestError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('actualiza el email normalizado conservando sus perfiles actuales', async () => {
    const uow = makeUnitOfWork();
    const estudiante = makeUsuarioAdmin({ id: 'uuid-est', rol: 'ESTUDIANTE', decanatoId: 5 });
    const actualizarUsuario = vi.fn(async () => ({
      ...estudiante,
      email: 'nuevo@unimar.edu.ve',
    }));
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => estudiante),
      actualizarUsuario,
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-est', {
      email: '  NUEVO@UNIMAR.EDU.VE ',
    });

    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-est', {
      perfiles: [{ rol: 'ESTUDIANTE', decanatoId: 5, esPrincipal: true }],
      nombre: estudiante.nombre,
      email: 'nuevo@unimar.edu.ve',
    });
  });
});
