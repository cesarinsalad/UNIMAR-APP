import { useQuery, useQueryClient } from '@tanstack/react-query';

import { TIEMPO_CACHE_OFFLINE_MS } from '@/shared/api/cacheOffline';
import { obtenerMateria } from '../api/academico.api';
import type { MateriaDTO } from '../types';
import { CLAVES_ACADEMICO } from './queryKeys';

/**
 * Detalle de una materia por id. staleTime 60s como los demás detalles
 * (comunicados, eventos): la ida y vuelta no repite el GET en 1 minuto.
 *
 * Usa la lista cacheada de `CLAVES_ACADEMICO.materias` como `initialData`
 * para que cualquier materia pueda consultarse offline aunque no se haya
 * abierto individualmente antes.
 */
export function useMateriaDetalle(id: string) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: CLAVES_ACADEMICO.materia(id),
    queryFn: () => obtenerMateria(id),
    staleTime: 60 * 1000,
    gcTime: TIEMPO_CACHE_OFFLINE_MS,
    initialData: () => {
      const lista = queryClient.getQueryData<MateriaDTO[]>(CLAVES_ACADEMICO.materias);
      return lista?.find((m) => m.id === id);
    },
    initialDataUpdatedAt: () =>
      queryClient.getQueryState(CLAVES_ACADEMICO.materias)?.dataUpdatedAt,
  });
}
