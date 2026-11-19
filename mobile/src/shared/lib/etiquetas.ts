/**
 * Presentación de la audiencia de un recurso por decanatos.
 *
 * Regla de dominio compartida (contrato §5): lista vacía = GLOBAL — toda la
 * universidad. Con decanatos listados, solo a ellos. Aplica a comunicados
 * (Paso 3) y eventos OFICIALES (Paso 4).
 *
 * Si se pasa el mapa de nombres del catálogo `GET /decanatos`, resuelve cada
 * id a su nombre real (con fallback `Decanato N` si falta); sin mapa conserva
 * el formato numérico `Decanato N` / `Decanatos N, M`.
 */
export function etiquetaAudiencia(
  decanatoIds: number[],
  nombres?: ReadonlyMap<number, string>,
): string {
  if (decanatoIds.length === 0) return 'Toda la universidad';
  if (nombres && nombres.size > 0) {
    return decanatoIds.map((id) => nombres.get(id) ?? `Decanato ${id}`).join(', ');
  }
  const ids = decanatoIds.join(', ');
  return decanatoIds.length === 1 ? `Decanato ${ids}` : `Decanatos ${ids}`;
}