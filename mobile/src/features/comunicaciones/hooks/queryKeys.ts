/** Claves de React Query del módulo de comunicaciones. El prefijo común
 * ('comunicados') permite invalidar feed + mis + detalle a la vez. */
export const CLAVES_COMUNICADOS = {
  feed: ['comunicados', 'feed'] as const,
  mis: (estado: string) => ['comunicados', 'mis', estado] as const,
  detalle: (id: string) => ['comunicados', 'detalle', id] as const,
  adjuntos: (id: string) => ['comunicados', 'adjuntos', id] as const,
  portada: (id: string) => ['comunicados', 'portada', id] as const,
  conteos: ['comunicados', 'conteos'] as const,
  ultimoPublicado: (autorId: string) =>
    ['comunicados', 'ultimo-publicado', autorId] as const,
  prefijo: ['comunicados'] as const,
};

export const CLAVES_ALERTAS = {
  activas: ['alertas', 'activas'] as const,
  historial: ['alertas', 'historial'] as const,
  prefijo: ['alertas'] as const,
};
