import { BadRequestError } from '../../../shared/errors';

/**
 * Entidad del dominio Comunicaciones: Alertas Urgentes.
 *
 * Mensaje institucional crítico emitido en un solo paso por ADMIN (Dirección de
 * Comunicación) y dirigido globalmente a toda la comunidad UNIMAR. No tiene
 * borrador, flujo de revisión, Markdown, portada ni adjuntos.
 *
 * Su estado es determinista (sin cron de expiración):
 *  - ACTIVA:   resueltaAt === null && expiraAt > ahora
 *  - RESUELTA: resueltaAt !== null
 *  - EXPIRADA: resueltaAt === null && expiraAt <= ahora
 */
export const MIN_TITULO_ALERTA = 5;
export const MAX_TITULO_ALERTA = 120;
export const MIN_MENSAJE_ALERTA = 10;
export const MAX_MENSAJE_ALERTA = 600;
export const MIN_VIGENCIA_ALERTA_MINUTOS = 15;
export const MAX_VIGENCIA_ALERTA_DIAS = 7;

export const ESTADOS_ALERTA = ['ACTIVA', 'RESUELTA', 'EXPIRADA'] as const;
export type EstadoAlerta = (typeof ESTADOS_ALERTA)[number];

export interface Alerta {
  id: string;
  titulo: string;
  mensaje: string;
  autorId: string;
  autorNombre: string;
  expiraAt: Date;
  resueltaAt: Date | null;
  resueltaPor: string | null;
  estado: EstadoAlerta;
  createdAt: Date;
  updatedAt: Date;
  /** Poblado en listarActivas según alerta_confirmaciones del lector. */
  confirmada?: boolean;
  /** Poblado en listarHistorial para métricas ADMIN. */
  confirmacionesCount?: number;
  /** Poblado en listarHistorial para métricas ADMIN. */
  audienciaTotal?: number;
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

export function calcularEstadoAlerta(
  alerta: { resueltaAt: Date | null; expiraAt: Date },
  ahora: Date = new Date(),
): EstadoAlerta {
  if (alerta.resueltaAt !== null) return 'RESUELTA';
  if (alerta.expiraAt.getTime() <= ahora.getTime()) return 'EXPIRADA';
  return 'ACTIVA';
}

/**
 * Valida la ventana de vigencia de una alerta: fecha ISO válida, al menos
 * 15 minutos en el futuro y como máximo 7 días desde `ahora`.
 */
export function validarExpiraAtAlerta(
  expiraAtIso: string,
  ahora: Date = new Date(),
): Date {
  const timestamp = Date.parse(expiraAtIso);
  if (Number.isNaN(timestamp)) {
    throw new BadRequestError('La fecha de vigencia debe ser una fecha ISO válida');
  }
  const fecha = new Date(timestamp);
  const minMs = ahora.getTime() + MIN_VIGENCIA_ALERTA_MINUTOS * 60 * 1000;
  const maxMs = ahora.getTime() + MAX_VIGENCIA_ALERTA_DIAS * 24 * 60 * 60 * 1000;

  if (fecha.getTime() < minMs) {
    throw new BadRequestError(
      `La vigencia de la alerta debe ser de al menos ${MIN_VIGENCIA_ALERTA_MINUTOS} minutos`,
    );
  }
  if (fecha.getTime() > maxMs) {
    throw new BadRequestError(
      `La vigencia máxima de una alerta es de ${MAX_VIGENCIA_ALERTA_DIAS} días`,
    );
  }
  return fecha;
}
