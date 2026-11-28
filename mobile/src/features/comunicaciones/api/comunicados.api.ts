import { api } from '@/shared/api/axios';
import type { PaginaRemota } from '@/shared/lib/paginar';
import type { CategoriaComunicado } from '../categorias';
import type {
  Comunicado,
  EstadoComunicado,
  TipoComunicado,
  TrimestreSegmentacion,
} from '../types';

export interface FiltroComunicados {
  estado?: EstadoComunicado;
  categoria?: CategoriaComunicado;
  /** Búsqueda textual: título O cuerpo (el BFF aplica ILIKE). */
  q?: string;
  /** Alcance de un decanato (selector del ADMIN en gestión). */
  decanatoId?: number;
  /** Nivel 2: filtro por carrera en la consola de gestión. */
  carreraId?: number;
  /** Filtro por pensum en la consola de gestión. */
  pensumId?: number;
  /** Nivel 3: filtro por trimestre (1-12) o egresados en gestión. */
  trimestre?: TrimestreSegmentacion;
  /** Recorte exacto por autor (Home editorial). */
  autorId?: string;
  /** Cola de gestión: COMUNICADOR solo ve autores de su decanato. */
  gestion?: boolean;
  limit: number;
  offset: number;
}

/**
 * Query snake_case como el resto del contrato de request del BFF.
 * `estado` es un enum opcional de Zod: se omite si viene undefined.
 * Wire: { items, total } — total del count bajo las mismas claims (RLS).
 */
export async function listarComunicados(
  filtro: FiltroComunicados,
): Promise<PaginaRemota<Comunicado>> {
  const { data } = await api.get<PaginaRemota<Comunicado>>('/comunicados', {
    params: {
      estado: filtro.estado,
      categoria: filtro.categoria,
      q: filtro.q,
      decanato_id: filtro.decanatoId,
      carrera_id: filtro.carreraId,
      pensum_id: filtro.pensumId,
      trimestre: filtro.trimestre,
      autor_id: filtro.autorId,
      gestion: filtro.gestion ? 'true' : undefined,
      limit: filtro.limit,
      offset: filtro.offset,
    },
  });
  return data;
}

/** Fila del gráfico de alcance por comunicado reciente. */
export interface LecturaReciente {
  id: string;
  titulo: string;
  lecturas: number;
  audiencia: number;
  /** Porcentaje 0–100; null si no hay audiencia objetivo. */
  tasa: number | null;
}

/**
 * Resumen del Panel de gestión: conteos por estado + tasa de lectura efectiva
 * de los últimos 30 días y hasta 4 publicados recientes para el gráfico.
 */
export type ConteosComunicados = Record<EstadoComunicado, number> & {
  tasaLecturaPromedio30d: number | null;
  publicacionesAnalizadas: number;
  recientes: LecturaReciente[];
};

export async function conteosComunicados(): Promise<ConteosComunicados> {
  const { data } = await api.get<ConteosComunicados>('/comunicados/conteos');
  return data;
}

export async function obtenerComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.get<Comunicado>(`/comunicados/${id}`);
  return data;
}

// ─── Escritura (COMUNICADOR/ADMIN) ─────────────────────────────────────────

export interface InputComunicado {
  titulo: string;
  cuerpo: string;
  /** [] = GLOBAL (toda la universidad), solo válido para ADMIN. */
  decanatoIds: number[];
  /** Nivel 2 (opcional): carreras dentro de los decanatos elegidos. */
  carreraIds?: number[];
  /** Filtro opcional por pensum; cada plan debe pertenecer a una carrera. */
  pensumIds?: number[];
  /** Nivel 3 (opcional): trimestres 1-12 y/o EGRESADO. */
  trimestres?: TrimestreSegmentacion[];
  /** Categoría editorial obligatoria. */
  categoria: CategoriaComunicado;
  /** Solo se envía al crear; el tipo es inmutable en PATCH. */
  tipo?: TipoComunicado;
}

