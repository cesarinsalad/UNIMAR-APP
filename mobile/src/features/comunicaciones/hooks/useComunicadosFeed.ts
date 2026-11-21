import { useInfiniteQuery } from '@tanstack/react-query';

import { siguienteOffsetConTotal } from '@/shared/lib/paginar';
import { listarComunicados } from '../api/comunicados.api';
import type { CategoriaComunicado } from '../categorias';

/** Tamaño de página del feed (default del contrato: 20). */
export const PAGE_SIZE_COMUNICADOS = 20;

/**
 * Feed público y monitor de consola: PUBLICADO para todos los roles. La visibilidad real
 * (ventana programado/expira, lectura abierta de comunicados y avisos solo
 * para el decanato emisor) la decide RLS en el BFF; los borradores y
 * pendientes viven en la pantalla de gestión (3c).
 * `q` busca por título O cuerpo (ILIKE), ordenados por fecha DESC.
 * El wire trae {items,total}: paginación con fin exacto.
 */
export function useComunicadosFeed(
  categoria: CategoriaComunicado | null = null,
  q: string | null = null,
  gestion = false,
) {
  return useInfiniteQuery({
    queryKey: ['comunicados', 'feed', categoria ?? 'todas', q ?? '', gestion],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listarComunicados({
        estado: 'PUBLICADO',
        categoria: categoria ?? undefined,
        q: q ?? undefined,
        // Para COMUNICADOR acota la consola a autores de su decanato;
        // para ADMIN el BFF excluye avisos tanto en feed como en consola.
        gestion: gestion || undefined,
        limit: PAGE_SIZE_COMUNICADOS,
        offset: pageParam as number,
      }),
    getNextPageParam: (ultimaPagina, _todas, ultimoOffset) =>
      siguienteOffsetConTotal(ultimaPagina, ultimoOffset, PAGE_SIZE_COMUNICADOS),
  });
}