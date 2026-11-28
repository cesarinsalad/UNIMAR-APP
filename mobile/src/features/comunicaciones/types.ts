import type { CategoriaComunicado } from './categorias';

/**
 * Espejo del wire real de /comunicados (camelCase, fechas ISO-string).
 * Ver migración comunicaciones_base + comunicadosRoutes: la capa HTTP del BFF
 * serializa la entidad de dominio directamente.
 */
export type EstadoComunicado = 'BORRADOR' | 'PENDIENTE' | 'PUBLICADO' | 'ARCHIVADO';

export const ESTADOS_COMUNICADO: readonly EstadoComunicado[] = [
  'BORRADOR',
  'PENDIENTE',
  'PUBLICADO',
  'ARCHIVADO',
] as const;

/** Valores válidos para el Nivel 3 de segmentación (Trimestre 1-12 y Egresados). */
export const TRIMESTRES_SEGMENTACION = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  'EGRESADO',
] as const;

export type TrimestreSegmentacion = (typeof TRIMESTRES_SEGMENTACION)[number];

/** El tipo editorial es independiente del estado y de la categoría. */
export type TipoComunicado = 'COMUNICADO' | 'AVISO_DECANATO';

export const TIPOS_COMUNICADO: readonly TipoComunicado[] = [
  'COMUNICADO',
  'AVISO_DECANATO',
] as const;

export function esAvisoDecanato(comunicado: Pick<Comunicado, 'tipo'>): boolean {
  return comunicado.tipo === 'AVISO_DECANATO';
}

export interface Comunicado {
  id: string;
  titulo: string;
  cuerpo: string;
  autorId: string;
  tipo: TipoComunicado;
  /** Decanato emisor de un aviso; null en comunicados normales. */
  decanatoEmisorId: number | null;
  estado: EstadoComunicado;
  aprobadoPor: string | null;
  motivoRechazo: string | null;
  publicadoAt: string | null;
  programadoPara: string | null;
  expiraAt: string | null;
  /** Ruta storage de la portada (adjunto imagen del propio comunicado). */
  imagenPath: string | null;
  /** Pie/caption de la portada (≤200 chars) — detalle. */
  imagenPie: string | null;
  /** Categoría editorial obligatoria (catálogo de 12). */
  categoria: CategoriaComunicado;
  /** Nombre para mostrar del autor (el BFF junta con usuarios). */
  autorNombre: string;
  createdAt: string;
  updatedAt: string;
  /** Audiencia Nivel 1; [] = GLOBAL (toda la universidad). */
  decanatoIds: number[];
  /** Audiencia Nivel 2 (opcional); [] = todas las carreras del decanato. */
  carreraIds?: number[];
  /** Filtro opcional por pensum; [] = todos los planes. */
  pensumIds?: number[];
  /** Audiencia Nivel 3 (opcional); [] = todos los trimestres y egresados. */
  trimestres?: TrimestreSegmentacion[];
  /**
   * Lecturas confirmadas. El BFF la calcula como subquery escalar para
   * listados y detalle; opcional en el espejo porque endpoints antiguos
   * o mocks pueden omitirla. Quirk de RLS: comunicador no-autor ve 0.
   */
  lecturasCount?: number;
  /**
   * Confirmación positiva y opcional del lector. El BFF solo la puebla en
   * el detalle (`GET /comunicados/:id`); en listados llega ausente.
   */
  interesMarcado?: boolean;
}

/** Espejo del wire de /adjuntos (camelCase, ver Notificacion). */
export interface Adjunto {
  id: string;
  comunicadoId: string;
  storagePath: string;
  nombre: string;
  mimeType: string;
  createdAt: string;
}

/** Espejo de MIMES_PERMITIDOS del dominio backend. */
export const MIMES_PERMITIDOS = [
  'application/pdf',
  'image/png',
  'image/jpeg',
] as const;

export type MimePermitido = (typeof MIMES_PERMITIDOS)[number];

/** Espejo de MAX_TAMANO_ADJUNTO_BYTES del dominio backend. */
export const MAX_TAMANO_ADJUNTO_BYTES = 5 * 1024 * 1024;
/** Umbral para la UI: el backend responderá 400 por encima. */
export const TAMANO_MAX_MB = 5;

export type EstadoAlerta = 'ACTIVA' | 'RESUELTA' | 'EXPIRADA';

/** Espejo del wire de /alertas (camelCase, fechas ISO-string). */
export interface Alerta {
  id: string;
  titulo: string;
  mensaje: string;
  autorId: string;
  autorNombre: string;
  expiraAt: string;
  resueltaAt: string | null;
  resueltaPor: string | null;
  estado: EstadoAlerta;
  createdAt: string;
  updatedAt: string;
  confirmada?: boolean;
  confirmacionesCount?: number;
  audienciaTotal?: number;
}