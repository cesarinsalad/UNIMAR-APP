import { useMutation, useQueryClient } from '@tanstack/react-query';

import { CLAVES_EVENTOS } from './queryKeys';
import { participarEvento, abandonarEvento } from '../api/eventos.api';
import type { Evento } from '../types';

type ContextoParticipacion = {
  previo: Evento | undefined;
  id: string;
};

/**
 * Mutaciones de "agregar/quitar de mi agenda" (pivot participar).
 *
 * El detalle cacheado se actualiza de inmediato para que el CTA responda al
 * toque; si el BFF falla se restaura el estado anterior y el error sube al
 * consumidor, que lo muestra junto al botón. Al terminar se invalida el
 * prefijo para reconciliar agenda + discovery + detalle con el servidor.
 */
export function useParticipacion() {
  const queryClient = useQueryClient();

  const invalidar = () => {
    void queryClient.invalidateQueries({ queryKey: CLAVES_EVENTOS.prefijo });
  };

  function fijarParticipacion(id: string, participa: boolean) {
    queryClient.setQueryData<Evento>(CLAVES_EVENTOS.detalle(id), (previo) =>
      previo ? { ...previo, participo: participa } : previo,
    );
  }

  async function preparar(id: string, participa: boolean): Promise<ContextoParticipacion> {
    await queryClient.cancelQueries({ queryKey: CLAVES_EVENTOS.prefijo });
    const previo = queryClient.getQueryData<Evento>(CLAVES_EVENTOS.detalle(id));
    fijarParticipacion(id, participa);
    return { previo, id };
  }

  function revertir(contexto: ContextoParticipacion | undefined) {
    if (!contexto) return;
    queryClient.setQueryData(CLAVES_EVENTOS.detalle(contexto.id), contexto.previo);
  }

  const agregar = useMutation({
    mutationFn: participarEvento,
    onMutate: (id) => preparar(id, true),
    onError: (_error, _id, contexto) => revertir(contexto),
    onSettled: invalidar,
  });
  const quitar = useMutation({
    mutationFn: abandonarEvento,
    onMutate: (id) => preparar(id, false),
    onError: (_error, _id, contexto) => revertir(contexto),
    onSettled: invalidar,
  });

  return { agregar, quitar };
}
