import { PALETA_CALENDARIO_UNIMAR, type TipoEventoCalendario } from '@/shared/ui/theme';
import type { Evento } from './types';
import type { GrupoDia, InfoDia } from './calendario-calculo';

/**
 * Etiqueta visual de un evento: traduce el `tipo` del wire a las 5
 * naturalezas de PALETA_CALENDARIO_UNIMAR. Solo cambia la presentación,
 * nunca el dato: los OFICIALES se despliegan según su audiencia (global
 * → CAMPUS, verde; por decanatos → DECANATO, dorado) leyendo `decanatoIds`
 * que ya viaja en el DTO — sin tocar backend ni el wire.
 */
export function clasificarEventoVisual(
  evento: Pick<Evento, 'tipo' | 'decanatoIds'>,
): TipoEventoCalendario {
  if (evento.tipo === 'OFICIAL') {
    return evento.decanatoIds.length === 0 ? 'CAMPUS' : 'DECANATO';
  }
  return evento.tipo; // PERSONAL/INSTITUCIONAL/FERIADO comparten clave con la paleta.
}


/** Orden canónico de los puntos del grid (de "campus" a personal). */
export const ORDEN_PUNTOS: readonly TipoEventoCalendario[] = [
  'INSTITUCIONAL',
  'CAMPUS',
  'DECANATO',
  'FERIADO',
  'PERSONAL',
];

/**
 * Puntos del grid mensual: un día → naturalezas presentes (sin repetir, en el
 * orden canónico de la paleta) + cantidad de eventos. Es la única fuente de
 * los indicadores de color, tanto en la Agenda como en cada hoja del pager.
 */
export function puntosPorDia(grupos: readonly GrupoDia[]): Map<string, InfoDia> {
  const mapa = new Map<string, InfoDia>();
  for (const grupo of grupos) {
    const presentes = new Set(grupo.eventos.map(clasificarEventoVisual));
    const tipos = ORDEN_PUNTOS.filter((t) => presentes.has(t));
    mapa.set(grupo.clave, { tipos, cantidad: grupo.eventos.length });
  }
  return mapa;
}

export function nombreVisual(tipo: TipoEventoCalendario): string {
  return PALETA_CALENDARIO_UNIMAR[tipo].nombre;
}

/** Cuenta cuántos días del mes cargado contienen al menos un evento del tipo dado. */
export function contarDiasPorTipo(
  puntos: ReadonlyMap<string, { tipos: readonly TipoEventoCalendario[] }>,
  tipo: TipoEventoCalendario,
): number {
  let total = 0;
  for (const info of puntos.values()) {
    if (info.tipos.includes(tipo)) total += 1;
  }
  return total;
}

/** Filtra grupos de días por tipo visual, descartando los días sin coincidencias. */
export function filtrarGruposPorTipo<
  E extends Pick<Evento, 'tipo' | 'decanatoIds'>,
  G extends { clave: string; eventos: E[] },
>(grupos: readonly G[], tipo: TipoEventoCalendario | null): G[] {
  if (tipo === null) return [...grupos];
  const resultado: G[] = [];
  for (const grupo of grupos) {
    const eventos = grupo.eventos.filter((e) => clasificarEventoVisual(e) === tipo);
    if (eventos.length > 0) {
      resultado.push({ ...grupo, eventos });
    }
  }
  return resultado;
}

/** Texto de estado del filtro de tipo en la leyenda interactiva del calendario. */
export function etiquetaResumenFiltro(tipo: TipoEventoCalendario, dias: number): string {
  const nombre = nombreVisual(tipo);
  if (dias === 0) return `Resaltando ${nombre} · sin días este mes`;
  if (dias === 1) return `Resaltando ${nombre} · 1 día este mes`;
  return `Resaltando ${nombre} · ${dias} días este mes`;
}
