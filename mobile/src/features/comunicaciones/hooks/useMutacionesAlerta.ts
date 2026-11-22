import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  crearAlerta,
  editarAlerta,
  resolverAlerta,
  type CrearAlertaInput,
  type EditarAlertaInput,
} from '../api/alertas.api';
import { CLAVES_ALERTAS } from './queryKeys';

export function useCrearAlerta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CrearAlertaInput) => crearAlerta(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVES_ALERTAS.prefijo });
      // Prefijo literal para no importar `features/notificaciones` (frontera de features).
      void queryClient.invalidateQueries({ queryKey: ['notificaciones'] });
    },
  });
}

export function useEditarAlerta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: EditarAlertaInput }) =>
      editarAlerta(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVES_ALERTAS.prefijo });
    },
  });
}

export function useResolverAlerta() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => resolverAlerta(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CLAVES_ALERTAS.prefijo });
    },
  });
}
