import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useQuery, useQueryClient } from '@tanstack/react-query';

import { listarAlertasActivas } from '../api/alertas.api';
import { CLAVES_ALERTAS } from './queryKeys';

export function useAlertasActivas(enabled = true) {
  return useQuery({
    queryKey: CLAVES_ALERTAS.activas,
    queryFn: listarAlertasActivas,
    enabled,
    staleTime: 60_000,
  });
}

/**
 * Revalida las alertas vigentes cuando la app vuelve a primer plano,
 * garantizando visibilidad inmediata si se emitió o resolvió una alerta
 * mientras estaba en segundo plano.
 */
export function useRevalidarAlertasEnAppState(enabled = true) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;
    const sub = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') {
        void queryClient.invalidateQueries({ queryKey: CLAVES_ALERTAS.activas });
      }
    });
    return () => sub.remove();
  }, [enabled, queryClient]);
}
