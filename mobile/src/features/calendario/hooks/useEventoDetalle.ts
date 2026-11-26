import { useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { TIEMPO_CACHE_OFFLINE_MS } from '@/shared/api/cacheOffline';
import { aplanarPaginas, type PaginaRemota } from '@/shared/lib/paginar';
import { obtenerEvento } from '../api/eventos.api';
import type { Evento } from '../types';
import { CLAVES_EVENTOS } from './queryKeys';

/**
 * Detalle de evento (lo consumen el detalle 4c y el prefill del formulario).
 * `activada: false` lo apaga (formularios en modo creación no deben pedir
 * `/eventos/:id` — el id no existe aún).
 *
 * Usa los eventos cacheados en `['eventos', 'agenda']` como `initialData`
 * para que cualquier evento visible en la agenda offline pueda abrirse sin red.
 */
export function useEventoDetalle(id: string, opciones?: { activada?: boolean }) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: CLAVES_EVENTOS.detalle(id),
    queryFn: () => obtenerEvento(id),
    staleTime: 60 * 1000,
    gcTime: TIEMPO_CACHE_OFFLINE_MS,
    enabled: opciones?.activada ?? true,
    initialData: () => {
      const agendas = queryClient.getQueriesData<InfiniteData<PaginaRemota<Evento>>>({
        queryKey: ['eventos', 'agenda'],
      });
      for (const [, data] of agendas) {
        if (!data) continue;
        const encontrado = aplanarPaginas(data.pages).find((e) => e.id === id);
        if (encontrado) return encontrado;
      }
      return undefined;
    },
    initialDataUpdatedAt: () => {
      const queries = queryClient
        .getQueryCache()
        .findAll({ queryKey: ['eventos', 'agenda'] });
      let masReciente = 0;
      for (const q of queries) {
        if (q.state.dataUpdatedAt > masReciente) {
          masReciente = q.state.dataUpdatedAt;
        }
      }
      return masReciente > 0 ? masReciente : undefined;
    },
  });
}
