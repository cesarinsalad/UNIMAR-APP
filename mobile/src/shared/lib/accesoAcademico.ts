/** `/academico`, sus subrutas y variantes con query. */
export function esRutaAcademica(pathname: string): boolean {
  const ruta = pathname.split('?')[0] ?? '';
  return ruta === '/academico' || ruta.startsWith('/academico/');
}

/**
 * En nativo el staff editorial no debe montar pantallas académicas por un
 * deep link o una URL externa. En web la compuerta de staff ya rebota
 * directamente a /gestion, así que este guard no debe intervenir.
 */
export function debeRedirigirAcademicoAInicio(
  pathname: string,
  esStaffEditorial: boolean,
  esWeb: boolean,
): boolean {
  return !esWeb && esStaffEditorial && esRutaAcademica(pathname);
}
