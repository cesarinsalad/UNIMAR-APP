import { useMutation, useQueryClient, type InfiniteData } from '@tanstack/react-query';

import { eliminarNotificaciones } from '../api/notificaciones.api';
import type { Notificacion } from '../types';
import { contarNoLeidasEnIds, eliminarEnPaginas, restarTotal } from './cambios-lectura';
import { CLAVES_NOTIFICACIONES } from './queryKeys';

interface Snapshot {
  bandeja: InfiniteData<Notificacion[]> | undefined;
  noLeidas: { total: number } | undefined;
}

/**
 * Mutación optimista de borrado múltiple: retira de inmediato las
 * notificaciones seleccionadas de la caché de bandeja y descuenta las que
 * estaban sin leer del badge. Al éxito invalida el prefijo completo para
 * resincronizar offsets de paginación y el conteo exacto del servidor;
 * si falla, revierte al snapshot previo.
 */
export function useEliminarNotificaciones() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ids: string[]) => eliminarNotificaciones(ids),
    onMutate: async (ids): Promise<Snapshot> => {
      await queryClient.cancelQueries({ queryKey: CLAVES_NOTIFICACIONES.prefijo });

      const bandeja = queryClient.getQueryData<InfiniteData<Notificacion[]>>(
        CLAVES_NOTIFICACIONES.bandeja,
      );
      const noLeidas = queryClient.getQueryData<{ total: number }>(
        CLAVES_NOTIFICACIONES.noLeidas,
      );

      const conjunto = new Set(ids);
      const noLeidasEliminadas = bandeja ? contarNoLeidasEnIds(bandeja.pages, conjunto) : 0;

      if (bandeja) {
        queryClient.setQueryData<InfiniteData<Notificacion[]>>(CLAVES_NOTIFICACIONES.bandeja, {
          ...bandeja,
          pages: eliminarEnPaginas(bandeja.pages, conjunto),
        });
      }
      if (noLeidas && noLeidasEliminadas > 0) {
        queryClient.setQueryData<{ total: number }>(
          CLAVES_NOTIFICACIONES.noLeidas,
          restarTotal(noLeidas.total, noLeidasEliminadas),
        );
      }

      return { bandeja, noLeidas };
    },
    onError: (_err, _ids, snapshot) => {
      if (snapshot?.bandeja) {
        queryClient.setQueryData(CLAVES_NOTIFICACIONES.bandeja, snapshot.bandeja);
      }
      if (snapshot?.noLeidas) {
        queryClient.setQueryData(CLAVES_NOTIFICACIONES.noLeidas, snapshot.noLeidas);
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.prefijo });
    },
  });
}
