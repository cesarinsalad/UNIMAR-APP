import { useInfiniteQuery } from '@tanstack/react-query';

import { siguienteOffsetConTotal } from '@/shared/lib/paginar';
import { listarAlertasHistorial } from '../api/alertas.api';
import { CLAVES_ALERTAS } from './queryKeys';

export const PAGE_SIZE_ALERTAS = 20;

export function useAlertasHistorial(enabled = true) {
  return useInfiniteQuery({
    queryKey: CLAVES_ALERTAS.historial,
    initialPageParam: 0,
    enabled,
    queryFn: ({ pageParam }) =>
      listarAlertasHistorial({
        limit: PAGE_SIZE_ALERTAS,
        offset: pageParam as number,
      }),
    getNextPageParam: (ultimaPagina, _todas, ultimoOffset) =>
      siguienteOffsetConTotal(ultimaPagina, ultimoOffset, PAGE_SIZE_ALERTAS),
  });
}
