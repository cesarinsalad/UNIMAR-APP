import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { actualizarPreferencias, obtenerPreferencias } from '../api/preferencias.api';
import type { PreferenciasUsuario } from '../types';
import { CLAVES_IDENTIDAD } from './queryKeys';

/**
 * Preferencias del usuario autenticado (recordatorio mensual de cuotas).
 */
export function usePreferencias(enabled = true) {
  return useQuery({
    queryKey: CLAVES_IDENTIDAD.preferencias,
    queryFn: obtenerPreferencias,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}

/**
 * Activa o desactiva el recordatorio mensual de cuotas con actualización
 * optimista en caché y rollback si falla la petición.
 */
export function useActualizarPreferencias() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (recordatorioCuotas: boolean) =>
      actualizarPreferencias({ recordatorio_cuotas: recordatorioCuotas }),
    onMutate: async (recordatorioCuotas) => {
      await queryClient.cancelQueries({ queryKey: CLAVES_IDENTIDAD.preferencias });
      const previo = queryClient.getQueryData<PreferenciasUsuario>(CLAVES_IDENTIDAD.preferencias);
      queryClient.setQueryData<PreferenciasUsuario>(CLAVES_IDENTIDAD.preferencias, {
        recordatorioCuotas,
      });
      return { previo };
    },
    onError: (_err, _recordatorioCuotas, contexto) => {
      if (contexto?.previo !== undefined) {
        queryClient.setQueryData(CLAVES_IDENTIDAD.preferencias, contexto.previo);
      }
    },
    onSuccess: (data) => {
      queryClient.setQueryData(CLAVES_IDENTIDAD.preferencias, data);
    },
  });
}
