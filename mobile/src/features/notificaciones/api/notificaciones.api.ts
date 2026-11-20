import { api } from '@/shared/api/axios';
import { queryClient } from '@/shared/api/queryClient';
import { CLAVES_NOTIFICACIONES } from '../hooks/queryKeys';
import type { Notificacion, TipoNotificacion } from '../types';

export interface FiltroNotificaciones {
  soloNoLeidas: boolean;
  limit: number;
  offset: number;
}

/**
 * Paridad con listarNotificacionesQuerySchema del BFF (Zod):
 * el endpoint valida `solo_no_leidas` como enum estricto 'true'|'false', así
 * que se envía solo cuando se filtra; si no, se omite y el default del
 * backend (false) aplica.
 */
function queryDeBandeja(filtro: FiltroNotificaciones): Record<string, string | number> {
  const query: Record<string, string | number> = {
    limit: filtro.limit,
    offset: filtro.offset,
  };
  if (filtro.soloNoLeidas) {
    query.solo_no_leidas = 'true';
  }
  return query;
}

export async function listarNotificaciones(filtro: FiltroNotificaciones): Promise<Notificacion[]> {
  const { data } = await api.get<Notificacion[]>('/notificaciones', { params: queryDeBandeja(filtro) });
  return data;
}

/** GET /notificaciones/no-leidas → { total } (para el badge del tab). */
export async function contarNoLeidas(): Promise<{ total: number }> {
  const { data } = await api.get<{ total: number }>('/notificaciones/no-leidas');
  return data;
}

/** POST /notificaciones/:id/leer → la notificación actualizada. 404 si es ajena. */
export async function marcarNotificacionLeida(id: string): Promise<Notificacion> {
  const { data } = await api.post<Notificacion>(`/notificaciones/${id}/leer`);
  return data;
}

/** POST /notificaciones/leer-todas → { actualizadas }. */
export async function marcarTodasLeidas(): Promise<{ actualizadas: number }> {
  const { data } = await api.post<{ actualizadas: number }>('/notificaciones/leer-todas');
  return data;
}

/** Máximo de IDs por solicitud; espeja MAX_ELIMINAR_NOTIFICACIONES del BFF. */
export const MAX_ELIMINAR_POR_LOTE = 100;

/**
 * POST /notificaciones/eliminar → { eliminadas }.
 * Trocea en lotes de 100 si el usuario paginó y seleccionó más de 100 ítems.
 */
export async function eliminarNotificaciones(
  ids: string[],
): Promise<{ eliminadas: number }> {
  if (ids.length === 0) return { eliminadas: 0 };
  let eliminadas = 0;
  for (let i = 0; i < ids.length; i += MAX_ELIMINAR_POR_LOTE) {
    const lote = ids.slice(i, i + MAX_ELIMINAR_POR_LOTE);
    const { data } = await api.post<{ eliminadas: number }>(
      '/notificaciones/eliminar',
      { ids: lote },
    );
    eliminadas += data.eliminadas;
  }
  return { eliminadas };
}

/**
 * Invalida bandeja + contador al recibir un push: refetch contra el servidor
 * sin esperar a que el usuario navegue. Usa el prefijo común
 * ['notificaciones'], que cubre ambas queries del módulo.
 */
export function invalidarNotificaciones(): void {
  void queryClient.invalidateQueries({ queryKey: CLAVES_NOTIFICACIONES.prefijo });
}

export type { Notificacion, TipoNotificacion };