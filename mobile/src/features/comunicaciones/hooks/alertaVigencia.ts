export const MIN_TITULO_ALERTA = 5;
export const MAX_TITULO_ALERTA = 120;
export const MIN_MENSAJE_ALERTA = 10;
export const MAX_MENSAJE_ALERTA = 600;
export const MIN_VIGENCIA_ALERTA_MINUTOS = 15;
export const MAX_VIGENCIA_ALERTA_DIAS = 7;

export type PresetVigencia = '4h' | '12h' | 'fin_dia' | '24h' | '48h' | 'personalizada';

export const PRESETS_VIGENCIA: readonly {
  clave: PresetVigencia;
  etiqueta: string;
}[] = [
  { clave: '4h', etiqueta: '4 h' },
  { clave: '12h', etiqueta: '12 h' },
  { clave: 'fin_dia', etiqueta: 'Fin del día' },
  { clave: '24h', etiqueta: '24 h' },
  { clave: '48h', etiqueta: '48 h' },
  { clave: 'personalizada', etiqueta: 'Personalizada' },
] as const;

export interface ErroresFormularioAlerta {
  titulo?: string;
  mensaje?: string;
  expiraAt?: string;
}

export function calcularExpiraDesdePreset(
  preset: Exclude<PresetVigencia, 'personalizada'>,
  ahora: Date = new Date(),
): Date {
  const baseMs = ahora.getTime();
  switch (preset) {
    case '4h':
      return new Date(baseMs + 4 * 60 * 60 * 1000);
    case '12h':
      return new Date(baseMs + 12 * 60 * 60 * 1000);
    case '24h':
      return new Date(baseMs + 24 * 60 * 60 * 1000);
    case '48h':
      return new Date(baseMs + 48 * 60 * 60 * 1000);
    case 'fin_dia': {
      const fin = new Date(
        ahora.getFullYear(),
        ahora.getMonth(),
        ahora.getDate(),
        23,
        59,
        0,
        0,
      );
      const minMs = baseMs + MIN_VIGENCIA_ALERTA_MINUTOS * 60 * 1000;
      if (fin.getTime() < minMs) {
        fin.setDate(fin.getDate() + 1);
      }
      return fin;
    }
  }
}

function esMismoDiaLocal(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatearVigenciaAlerta(
  expiraAtIso: string,
  ahora: Date = new Date(),
): string {
  const fecha = new Date(expiraAtIso);
  if (Number.isNaN(fecha.getTime())) return 'Vigencia por confirmar';

  const hora = fecha.toLocaleTimeString('es-VE', {
    hour: 'numeric',
    minute: '2-digit',
  });

  if (esMismoDiaLocal(fecha, ahora)) {
    return `Vigente hasta hoy ${hora}`;
  }

  const manana = new Date(ahora);
  manana.setDate(manana.getDate() + 1);
  if (esMismoDiaLocal(fecha, manana)) {
    return `Vigente hasta mañana ${hora}`;
  }

  const dia = fecha.toLocaleDateString('es-VE', {
    day: 'numeric',
    month: 'short',
  });
  return `Vigente hasta ${dia}, ${hora}`;
}

export function validarFormularioAlerta(
  input: { titulo: string; mensaje: string; expiraAt: Date },
  ahora: Date = new Date(),
): ErroresFormularioAlerta {
  const errores: ErroresFormularioAlerta = {};
  const titulo = input.titulo.trim();
  const mensaje = input.mensaje.trim();

  if (titulo.length < MIN_TITULO_ALERTA) {
    errores.titulo = `El título debe tener al menos ${MIN_TITULO_ALERTA} caracteres.`;
  } else if (titulo.length > MAX_TITULO_ALERTA) {
    errores.titulo = `Máximo ${MAX_TITULO_ALERTA} caracteres.`;
  }

  if (mensaje.length < MIN_MENSAJE_ALERTA) {
    errores.mensaje = `El mensaje debe tener al menos ${MIN_MENSAJE_ALERTA} caracteres.`;
  } else if (mensaje.length > MAX_MENSAJE_ALERTA) {
    errores.mensaje = `Máximo ${MAX_MENSAJE_ALERTA} caracteres.`;
  }

  const expiraMs = input.expiraAt.getTime();
  if (Number.isNaN(expiraMs)) {
    errores.expiraAt = 'Selecciona una fecha de vigencia válida.';
  } else {
    const minMs = ahora.getTime() + MIN_VIGENCIA_ALERTA_MINUTOS * 60 * 1000;
    const maxMs = ahora.getTime() + MAX_VIGENCIA_ALERTA_DIAS * 24 * 60 * 60 * 1000;
    if (expiraMs < minMs) {
      errores.expiraAt = `La vigencia debe ser de al menos ${MIN_VIGENCIA_ALERTA_MINUTOS} minutos.`;
    } else if (expiraMs > maxMs) {
      errores.expiraAt = `La vigencia máxima es de ${MAX_VIGENCIA_ALERTA_DIAS} días.`;
    }
  }

  return errores;
}

export function tieneErroresAlerta(errores: ErroresFormularioAlerta): boolean {
  return Boolean(errores.titulo || errores.mensaje || errores.expiraAt);
}
