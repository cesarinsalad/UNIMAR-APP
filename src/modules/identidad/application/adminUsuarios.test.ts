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
import { validarAsignacionRolDecanato } from '../domain/administracion';
import type { IAdminUsuariosRepository, UsuarioAdmin } from '../domain/ports';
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

function makeUsuarioAdmin(overrides: Partial<UsuarioAdmin> = {}): UsuarioAdmin {
  return {
    id: 'uuid-user-1',
    cedula: '30065516',
    nombre: 'César García',
    email: 'cgarcia@unimar.edu.ve',
    rol: 'ESTUDIANTE',
    decanatoId: 5,
    decanatoNombre: 'Ingeniería y Afines',
    createdAt: '2026-11-21T12:00:00.000Z',
    ...overrides,
  };
}

function makeRepo(overrides: Partial<IAdminUsuariosRepository> = {}): IAdminUsuariosRepository {
  return {
    listarUsuarios: vi.fn(async () => ({ items: [], total: 0 })),
    contarPorRol: vi.fn(async () => []),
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
  it('calcula totalUsuarios sumando los conteos por rol bajo uow.runAs', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo({
      contarPorRol: vi.fn(async () => [
        { rol: 'ESTUDIANTE' as const, total: 84 },
        { rol: 'COMUNICADOR' as const, total: 2 },
        { rol: 'ADMIN' as const, total: 1 },
        { rol: 'ADMIN_SISTEMA' as const, total: 1 },
      ]),
    });

    const uc = new ObtenerResumenRoles(repo, uow);
    const res = await uc.ejecutar(makeClaims('ADMIN_SISTEMA'));

    expect(res).toEqual({
      totalUsuarios: 88,
      porRol: [
        { rol: 'ESTUDIANTE', total: 84 },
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
  it('normaliza campos, valida decanato existente y crea usuario bajo uow.runAs', async () => {
    const uow = makeUnitOfWork();
    const creado = makeUsuarioAdmin({
      id: 'uuid-nuevo',
      cedula: 'V-19111222',
      nombre: 'Laura Gómez',
      email: 'laura.gomez@unimar.edu.ve',
      rol: 'COMUNICADOR',
      decanatoId: 5,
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
      rol: 'COMUNICADOR',
      decanatoId: 5,
    });

    expect(res).toEqual(creado);
    expect(existeDecanato).toHaveBeenCalledWith(fakeTx, 5);
    expect(crearUsuario).toHaveBeenCalledWith(fakeTx, {
      cedula: 'V-19111222',
      nombre: 'Laura Gómez',
      email: 'laura.gomez@unimar.edu.ve',
      rol: 'COMUNICADOR',
      decanatoId: 5,
    });
  });

  it('convierte email vacío o espacios en null al crear', async () => {
    const uow = makeUnitOfWork();
    const crearUsuario = vi.fn(async () => makeUsuarioAdmin({ rol: 'ADMIN', decanatoId: null, email: null }));
    const repo = makeRepo({ crearUsuario });

    const uc = new CrearUsuarioAdmin(repo, uow);
    await uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
      cedula: '22334455',
      nombre: 'Carlos Global',
      email: '   ',
      rol: 'ADMIN',
      decanatoId: null,
    });

    expect(crearUsuario).toHaveBeenCalledWith(fakeTx, {
      cedula: '22334455',
      nombre: 'Carlos Global',
      email: null,
      rol: 'ADMIN',
      decanatoId: null,
    });
    expect(repo.existeDecanato).not.toHaveBeenCalled();
  });

  it('rechaza combinación rol/decanato incompatible antes de abrir transacción', async () => {
    const uow = makeUnitOfWork();
    const repo = makeRepo();
    const uc = new CrearUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Sin Decanato',
        email: null,
        rol: 'COMUNICADOR',
        decanatoId: null,
      }),
    ).rejects.toThrow(BadRequestError);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), {
        cedula: '22334455',
        nombre: 'Con Decanato',
        email: null,
        rol: 'ADMIN',
        decanatoId: 5,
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
        email: null,
        rol: 'PROFESOR',
        decanatoId: 99,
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
        email: null,
        rol: 'PERSONAL',
        decanatoId: null,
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
        email: null,
        rol: 'PERSONAL',
        decanatoId: null,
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
      uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-sys', { rol: 'ADMIN' }),
    ).rejects.toThrow(ForbiddenError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('permite al ADMIN_SISTEMA editar su propio nombre o correo sin cambiar rol', async () => {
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
      rol: 'ADMIN_SISTEMA',
      nombre: ' Sofía Actualizada ',
      email: 'SOFIA.NUEVA@UNIMAR.EDU.VE',
    });

    expect(res).toEqual(actualizado);
    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-sys', {
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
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
      uc.ejecutar(makeClaims('ADMIN_SISTEMA', 'uuid-sys'), 'uuid-otro-sys', { rol: 'ADMIN' }),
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
      rol: 'ADMIN',
    });

    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-otro-sys', {
      rol: 'ADMIN',
      decanatoId: null,
      nombre: otroAdmin.nombre,
      email: otroAdmin.email,
    });
  });

  it('limpia decanatoId automáticamente al cambiar de rol con decanato a rol global', async () => {
    const uow = makeUnitOfWork();
    const comunicador = makeUsuarioAdmin({
      id: 'uuid-com',
      rol: 'COMUNICADOR',
      decanatoId: 5,
    });
    const actualizarUsuario = vi.fn(async () => ({
      ...comunicador,
      rol: 'ADMIN' as const,
      decanatoId: null,
      decanatoNombre: null,
    }));
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => comunicador),
      actualizarUsuario,
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-com', { rol: 'ADMIN' });

    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-com', {
      rol: 'ADMIN',
      decanatoId: null,
      nombre: comunicador.nombre,
      email: comunicador.email,
    });
  });

  it('exige decanato al promover un rol global a COMUNICADOR sin decanatoId', async () => {
    const uow = makeUnitOfWork();
    const personal = makeUsuarioAdmin({
      id: 'uuid-pers',
      rol: 'PERSONAL',
      decanatoId: null,
      decanatoNombre: null,
    });
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => personal),
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-pers', { rol: 'COMUNICADOR' }),
    ).rejects.toThrow(BadRequestError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('lanza BadRequestError si el nuevo decanatoId no existe', async () => {
    const uow = makeUnitOfWork();
    const estudiante = makeUsuarioAdmin({ id: 'uuid-est', rol: 'ESTUDIANTE', decanatoId: 5 });
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => estudiante),
      existeDecanato: vi.fn(async () => false),
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await expect(
      uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-est', { decanatoId: 999 }),
    ).rejects.toThrow(BadRequestError);
    expect(repo.actualizarUsuario).not.toHaveBeenCalled();
  });

  it('permite limpiar email a null sin alterar otros campos', async () => {
    const uow = makeUnitOfWork();
    const estudiante = makeUsuarioAdmin({ id: 'uuid-est', rol: 'ESTUDIANTE', decanatoId: 5 });
    const actualizarUsuario = vi.fn(async () => ({ ...estudiante, email: null }));
    const repo = makeRepo({
      obtenerUsuarioPorId: vi.fn(async () => estudiante),
      actualizarUsuario,
    });
    const uc = new ActualizarUsuarioAdmin(repo, uow);

    await uc.ejecutar(makeClaims('ADMIN_SISTEMA'), 'uuid-est', { email: '' });

    expect(actualizarUsuario).toHaveBeenCalledWith(fakeTx, 'uuid-est', {
      rol: 'ESTUDIANTE',
      decanatoId: 5,
      nombre: estudiante.nombre,
      email: null,
    });
  });
});
