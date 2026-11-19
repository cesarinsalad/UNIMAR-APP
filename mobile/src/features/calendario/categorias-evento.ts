import type { Evento, TipoEvento } from './types';
import { clasificarEventoVisual } from './colores-evento';

/**
 * Categorías oficiales del calendario: las 4 etiquetas visuales de
 * PALETA_CALENDARIO_UNIMAR que un usuario puede consultar en un listado
 * (Institucional, Campus, Decanato, Feriado). `PERSONAL` queda fuera: es
 * privada del dueño y no vive en el discovery ni en la consola de gestión.
 */
export type CategoriaEvento = 'INSTITUCIONAL' | 'CAMPUS' | 'DECANATO' | 'FERIADO';

/** Selección de un filtro de categoría: `''` = Todas (sin recorte). */
export type CategoriaFiltro = '' | CategoriaEvento;

/**
 * Opciones del filtro de eventos, en el orden canónico de la paleta
 * institucional. Única fuente: la consumen el discovery (/eventos) y la
 * consola de gestión (misma taxonomía en ambas pantallas).
 */
export const CATEGORIAS_EVENTO: readonly { clave: CategoriaFiltro; etiqueta: string }[] = [
  { clave: '', etiqueta: 'Todas' },
  { clave: 'INSTITUCIONAL', etiqueta: 'Institucional' },
  { clave: 'CAMPUS', etiqueta: 'Campus' },
  { clave: 'DECANATO', etiqueta: 'Decanato' },
  { clave: 'FERIADO', etiqueta: 'Feriado' },
];

/**
 * Categoría → `tipo` del wire, para el recorte server-side. Campus y Decanato
 * comparten `OFICIAL` (se separan en cliente por audiencia); `''` no recorta.
 */
export function tipoQueryPara(categoria: CategoriaFiltro): TipoEvento | undefined {
  switch (categoria) {
    case 'INSTITUCIONAL':
    case 'FERIADO':
      return categoria;
    case 'CAMPUS':
    case 'DECANATO':
      return 'OFICIAL';
    default:
      return undefined;
  }
}

/**
 * Refinamiento en cliente de la categoría elegida (`''` = Todas). Se aplica
 * sobre lo que el BFF ya recortó con `tipoQueryPara`: para Campus/Decanato
 * es lo que separa los OFICIALES por audiencia; para Institucional/Feriado
 * es un no-op.
 */
export function coincideConCategoria(
  evento: Pick<Evento, 'tipo' | 'decanatoIds'>,
  categoria: CategoriaFiltro,
): boolean {
  return categoria === '' || clasificarEventoVisual(evento) === categoria;
}
