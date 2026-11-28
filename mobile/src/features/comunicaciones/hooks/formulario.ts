import {
  MAX_TAMANO_ADJUNTO_BYTES,
  MIMES_PERMITIDOS,
  TAMANO_MAX_MB,
  TRIMESTRES_SEGMENTACION,
} from '../types';
import type { Rol } from '@/features/identidad/types';
import type { InputComunicado } from '../api/comunicados.api';
import type { MimePermitido, TipoComunicado } from '../types';

/** Alias local para no repetir el largo en cada check. */
const MIMES: readonly MimePermitido[] = MIMES_PERMITIDOS;

export interface ErroresAdjunto {
  nombre: string | null;
  mimeType: string | null;
  tamano: string | null;
}

export interface ErroresFormulario {
  titulo: string | null;
  cuerpo: string | null;
  audiencia: string | null;
}

const SIN_ERRORES: ErroresFormulario = {
  titulo: null,
  cuerpo: null,
  audiencia: null,
};

/** Espeja crearComunicadoSchema del BFF: validación 400 evitable antes de enviar. */
export function validarFormularioComunicado(input: Partial<InputComunicado>): ErroresFormulario {
  const errores: ErroresFormulario = { ...SIN_ERRORES };
  if (input.titulo !== undefined) {
    if (input.titulo.trim().length === 0) {
      errores.titulo = 'El título es requerido';
    } else if (input.titulo.length > 200) {
      errores.titulo = 'Máximo 200 caracteres';
    }
  }
  if (input.cuerpo !== undefined) {
    if (input.cuerpo.trim().length === 0) {
      errores.cuerpo = 'El cuerpo es requerido';
    } else if (input.cuerpo.length > 5000) {
      errores.cuerpo = 'Máximo 5000 caracteres';
    }
  }
  if (Array.isArray(input.decanatoIds)) {
    if (input.decanatoIds.some((d) => !Number.isInteger(d) || d <= 0)) {
      errores.audiencia = 'Audiencia inválida';
    }
  }
  if (Array.isArray(input.carreraIds)) {
    if (input.carreraIds.some((c) => !Number.isInteger(c) || c <= 0)) {
      errores.audiencia = 'Audiencia inválida';
    }
  }
  if (Array.isArray(input.pensumIds)) {
    if (input.pensumIds.some((p) => !Number.isInteger(p) || p <= 0)) {
      errores.audiencia = 'Audiencia inválida';
    }
  }
  if (Array.isArray(input.trimestres)) {
    const validos: readonly string[] = TRIMESTRES_SEGMENTACION;
    if (input.trimestres.some((t) => !validos.includes(t))) {
      errores.audiencia = 'Audiencia inválida';
    }
  }
  return errores;
}

/**
 * Descarta carreras cuyos decanatos dejaron de estar seleccionados.
 * Con `decanatoIds` vacío (Toda la universidad), no puede quedar ninguna carrera.
 */
export function filtrarCarrerasPorDecanatos(
  carreraIds: readonly number[],
  decanatoIds: readonly number[],
  carreras: readonly { id: number; decanatoId: number }[],
): number[] {
  if (decanatoIds.length === 0 || carreraIds.length === 0) return [];
  const decanatosSet = new Set(decanatoIds);
  const carrerasPermitidas = new Set(
    carreras.filter((c) => decanatosSet.has(c.decanatoId)).map((c) => c.id),
  );
  return carreraIds.filter((id) => carrerasPermitidas.has(id));
}

/** true si al menos un error no nulo. */
export function tieneErrores(e: ErroresFormulario): boolean {
  return e.titulo !== null || e.cuerpo !== null || e.audiencia !== null;
}

/**
 * Descarta pensums cuyas carreras dejaron de estar seleccionadas.
 *
 * El pensum es un filtro independiente: si no hay carreras explícitas, el
 * plan sigue siendo válido porque ya identifica su carrera. Si hay carreras,
 * solo sobreviven los planes de esas carreras.
 */
