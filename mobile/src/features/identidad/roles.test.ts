import { ETIQUETAS_ROL, etiquetaRol } from './etiquetas-rol';
import {
  ROLES,
  ROLES_EDITORIAL,
  ROLES_EN_DESARROLLO,
  ROLES_LECTOR,
  estaEnDesarrollo,
} from './types';

describe('catálogo de roles', () => {
  it('expone los seis roles del sistema', () => {
    expect(ROLES).toEqual([
      'ESTUDIANTE',
      'PROFESOR',
      'PERSONAL',
      'COMUNICADOR',
      'ADMIN',
      'ADMIN_SISTEMA',
    ]);
  });

  it('separa lectores, editorial y roles en desarrollo', () => {
    expect(ROLES_LECTOR).toEqual(['ESTUDIANTE', 'PROFESOR', 'PERSONAL']);
    expect(ROLES_EDITORIAL).toEqual(['COMUNICADOR', 'ADMIN']);
    expect(ROLES_EN_DESARROLLO).toEqual(['PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA']);
  });

  it('solo PROFESOR, PERSONAL y ADMIN_SISTEMA quedan en desarrollo', () => {
    expect(estaEnDesarrollo('ESTUDIANTE')).toBe(false);
    expect(estaEnDesarrollo('COMUNICADOR')).toBe(false);
    expect(estaEnDesarrollo('ADMIN')).toBe(false);
    expect(estaEnDesarrollo('PROFESOR')).toBe(true);
    expect(estaEnDesarrollo('PERSONAL')).toBe(true);
    expect(estaEnDesarrollo('ADMIN_SISTEMA')).toBe(true);
    expect(estaEnDesarrollo(null)).toBe(false);
  });

  it('tiene etiqueta presentable para cada rol', () => {
    for (const rol of ROLES) {
      expect(ETIQUETAS_ROL[rol]).toBeTruthy();
    }
    expect(etiquetaRol('ADMIN')).toBe('Dirección');
    expect(etiquetaRol('ADMIN_SISTEMA')).toBe('Administrador del sistema');
    expect(etiquetaRol(null)).toBe('');
  });
});
