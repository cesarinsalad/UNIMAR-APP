/**
 * Las prelaciones del Markdown mezclan dos cosas distintas:
 *  - códigos de materia ("MTI0204390", "MODGR01")
 *  - reglas de créditos ("100 U.C.", "56 U.C. APROB.")
 *
 * La UI no debe pintar ambas igual: una regla de créditos no es una materia
 * a la que se pueda navegar. Este helper normaliza la segunda a lenguaje
 * natural y deja los códigos intactos.
 */
import { tituloLegible } from './texto';

const REGLA_CREDITOS =
  /^\s*(\d+)\s*U\.?\s*C\.?\s*(?:APROB\.?|APROBADAS?)?\s*$/i;

export function esReglaCreditos(texto: string): boolean {
  return REGLA_CREDITOS.test(texto);
}

/** "123 U.C." → "123 UC aprobadas"; un código se devuelve tal cual. */
export function prelacionLegible(texto: string): string {
  const coincidencia = texto.trim().match(REGLA_CREDITOS);
  if (!coincidencia) return texto.trim();
  const creditos = Number.parseInt(coincidencia[1] ?? '', 10);
  if (!Number.isFinite(creditos)) return texto.trim();
  return `${creditos} UC aprobadas`;
}

/**
 * Texto visible de una prelación: nombre de la materia cuando el plan lo
 * conoce, créditos normalizados cuando es una regla y el código como
 * último recurso. El código de la materia sigue visible bajo su UC.
 */
export function prelacionVisible(
  prelacion: string,
  nombresPorCodigo?: Map<string, string>,
): string {
  const nombre = nombresPorCodigo?.get(prelacion);
  if (nombre) return tituloLegible(nombre);
  return prelacionLegible(prelacion);
}
