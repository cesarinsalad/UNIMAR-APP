import {
  CATALOGO_ROLES_INFO,
  puedeCambiarRolDe,
  tieneErroresUsuarioAdmin,
  validarCrearUsuario,
  validarEditarUsuario,
} from './admin-reglas';
import { ROLES } from './types';

describe('puedeCambiarRolDe', () => {
  it('impide cambiarse el rol a sí mismo pero permite editar a otros usuarios', () => {
    expect(puedeCambiarRolDe('uuid-1', { id: 'uuid-1' })).toBe(false);
    expect(puedeCambiarRolDe('uuid-1', { id: 'uuid-2' })).toBe(true);
    expect(puedeCambiarRolDe(undefined, { id: 'uuid-2' })).toBe(false);
  });
});

describe('validarCrearUsuario', () => {
  it('acepta datos válidos con y sin decanato según el rol', () => {
    expect(
      tieneErroresUsuarioAdmin(
        validarCrearUsuario({
          cedula: 'V-19000111',
          nombre: 'María Docente',
          email: 'maria@unimar.edu.ve',
          rol: 'PROFESOR',
          decanatoId: 5,
        }),
      ),
    ).toBe(false);

    expect(
      tieneErroresUsuarioAdmin(
        validarCrearUsuario({
          cedula: '18765432',
          nombre: 'Luis Personal',
          email: '',
          rol: 'PERSONAL',
          decanatoId: null,
        }),
      ),
    ).toBe(false);
  });

  it('valida cédula, nombre, email y coherencia rol/decanato', () => {
    const err = validarCrearUsuario({
      cedula: '12$',
      nombre: 'A',
      email: 'correo-malo',
      rol: 'COMUNICADOR',
      decanatoId: null,
    });

    expect(err.cedula).toBeTruthy();
    expect(err.nombre).toBeTruthy();
    expect(err.email).toBeTruthy();
    expect(err.decanatoId).toBeTruthy();
    expect(tieneErroresUsuarioAdmin(err)).toBe(true);
  });

  it('rechaza decanato asignado a roles globales y barras en correo', () => {
    const err = validarCrearUsuario({
      cedula: '20123456',
      nombre: 'Ana Admin',
      email: 'ana\\x@unimar.edu.ve',
      rol: 'ADMIN',
      decanatoId: 5,
    });
    expect(err.decanatoId).toBeTruthy();
    expect(err.email).toBeTruthy();
  });
});

describe('validarEditarUsuario', () => {
  it('valida edición sin requerir cédula', () => {
    const err = validarEditarUsuario({
      nombre: 'Sofía Sistema',
      email: 'sofia.sistema@unimar.edu.ve',
      rol: 'ADMIN_SISTEMA',
      decanatoId: null,
    });
    expect(tieneErroresUsuarioAdmin(err)).toBe(false);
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