export function filtrarPensumsPorCarreras(
  pensumIds: readonly number[],
  carreraIds: readonly number[],
  pensums: readonly { id: number; carreraId: number }[],
): number[] {
  if (pensumIds.length === 0) return [];
  if (carreraIds.length === 0) return [...pensumIds];
  const carrerasSet = new Set(carreraIds);
  const permitidos = new Set(
    pensums.filter((p) => carrerasSet.has(p.carreraId)).map((p) => p.id),
  );
  return pensumIds.filter((id) => permitidos.has(id));
}

/**
 * Anti-global (contrato crearComunicado): un COMUNICADOR solo puede
 * dirigirse a su propio decanato y nunca sin audiencia ([] = GLOBAL). El
 * ADMIN no tiene esta restricción.
 */
export function clampAudiencia(
  rol: Rol,
  decanato_id: number | null,
  seleccion: number[],
  tipo: TipoComunicado = 'COMUNICADO',
): number[] {
  // Un aviso siempre pertenece al decanato emisor; no existe aviso global.
  if (tipo === 'AVISO_DECANATO') {
    return rol === 'COMUNICADOR' && decanato_id !== null
      ? [decanato_id]
      : seleccion;
  }
  if (rol === 'COMUNICADOR') {
    return decanato_id !== null ? [decanato_id] : [];
  }
  return seleccion;
}

/**
 * Valida las reglas del Aviso antes de llegar al 400/403 del BFF. El servidor
 * vuelve a comprobarlas: ocultar el toggle no es una barrera de seguridad.
 */
export function validarAvisoDecanato(input: {
  tipo: TipoComunicado;
  rol: Rol;
  decanatoId: number | null;
  decanatoIds: number[];
}): string | null {
  if (input.tipo !== 'AVISO_DECANATO') return null;
  if (input.rol !== 'COMUNICADOR') {
    return 'Solo un comunicador de decanato puede emitir avisos.';
  }
  if (input.decanatoId === null) {
    return 'Tu cuenta no tiene decanato asignado.';
  }
  if (
    input.decanatoIds.length !== 1 ||
    input.decanatoIds[0] !== input.decanatoId
  ) {
    return 'El aviso debe pertenecer exactamente a tu decanato.';
  }
  return null;
}

// ─── Adjuntos (espejo de adjuntosSchemas del BFF) ──────────────────────────

/** La declaración única de `ErroresAdjunto` vive arriba (línea 12). */

/**
 * Validación de un archivo antes de pedir URL firmada (evita el 400).
 * Espeja `solicitarUrlCargaSchema`: nombre 1..255, mimes de la lista
 * permitida, tamaño positivo y ≤ 5 MB.
 */
export function validarAdjunto(input: {
  nombre: string;
  mimeType: string;
  tamano: number;
}): ErroresAdjunto {
  const errores: ErroresAdjunto = { nombre: null, mimeType: null, tamano: null };
  if (input.nombre.trim().length === 0) {
    errores.nombre = 'El nombre es requerido';
  } else if (input.nombre.length > 255) {
    errores.nombre = 'Máximo 255 caracteres';
  }
  if (!(MIMES as readonly string[]).includes(input.mimeType)) {
    errores.mimeType = 'Tipo de archivo no permitido (solo PDF, PNG o JPEG)';
  }
  if (!Number.isInteger(input.tamano) || input.tamano <= 0) {
    errores.tamano = 'Tamaño inválido';
  } else if (input.tamano > MAX_TAMANO_ADJUNTO_BYTES) {
    errores.tamano = `El tamaño máximo es ${TAMANO_MAX_MB} MB`;
  }
  return errores;
}

/** true si al menos un error del adjunto no es nulo. */
export function tieneErroresAdjunto(e: ErroresAdjunto): boolean {
  return e.nombre !== null || e.mimeType !== null || e.tamano !== null;
}

/** Tamaño legible: B / KB / MB con un decimal desde KB. */
export function formatearTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
