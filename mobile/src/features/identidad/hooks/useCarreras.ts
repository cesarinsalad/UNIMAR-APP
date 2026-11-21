import { useQuery } from '@tanstack/react-query';

import { listarCarreras } from '../api/carreras.api';

/**
 * Catálogo de carreras por decanato para el Nivel 2 de segmentación en
 * comunicados y avisos. Catálogo casi inmutable en runtime → staleTime 24h.
 */
export function useCarreras() {
  return useQuery({
    queryKey: ['carreras'],
    queryFn: () => listarCarreras(),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
