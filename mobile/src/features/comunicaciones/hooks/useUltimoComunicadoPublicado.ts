import { useQuery } from '@tanstack/react-query';

import { listarComunicados } from '../api/comunicados.api';
import type { Comunicado } from '../types';
import { CLAVES_COMUNICADOS } from './queryKeys';

/**
 * Última publicación emitida por el usuario, para la portada editorial.
 * El recorte por autor lo aplica el BFF bajo RLS; `PUBLICADO` excluye
 * borradores y pendientes, que no tienen impacto todavía.
 *
 * Con `staleTime` corto el Home no repite la petición al volver de una
 * pestaña, pero sí se refresca con el pull-to-refresh y las invalidaciones
 * del prefijo `comunicados` tras publicar/editar.
 */
export function useUltimoComunicadoPublicado(autorId: string | null) {
  return useQuery<Comunicado | null>({
    queryKey: CLAVES_COMUNICADOS.ultimoPublicado(autorId ?? 'sin-autor'),
    queryFn: async () => {
      if (!autorId) return null;
      const pagina = await listarComunicados({
        estado: 'PUBLICADO',
        autorId,
        gestion: true,
        limit: 1,
        offset: 0,
      });
      return pagina.items[0] ?? null;
    },
    enabled: Boolean(autorId),
    staleTime: 60 * 1000,
  });
}
