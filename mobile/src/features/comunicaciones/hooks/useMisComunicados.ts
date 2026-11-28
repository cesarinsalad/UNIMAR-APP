import { useInfiniteQuery } from '@tanstack/react-query';

import { siguienteOffsetConTotal, totalDePaginas } from '@/shared/lib/paginar';
import { listarComunicados } from '../api/comunicados.api';
import { CLAVES_COMUNICADOS } from './queryKeys';
import { PAGE_SIZE_COMUNICADOS } from './useComunicadosFeed';
import type { CategoriaComunicado } from '../categorias';
import type { EstadoComunicado, TrimestreSegmentacion } from '../types';

/**
 * Listado de gestión por estado o "todos" (null = sin recorte de estado).
 * `gestion=true` activa el alcance editorial en el BFF: un ADMIN ve la
 * cola global (acá vive "Por revisar"); un COMUNICADOR solo los autores
 * de su decanato; un ESTUDIANTE obtiene lista vacía para BORRADOR/PENDIENTE.
 *
 * `filtro.q` (búsqueda server-side: título O cuerpo), `filtro.categoria`,
 * `filtro.decanatoId` (recorte del ADMIN), `filtro.carreraId` y
 * `filtro.trimestre` entran en la queryKey, así cada combinación tiene caché propia.
 */
export function useMisComunicados(
  estado: EstadoComunicado | null,
  filtro: {
    q?: string;
    categoria?: CategoriaComunicado;
    decanatoId?: number;
    carreraId?: number;
    pensumId?: number;
    trimestre?: TrimestreSegmentacion;
  } = {},
) {
  const query = useInfiniteQuery({
    queryKey: [
      ...CLAVES_COMUNICADOS.mis(estado ?? 'TODOS'),
      filtro.q ?? '',
      filtro.categoria ?? '',
      filtro.decanatoId ?? '',
      filtro.carreraId ?? '',
      filtro.pensumId ?? '',
      filtro.trimestre ?? '',
    ],
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listarComunicados({
        estado: estado ?? undefined,
        q: filtro.q || undefined,
        categoria: filtro.categoria || undefined,
        decanatoId: filtro.decanatoId,
        carreraId: filtro.carreraId,
        pensumId: filtro.pensumId,
        trimestre: filtro.trimestre,
        gestion: true,
        limit: PAGE_SIZE_COMUNICADOS,
        offset: pageParam as number,
      }),
    getNextPageParam: (ultima, _todas, ultimoOffset) =>
      siguienteOffsetConTotal(ultima, ultimoOffset, PAGE_SIZE_COMUNICADOS),
  });
  return query;
}

/**
 * Total exacto de la cola (viene del count del BFF bajo las mismas claims).
 * Todas las páginas comparten queryKey (mismos filtros), así el total de
 * la primera página sirve para toda la colección.
 */
export function totalDeCola(
  query: ReturnType<typeof useMisComunicados>,
): number {
  return totalDePaginas(query.data?.pages);
}