/** POST /comunicados (201). Zod espera snake_case. */
export async function crearComunicado(input: InputComunicado): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>('/comunicados', {
    titulo: input.titulo,
    cuerpo: input.cuerpo,
    decanato_ids: input.decanatoIds,
    carrera_ids: input.carreraIds ?? [],
    pensum_ids: input.pensumIds ?? [],
    trimestres: input.trimestres ?? [],
    categoria: input.categoria,
    tipo: input.tipo ?? 'COMUNICADO',
  });
  return data;
}

/** PATCH /comunicados/:id — todos los campos opcionales, mínimo uno. */
export async function editarComunicado(
  id: string,
  patch: Partial<InputComunicado>,
): Promise<Comunicado> {
  const { data } = await api.patch<Comunicado>(`/comunicados/${id}`, {
    titulo: patch.titulo,
    cuerpo: patch.cuerpo,
    decanato_ids: patch.decanatoIds,
    carrera_ids: patch.carreraIds,
    pensum_ids: patch.pensumIds,
    trimestres: patch.trimestres,
    categoria: patch.categoria,
  });
  return data;
}

/** Transiciones de estado (BFF valida rol/estado con RBAC + reglas). */
export async function solicitarRevisionComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/solicitar-revision`);
  return data;
}

export async function aprobarComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/aprobar`, {});
  return data;
}

export async function rechazarComunicado(id: string, motivo: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/rechazar`, { motivo });
  return data;
}

export async function publicarComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/publicar`, {});
  return data;
}

export async function archivarComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/archivar`);
  return data;
}

/** ARCHIVADO → BORRADOR (autor o ADMIN): la restauración determinista. */
export async function desarchivarComunicado(id: string): Promise<Comunicado> {
  const { data } = await api.post<Comunicado>(`/comunicados/${id}/desarchivar`);
  return data;
}

/**
 * DELETE /comunicados/:id — borrado lógico (autor o ADMIN, cualquier estado).
 * 204 sin cuerpo: el comunicado deja de existir para la app.
 */
export async function eliminarComunicado(id: string): Promise<void> {
  await api.delete(`/comunicados/${id}`);
}

/** PUT /comunicados/:id/portada — asigna portada (adjunto imagen ya registrado). */
export async function asignarPortada(
  id: string,
  adjuntoId: string,
  pie?: string,
): Promise<Comunicado> {
  const { data } = await api.put<Comunicado>(`/comunicados/${id}/portada`, {
    adjunto_id: adjuntoId,
    pie,
  });
  return data;
}

/** DELETE /comunicados/:id/portada — quita la portada. */
export async function quitarPortada(id: string): Promise<Comunicado> {
  const { data } = await api.delete<Comunicado>(`/comunicados/${id}/portada`);
  return data;
}

/** GET /comunicados/:id/portada → { url } firmada TTL 300s. */
export async function urlPortada(id: string): Promise<{ url: string }> {
  const { data } = await api.get<{ url: string }>(`/comunicados/${id}/portada`);
  return data;
}

export interface EstadisticasComunicado {
  lecturas: number;
  interesados: number;
  /**
   * Tamaño de la comunidad destinataria según la segmentación del
   * comunicado/aviso. Es el denominador de la recepción.
   */
  audiencia: number;
}

/** GET /comunicados/:id/estadisticas (autor, ADMIN o COMUNICADOR de la
 *  audiencia; 403 demás). Solo agregados, nunca identidades. */
export async function estadisticasComunicado(id: string): Promise<EstadisticasComunicado> {
  const { data } = await api.get<EstadisticasComunicado>(`/comunicados/${id}/estadisticas`);
  return data;
}

/**
 * POST /comunicados/:id/interes — confirmación positiva y opcional del lector.
 * Idempotente: repetirla no es error. 204 sin cuerpo.
 */
export async function marcarInteresComunicado(id: string): Promise<void> {
  await api.post(`/comunicados/${id}/interes`);
}

/** DELETE /comunicados/:id/interes — retira la confirmación propia. 204. */
export async function retirarInteresComunicado(id: string): Promise<void> {
  await api.delete(`/comunicados/${id}/interes`);
}