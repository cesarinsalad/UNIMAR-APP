import {
  esTabVisiblePorRol,
  filtrarTabsVisibles,
  TAB_ACADEMICO,
} from './tabs-por-rol';

const RUTAS = [
  { name: 'index' },
  { name: 'comunicados' },
  { name: TAB_ACADEMICO },
  { name: 'calendario' },
  { name: 'perfil' },
];

describe('filtrarTabsVisibles', () => {
  it('conserva Clases para el perfil estudiante', () => {
    expect(filtrarTabsVisibles(RUTAS, true).map((r) => r.name)).toEqual([
      'index',
      'comunicados',
      TAB_ACADEMICO,
      'calendario',
      'perfil',
    ]);
  });

  it('retira Clases para el staff editorial', () => {
    expect(filtrarTabsVisibles(RUTAS, false).map((r) => r.name)).toEqual([
      'index',
      'comunicados',
      'calendario',
      'perfil',
    ]);
  });

  it('reconoce las variantes reales del nombre de la ruta', () => {
    expect(esTabVisiblePorRol('academico', false)).toBe(false);
    expect(esTabVisiblePorRol('academico/index', false)).toBe(false);
    expect(esTabVisiblePorRol('(tabs)/academico', false)).toBe(false);
    expect(esTabVisiblePorRol('academico/index', true)).toBe(true);
    expect(esTabVisiblePorRol('comunicados', false)).toBe(true);
  });
});
