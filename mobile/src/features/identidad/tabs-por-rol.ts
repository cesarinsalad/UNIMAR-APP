/** La ruta de la tab de vida académica (file-based: academico/index). */
export const TAB_ACADEMICO = 'academico';

/**
 * El nombre de la ruta puede llegar como `academico`, `academico/index` o
 * con su grupo (`(tabs)/academico`). Normalizamos antes de decidir para que
 * la tab no dependa del naming interno de Expo Router.
 */
function nombreTabNormalizado(nombre: string): string {
  return nombre.replace(/^\([^)]+\)\//, '').replace(/\/index$/, '');
}

export function esTabVisiblePorRol(nombre: string, esEstudiante: boolean): boolean {
  const ruta = nombreTabNormalizado(nombre);
  const esAcademico = ruta === TAB_ACADEMICO || ruta.startsWith(`${TAB_ACADEMICO}/`);
  return !esAcademico || esEstudiante;
}

/**
 * El tab bar es propio y recibe todas las rutas del navigator, incluida la
 * académica. La visibilidad por perfil se resuelve aquí, en una sola regla.
 */
export function filtrarTabsVisibles<T extends { name: string }>(
  rutas: readonly T[],
  esEstudiante: boolean,
): T[] {
  return rutas.filter((ruta) => esTabVisiblePorRol(ruta.name, esEstudiante));
}
