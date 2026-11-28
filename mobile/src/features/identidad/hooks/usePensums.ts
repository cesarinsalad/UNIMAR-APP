import { useQuery } from '@tanstack/react-query';

import { listarPensums } from '../api/pensums.api';

/**
 * Catálogo de pensums por carrera para el atributo académico y el filtro
 * opcional de segmentación. Catálogo casi inmutable en runtime → staleTime 24h.
 */
export function usePensums() {
  return useQuery({
    queryKey: ['pensums'],
    queryFn: () => listarPensums(),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
