import { ApiError } from '@/shared/api/axios';
import type { Rol } from '@/features/identidad/types';
import type { TipoEvento } from '../types';

export interface ErroresEvento {
  titulo: string | null;
  descripcion: string | null;
  lugar: string | null;
  rango: string | null;
}

const SIN_ERRORES: ErroresEvento = { titulo: null, descripcion: null, lugar: null, rango: null };

/** Espeja crearEventoSchema del BFF (fail-fast antes del 400). */
export function validarFormularioEvento(input: {
  titulo: string;
  descripcion: string | null;
  lugar: string | null;
  inicio: Date;
  fin: Date | null;
}): ErroresEvento {
  const errores: ErroresEvento = { ...SIN_ERRORES };
  if (input.titulo.trim().length === 0) {
    errores.titulo = 'Escribe un título para el evento.';
  } else if (input.titulo.length > 200) {
    errores.titulo = 'El título es demasiado largo (máximo 200 caracteres).';
  }
  if (input.descripcion !== null && input.descripcion.length > 2000) {
    errores.descripcion = 'La descripción es demasiado larga (máximo 2000 caracteres).';
  }
  if (input.lugar !== null) {
    if (input.lugar.trim().length === 0) {
      errores.lugar = 'Escribe una ubicación válida o deja el campo en blanco.';
    } else if (input.lugar.length > 120) {
      errores.lugar = 'La ubicación es demasiado larga (máximo 120 caracteres).';
    }
  }
  if (input.fin !== null && input.fin.getTime() < input.inicio.getTime()) {
    errores.rango = 'La hora de finalización debe ser posterior a la hora de inicio.';
  }
  return errores;
}

const MENSAJE_RED =
  'No pudimos conectarnos con el servidor. Revisa tu conexión a internet e inténtalo de nuevo.';
const MENSAJE_DATOS_INVALIDOS =
  'Algunos datos del formulario no son válidos. Revisa los campos e inténtalo de nuevo.';

/**
 * Traduce errores de red, HTTP o validación Zod del backend en mensajes
 * claros para cualquier usuario (sin nombres de columnas ni jerga técnica).
 */
export function mensajeErrorEvento(error: unknown): string {
  if (!(error instanceof ApiError)) return MENSAJE_RED;

  if (
    error.status === 0 ||
    /network error|timeout|failed to fetch|err_network/i.test(error.message)
  ) {
    return MENSAJE_RED;
  }
  if (error.status === 401) {
    return 'Tu sesión expiró. Vuelve a iniciar sesión para continuar.';
  }
  if (error.status === 403) {
    const limpio = error.message.trim();
    if (
      !limpio ||
      limpio === 'Acceso denegado' ||
      /se requiere rol|\b(ADMIN|COMUNICADOR|ESTUDIANTE|RLS)\b/i.test(limpio)
    ) {
      return 'No tienes permiso para realizar esta acción.';
    }
    return limpio;
  }
  if (error.status === 404) {
    return 'No encontramos este evento. Es posible que haya sido eliminado.';
  }
  if (error.status >= 500) {
    return 'Ocurrió un problema en el servidor al guardar el evento. Inténtalo de nuevo en unos momentos.';
  }

  const crudo = error.message.trim();
  if (
    !crudo ||
    /invalid input|\bexpected\b|\breceived\b|request failed|status code|^\s*body:/i.test(crudo)
  ) {
    return MENSAJE_DATOS_INVALIDOS;
  }

  const partesLimpias = crudo
    .split(';')
    .map((parte) => parte.trim().replace(/^[a-z0-9_.]+\s*:\s*/i, '').trim())
    .filter((parte) => parte.length > 0);

  if (partesLimpias.length === 0) return MENSAJE_DATOS_INVALIDOS;

  const resultado = partesLimpias.join(' ');
  if (/\b(fin_at|inicio_at|dia_completo|recordatorio_minutos|decanato_ids)\b/i.test(resultado)) {
    return MENSAJE_DATOS_INVALIDOS;
  }
  return resultado;
}

export function tieneErroresEvento(e: ErroresEvento): boolean {
  return (
    e.titulo !== null || e.descripcion !== null || e.lugar !== null || e.rango !== null
  );
}

/** Nada sensible por defecto: "hoy + 1h" al minuto en punto. */
export function nuevaFechaSana(): Date {
  const ahora = new Date();
  return new Date(
    ahora.getFullYear(),
    ahora.getMonth(),
    ahora.getDate(),
    ahora.getHours() + 1,
    0, 0, 0,
  );
}

/**
 * Opción A (decisión de diseño 4b): el fin SIEMPRE existe con default
 * inicio+1h; el toggle "Todo el día" lleva inicio/fin a los límites del día
 * local y oculta los pickers de hora.
 */
export function finPredeterminado(inicio: Date): Date {
  return new Date(inicio.getTime() + 60 * 60 * 1000);
}

/**
 * Aplica el toggle diaCompleto: inicio 00:00 y fin 23:59:59.999 del mismo
 * día local. Si se desactiva, devuelve el par tal cual lo que ya amaravejaba
 * el usuario (llamado solo al toggle para preservar horas elegidas).
 */
