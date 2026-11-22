import type { Href } from 'expo-router';

/**
 * Ruta al mapa del campus. Vive en shared porque la consumen features
 * que no pueden importar `features/mapa` (frontera entre features): el
 * contrato entre ellas es solo la URL.
 *
 * - `aula`: código tal como llega del wire académico (`A21`, `L04`); el
 *   mapa lo normaliza y resuelve.
 * - `lugar`: id estable del catálogo del mapa.
 */
export function hrefMapa(destino?: { aula?: string; lugar?: string }): Href {
  if (destino?.aula) return `/mapa?aula=${encodeURIComponent(destino.aula)}` as Href;
  if (destino?.lugar) return `/mapa?lugar=${encodeURIComponent(destino.lugar)}` as Href;
  return '/mapa' as Href;
}
