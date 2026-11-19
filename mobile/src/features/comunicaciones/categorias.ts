/**
 * Catálogo definitivo de categorías editoriales de comunicados.
 *
 * Fuente única del cliente: etiquetas visibles + orden del filtro. Las claves
 * son ASCII y espejo exacto del CHECK de `comunicados.categoria` y de
 * `CATEGORIAS` en el dominio del BFF
 * (`src/modules/comunicaciones/domain/comunicado.ts`). Al agregar o renombrar
 * una categoría hay que tocar ambos lados + una migración.
 */
export type CategoriaComunicado =
  | 'DECANATOS'
  | 'EXTENSION'
  | 'CULTURA'
  | 'POSTGRADO'
  | 'DEPORTE'
  | 'RELIGION'
  | 'PRENSA'
  | 'FERIAS_EXPOSICIONES'
  | 'CONFERENCIAS_TALLERES'
  | 'PROMOCIONES_GRADO'
  | 'INSCRIPCIONES'
  | 'OTROS';

/** Opciones para los dropdowns, en el orden canónico del catálogo. */
export const CATEGORIAS_COMUNICADO: readonly {
  valor: CategoriaComunicado;
  etiqueta: string;
}[] = [
  { valor: 'DECANATOS', etiqueta: 'Decanatos' },
  { valor: 'EXTENSION', etiqueta: 'Extensión' },
  { valor: 'CULTURA', etiqueta: 'Cultura' },
  { valor: 'POSTGRADO', etiqueta: 'Postgrado' },
  { valor: 'DEPORTE', etiqueta: 'Deporte' },
  { valor: 'RELIGION', etiqueta: 'Religión' },
  { valor: 'PRENSA', etiqueta: 'Prensa' },
  { valor: 'FERIAS_EXPOSICIONES', etiqueta: 'Ferias y Exposiciones' },
  { valor: 'CONFERENCIAS_TALLERES', etiqueta: 'Conferencias y Talleres' },
  { valor: 'PROMOCIONES_GRADO', etiqueta: 'Promociones de Grado' },
  { valor: 'INSCRIPCIONES', etiqueta: 'Inscripciones' },
  { valor: 'OTROS', etiqueta: 'Otros' },
];

const ETIQUETAS: Record<CategoriaComunicado, string> = Object.fromEntries(
  CATEGORIAS_COMUNICADO.map((categoria) => [categoria.valor, categoria.etiqueta]),
) as Record<CategoriaComunicado, string>;

/**
 * Etiqueta de una clave del wire; null si no hay categoría o si el valor no
 * pertenece al catálogo (datos viejos/cacheados: el llamador decide el
 * fallback).
 */
export function etiquetaCategoriaComunicado(
  categoria: string | null | undefined,
): string | null {
  if (!categoria) return null;
  return ETIQUETAS[categoria as CategoriaComunicado] ?? null;
}
