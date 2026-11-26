import { useQuery } from '@tanstack/react-query';

import { TIEMPO_CACHE_OFFLINE_MS } from '@/shared/api/cacheOffline';
import { listarMaterias } from '../api/academico.api';
import { CLAVES_ACADEMICO } from './queryKeys';

/**
 * Una sola query sin parámetro de período: la partición En curso/Historial
 * y el selector de período son filtrado local sobre los datos (helpers
 * puros). Así la key es estable y el refetch del pull-to-refresh basta.
 * Persistida offline en AsyncStorage (horarios + notas, gcTime 7 días).
 */
export function useMaterias() {
  return useQuery({
    queryKey: CLAVES_ACADEMICO.materias,
    queryFn: () => listarMaterias(),
    staleTime: 5 * 60 * 1000,
    gcTime: TIEMPO_CACHE_OFFLINE_MS,
  });
}
