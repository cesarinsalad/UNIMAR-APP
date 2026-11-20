import { api } from '@/shared/api/axios';
import type { PreferenciasUsuario } from '../types';

export async function obtenerPreferencias(): Promise<PreferenciasUsuario> {
  const { data } = await api.get<PreferenciasUsuario>('/preferencias');
  return data;
}

export async function actualizarPreferencias(body: {
  recordatorio_cuotas: boolean;
}): Promise<PreferenciasUsuario> {
  const { data } = await api.patch<PreferenciasUsuario>('/preferencias', body);
  return data;
}
