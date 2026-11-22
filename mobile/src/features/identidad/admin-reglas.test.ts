import {
  CATALOGO_ROLES_INFO,
  perfilesDesdeUsuarioAdmin,
  puedeCambiarRolDe,
  tieneErroresUsuarioAdmin,
  validarCrearUsuario,
  validarEditarUsuario,
} from './admin-reglas';
import { ROLES, type UsuarioAdmin } from './types';

describe('puedeCambiarRolDe', () => {
  it('impide cambiarse el rol a sí mismo pero permite editar a otros usuarios', () => {
    expect(puedeCambiarRolDe('uuid-1', { id: 'uuid-1' })).toBe(false);
    expect(puedeCambiarRolDe('uuid-1', { id: 'uuid-2' })).toBe(true);
    expect(puedeCambiarRolDe(undefined, { id: 'uuid-2' })).toBe(false);
  });
});

describe('perfilesDesdeUsuarioAdmin', () => {
  it('devuelve perfiles existentes o fallback desde rol principal', () => {
    const conPerfiles: Pick<UsuarioAdmin, 'rol' | 'decanatoId' | 'perfiles'> = {
      rol: 'COMUNICADOR',
      decanatoId: 5,
      perfiles: [
        {
          id: 'p1',
          rol: 'COMUNICADOR',
          decanatoId: 5,
          decanatoNombre: 'Ingeniería y Afines',
          carreraId: null,
          trimestre: null,
          esEgresado: false,
          esPrincipal: true,
        },
        {
          id: 'p2',
          rol: 'ESTUDIANTE',
          decanatoId: 6,
          decanatoNombre: 'Postgrado',
          carreraId: null,
          trimestre: 2,
          esEgresado: false,
          esPrincipal: false,
        },
      ],
    };
    expect(perfilesDesdeUsuarioAdmin(conPerfiles)).toEqual([
      { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
      { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
    ]);
  });
});

describe('validarCrearUsuario', () => {
  it('acepta datos válidos con perfiles únicos y combinados', () => {
    expect(
      tieneErroresUsuarioAdmin(
        validarCrearUsuario({
          cedula: 'V-19000111',
          nombre: 'María Docente',
          email: 'maria@unimar.edu.ve',
          perfiles: [
            { rol: 'PROFESOR', decanatoId: 5, esPrincipal: true },
            { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
          ],
        }),
      ),
    ).toBe(false);

    expect(
      tieneErroresUsuarioAdmin(
        validarCrearUsuario({
          cedula: '18765432',
          nombre: 'Luis Personal',
          email: 'luis.personal@unimar.edu.ve',
          perfiles: [{ rol: 'PERSONAL', decanatoId: null, esPrincipal: true }],
        }),
      ),
    ).toBe(false);
  });

  it('valida cédula, nombre, email y coherencia decanal por cada rol', () => {
    const err = validarCrearUsuario({
      cedula: '12$',
      nombre: 'A',
      email: 'correo-malo',
      perfiles: [
        { rol: 'COMUNICADOR', decanatoId: null, esPrincipal: true },
        { rol: 'PROFESOR', decanatoId: 5, esPrincipal: false },
      ],
    });

    expect(err.cedula).toBeTruthy();
    expect(err.nombre).toBeTruthy();
    expect(err.email).toBeTruthy();
    expect(err.decanatosPorRol?.COMUNICADOR).toBeTruthy();
    expect(err.decanatosPorRol?.PROFESOR).toBeUndefined();
    expect(tieneErroresUsuarioAdmin(err)).toBe(true);
  });

  it('rechaza combinar ADMIN_SISTEMA y decanato en roles globales', () => {
    const err = validarCrearUsuario({
      cedula: '20123456',
      nombre: 'Ana Admin',
      email: 'ana\\x@unimar.edu.ve',
      perfiles: [
        { rol: 'ADMIN', decanatoId: 5, esPrincipal: true },
        { rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: false },
      ],
    });
    expect(err.decanatosPorRol?.ADMIN).toBeTruthy();
    expect(err.perfiles).toBeTruthy();
    expect(err.email).toBeTruthy();
  });
});

describe('validarEditarUsuario', () => {
  it('valida edición sin requerir cédula', () => {
    const err = validarEditarUsuario({
      nombre: 'Sofía Sistema',
      email: 'sofia.sistema@unimar.edu.ve',
      perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
    });
    expect(tieneErroresUsuarioAdmin(err)).toBe(false);
  });

  it('exige email institucional obligatorio', () => {
    const sinEmail = validarEditarUsuario({
      nombre: 'Sofía Sistema',
      email: '',
      perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
    });
    expect(sinEmail.email).toBeTruthy();

    const otroDominio = validarEditarUsuario({
      nombre: 'Sofía Sistema',
      email: 'sofia@gmail.com',
      perfiles: [{ rol: 'ADMIN_SISTEMA', decanatoId: null, esPrincipal: true }],
    });
    expect(otroDominio.email).toContain('@unimar.edu.ve');
  });
});

describe('validarCrearUsuario · cédula canónica', () => {
  const perfiles = [{ rol: 'ESTUDIANTE' as const, decanatoId: 5, esPrincipal: true }];

  it.each([
    ['20123456', false],
    ['V-20123456', false],
    ['v 20.123.456', false],
    ['E-12345678', false],
    ['ABC-123', true],
    ['123456', true],
    ['V-1234567890', true],
  ])('%s → error=%s', (cedula, conError) => {
    const err = validarCrearUsuario({
      cedula,
      nombre: 'Estudiante Válido',
      email: 'estudiante@unimar.edu.ve',
      perfiles,
    });
    expect(Boolean(err.cedula)).toBe(conError);
  });
});

describe('CATALOGO_ROLES_INFO', () => {
  it('cubre exactamente los 6 roles oficiales', () => {
    expect(CATALOGO_ROLES_INFO.map((r) => r.rol)).toEqual([
      'ADMIN_SISTEMA',
      'ADMIN',
      'COMUNICADOR',
      'ESTUDIANTE',
      'PROFESOR',
      'PERSONAL',
    ]);
    expect(CATALOGO_ROLES_INFO).toHaveLength(ROLES.length);
  });
});
