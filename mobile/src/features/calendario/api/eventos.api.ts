import { api } from '@/shared/api/axios';
import type { PaginaRemota } from '@/shared/lib/paginar';
import type { Evento, FiltroEventos, TipoEvento } from '../types';

/**
 * GET /eventos?desde=&hasta=&incluir_oficiales=&tipo=&q=&limit=&offset=
 * Query snake_case; el rango es obligatorio y el BFF rechaza >90 días.
 * Wire: { items, total } — total del count bajo las mismas claims (RLS).
 */
export async function listarEventos(filtro: FiltroEventos): Promise<PaginaRemota<Evento>> {
  const { data } = await api.get<PaginaRemota<Evento>>('/eventos', {
    params: {
      desde: filtro.desde,
      hasta: filtro.hasta,
      incluir_oficiales: filtro.incluirOficiales,
      tipo: filtro.tipo,
      q: filtro.q,
      limit: filtro.limit,
      offset: filtro.offset,
    },
  });
  return data;
}

export async function obtenerEvento(id: string): Promise<Evento> {
  const { data } = await api.get<Evento>(`/eventos/${id}`);
  return data;
}

// ─── Escritura ─────────────────────────────────────────────────────────────

export interface InputEvento {
  titulo: string;
  descripcion: string | null;
  tipo: TipoEvento;
  inicioAt: string;
  finAt: string | null;
  diaCompleto: boolean;
  recordatorioMinutos: number | null;
  /** Ubicación opcional (aula, sala, edificio); null la limpia. */
  lugar: string | null;
  /** Solo OFICIAL; null en PERSONAL (el BFF lo aplica solo a oficiales). */
  decanatoIds: number[] | null;
}

export async function crearEvento(input: InputEvento): Promise<Evento> {
  const { data } = await api.post<Evento>('/eventos', {
    titulo: input.titulo,
    descripcion: input.descripcion ?? undefined,
    tipo: input.tipo,
    inicio_at: input.inicioAt,
    fin_at: input.finAt ?? undefined,
    dia_completo: input.diaCompleto,
    recordatorio_minutos: input.recordatorioMinutos ?? undefined,
    lugar: input.lugar ?? undefined,
    decanato_ids: input.decanatoIds ?? undefined,
  });
  return data;
}

/** PATCH /eventos/:id — nunca incluye `tipo` (el contrato lo prohíbe). */
export async function editarEvento(
  id: string,
  patch: Omit<Partial<InputEvento>, 'tipo'>,
): Promise<Evento> {
  const { data } = await api.patch<Evento>(`/eventos/${id}`, {
    titulo: patch.titulo,
    descripcion: patch.descripcion,
    inicio_at: patch.inicioAt,
    fin_at: patch.finAt,
    dia_completo: patch.diaCompleto,
    recordatorio_minutos: patch.recordatorioMinutos,
    lugar: patch.lugar,
    // null = "sin audiencia" (institucional/feriado): se omite, el PATCH no
    // acepta null y omitir deja la audiencia existente intacta.
    decanato_ids: patch.decanatoIds ?? undefined,
  });
  return data;
}

/** DELETE /eventos/:id → 204. Solo dueño (personal) o ADMIN/comunicador creador (oficial). */
export async function eliminarEvento(id: string): Promise<void> {
  await api.delete(`/eventos/${id}`);
}

// ─── Participar (agregar/abandonar la agenda) ──────────────────────────────

/** POST /eventos/:id/participar → 204 (idempotente). Solo eventos OFICIAL. */
export async function participarEvento(id: string): Promise<void> {
  await api.post(`/eventos/${id}/participar`);
}

/** DELETE /eventos/:id/participar → 204 (idempotente). */
export async function abandonarEvento(id: string): Promise<void> {
  await api.delete(`/eventos/${id}/participar`);
}

// ─── Estadísticas del staff ────────────────────────────────────────────────

/** GET /eventos/:id/estadisticas → { participantes } (staff del alcance; 403 demás). */
export async function estadisticasEvento(
  id: string,
): Promise<{ participantes: number }> {
  const { data } = await api.get<{ participantes: number }>(
    `/eventos/${id}/estadisticas`,
  );
  return data;
}
