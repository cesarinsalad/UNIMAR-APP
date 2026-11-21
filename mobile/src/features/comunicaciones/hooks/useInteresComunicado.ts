import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  marcarInteresComunicado,
  retirarInteresComunicado,
} from '../api/comunicados.api';
import type { Comunicado } from '../types';
import { CLAVES_COMUNICADOS } from './queryKeys';

/**
 * Mutaciones de la confirmación positiva de interés.
 *
 * Se actualiza primero el caché del detalle (respuesta inmediata al toque) y
 * se revierte si el BFF falla. Al terminar se invalida el detalle para
 * reconciliar con el servidor. No hay "dislike": solo marcar o retirar.
 */
export function useInteresComunicado(comunicadoId: string) {
  const queryClient = useQueryClient();
  const clave = CLAVES_COMUNICADOS.detalle(comunicadoId);

  const fijarMarcado = (marcado: boolean) => {
    queryClient.setQueryData<Comunicado>(clave, (previo) =>
      previo ? { ...previo, interesMarcado: marcado } : previo,
    );
  };

  const marcar = useMutation({
    mutationFn: () => marcarInteresComunicado(comunicadoId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: clave });
      const previo = queryClient.getQueryData<Comunicado>(clave);
      fijarMarcado(true);
      return { previo };
    },
    onError: (_error, _variables, contexto) => {
      if (contexto?.previo) queryClient.setQueryData(clave, contexto.previo);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: clave });
    },
  });

  const retirar = useMutation({
    mutationFn: () => retirarInteresComunicado(comunicadoId),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: clave });
      const previo = queryClient.getQueryData<Comunicado>(clave);
      fijarMarcado(false);
      return { previo };
    },
    onError: (_error, _variables, contexto) => {
      if (contexto?.previo) queryClient.setQueryData(clave, contexto.previo);
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: clave });
    },
  });

  return { marcar, retirar };
}