export function ajustarDiaCompleto(
  inicio: Date,
  fin: Date | null,
  activo: boolean,
): { inicio: Date; fin: Date | null } {
  if (!activo) return { inicio, fin };
  const nuevoInicio = new Date(
    inicio.getFullYear(),
    inicio.getMonth(),
    inicio.getDate(),
    0, 0, 0, 0,
  );
  const nuevoFin = new Date(
    inicio.getFullYear(),
    inicio.getMonth(),
    inicio.getDate(),
    23, 59, 59, 999,
  );
  return { inicio: nuevoInicio, fin: fin !== null ? nuevoFin : null };
}

/**
 * Sincroniza `inicio` y `fin` al cambiar la fecha del evento:
 * - Con "todo el día" activo, mantiene los límites del nuevo día local.
 * - Con hora de fin activa, traslada el año/mes/día de `finActual`
 *   conservando su hora (o `inicio + 1h` si no había fin o quedaría antes).
 */
export function sincronizarCambioFecha(
  nuevaFecha: Date,
  finActual: Date | null,
  conFin: boolean,
  diaCompleto: boolean,
): { inicio: Date; fin: Date | null } {
  if (diaCompleto) {
    return ajustarDiaCompleto(
      nuevaFecha,
      conFin ? (finActual ?? finPredeterminado(nuevaFecha)) : null,
      true,
    );
  }
  if (!conFin) return { inicio: nuevaFecha, fin: null };
  if (!finActual) return { inicio: nuevaFecha, fin: finPredeterminado(nuevaFecha) };

  const nuevoFin = new Date(finActual.getTime());
  nuevoFin.setFullYear(
    nuevaFecha.getFullYear(),
    nuevaFecha.getMonth(),
    nuevaFecha.getDate(),
  );
  if (nuevoFin.getTime() < nuevaFecha.getTime()) {
    return { inicio: nuevaFecha, fin: finPredeterminado(nuevaFecha) };
  }
  return { inicio: nuevaFecha, fin: nuevoFin };
}

/**
 * Sincroniza `inicio` y `fin` al cambiar la hora de inicio: si `fin` existe
 * y es posterior al nuevo inicio se conserva; si quedaría igual o anterior
 * se desplaza automáticamente a `inicio + 1h`.
 */
export function sincronizarCambioHoraInicio(
  nuevoInicio: Date,
  finActual: Date | null,
  conFin: boolean,
): { inicio: Date; fin: Date | null } {
  if (!conFin) return { inicio: nuevoInicio, fin: null };
  if (finActual === null || finActual.getTime() <= nuevoInicio.getTime()) {
    return { inicio: nuevoInicio, fin: finPredeterminado(nuevoInicio) };
  }
  return { inicio: nuevoInicio, fin: finActual };
}

export interface PresetRecordatorio {
  etiqueta: string;
  /** null = sin recordatorio (campo absent/null en el contrato). */
  minutos: number | null;
}

export const PRESETS_RECORDATORIO: PresetRecordatorio[] = [
  { etiqueta: 'Sin recordatorio', minutos: null },
  { etiqueta: '15 minutos antes', minutos: 15 },
  { etiqueta: '30 minutos antes', minutos: 30 },
  { etiqueta: '1 hora antes', minutos: 60 },
  { etiqueta: '1 día antes', minutos: 1440 },
];

/**
 * Etiqueta legible del recordatorio: reutiliza los presets conocidos y
 * genera texto para valores arbitrarios (el contrato admite cualquier
 * int ≥ 0). null = sin recordatorio (sin chip).
 */
export function etiquetaRecordatorioMinutos(minutos: number | null): string | null {
  if (minutos === null) return null;
  const preset = PRESETS_RECORDATORIO.find((p) => p.minutos === minutos);
  if (preset) return `Avisa ${preset.etiqueta.replace(/ antes$/, '').toLowerCase()} antes`;
  if (minutos < 60) return `Avisa ${minutos} min antes`;
  if (minutos % 60 === 0) {
    const horas = minutos / 60;
    return horas === 1 ? 'Avisa 1 hora antes' : `Avisa ${horas} h antes`;
  }
  return `Avisa ${(minutos / 60).toFixed(1)} h antes`;
}

/**
 * Anti-global de eventos: OFICIAL + COMUNICADOR → fijo su decanato ([]
 * prohibido). PERSONAL/INSTITUCIONAL/FERIADO → no aplica (null: siempre
 * GLOBAL, el BFF rechaza audiencia). ADMIN → selección libre, incluido
 * [] (GLOBAL).
 */
export function audienciaParaEvento(
  rol: Rol | 'ESTUDIANTE',
  tipo: TipoEvento,
  decanato_id: number | null,
  seleccion: number[] | null,
): number[] | null {
  if (tipo === 'PERSONAL' || tipo === 'INSTITUCIONAL' || tipo === 'FERIADO') return null;
  if (rol === 'COMUNICADOR') {
    return decanato_id !== null ? [decanato_id] : null;
  }
  return seleccion ?? [];
}
