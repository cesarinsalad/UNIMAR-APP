import { api } from '@/shared/api/axios';
import type { PaginaRemota } from '@/shared/lib/paginar';
import type { Alerta } from '../types';

export interface PaginaAlertasHistorial extends PaginaRemota<Alerta> {
  audienciaTotal: number;
}

export interface CrearAlertaInput {
  titulo: string;
  mensaje: string;
  expiraAt: string;
}

export interface EditarAlertaInput {
  titulo?: string;
  mensaje?: string;
  expiraAt?: string;
}

export async function listarAlertasActivas(): Promise<Alerta[]> {
  const { data } = await api.get<Alerta[]>('/alertas/activas');
  return data;
}

export async function confirmarAlerta(id: string): Promise<{ confirmada: boolean }> {
  const { data } = await api.post<{ confirmada: boolean }>(`/alertas/${id}/confirmar`);
  return data;
}

export async function listarAlertasHistorial(params: {
  limit: number;
  offset: number;
}): Promise<PaginaAlertasHistorial> {
  const { data } = await api.get<PaginaAlertasHistorial>('/alertas', { params });
  return data;
}

export async function crearAlerta(input: CrearAlertaInput): Promise<Alerta> {
  const { data } = await api.post<Alerta>('/alertas', {
    titulo: input.titulo,
    mensaje: input.mensaje,
    expira_at: input.expiraAt,
  });
  return data;
}

export async function editarAlerta(id: string, input: EditarAlertaInput): Promise<Alerta> {
  const body: Record<string, string> = {};
  if (input.titulo !== undefined) body.titulo = input.titulo;
  if (input.mensaje !== undefined) body.mensaje = input.mensaje;
  if (input.expiraAt !== undefined) body.expira_at = input.expiraAt;

  const { data } = await api.patch<Alerta>(`/alertas/${id}`, body);
  return data;
}

export async function resolverAlerta(id: string): Promise<Alerta> {
  const { data } = await api.post<Alerta>(`/alertas/${id}/resolver`);
  return data;
}
