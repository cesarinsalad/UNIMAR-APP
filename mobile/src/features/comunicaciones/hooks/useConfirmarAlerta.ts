import { useMutation, useQueryClient } from '@tanstack/react-query';

import { confirmarAlerta } from '../api/alertas.api';
import type { Alerta } from '../types';
import { CLAVES_ALERTAS } from './queryKeys';

export function useConfirmarAlerta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => confirmarAlerta(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: CLAVES_ALERTAS.activas });
      const prev = queryClient.getQueryData<Alerta[]>(CLAVES_ALERTAS.activas);
      if (prev) {
        queryClient.setQueryData<Alerta[]>(
          CLAVES_ALERTAS.activas,
          prev.map((a) => (a.id === id ? { ...a, confirmada: true } : a)),
        );
      }
      return { prev };
    },
    onError: (_err, _id, ctx) => {
      if (ctx?.prev) {
        queryClient.setQueryData(CLAVES_ALERTAS.activas, ctx.prev);
      }
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVES_ALERTAS.activas });
    },
  });
}
