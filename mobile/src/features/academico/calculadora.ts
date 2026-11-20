export const NOTA_MIN_CALCULADORA = 1;
export const NOTA_MAX_CALCULADORA = 20;
export const NOTA_APROBATORIA_CALCULADORA = 9.5;
export const PONDERACION_MAX_TOTAL = 100;
export const MAX_EVALUACIONES = 20;

export interface EvaluacionEntrada {
  id: string;
  nota: string;
  ponderacion: string;
}

export interface EvaluacionCalculada {
  id: string;
  notaNumerica: number | null;
  ponderacionNumerica: number | null;
  aporte: number | null;
  errorNota: string | null;
  errorPonderacion: string | null;
  validaParaCalculo: boolean;
}

export type EstadoAprobacionCalculadora =
  | 'sinDatos'
  | 'enProgreso'
  | 'aprobada'
  | 'reprobada';

export type ProyeccionAprobacion =
  | { tipo: 'asegurada' }
  | { tipo: 'alcanzable'; notaNecesaria: number; ponderacionRestante: number }
  | { tipo: 'inalcanzable'; notaNecesaria: number; ponderacionRestante: number };

export interface ResultadoCalculadora {
  filas: EvaluacionCalculada[];
  ponderacionAsignada: number;
  ponderacionDisponible: number;
  ponderacionEvaluada: number;
  excedePonderacion: boolean;
  puntosAcumulados: number | null;
  promedioEvaluado: number | null;
  esFinal: boolean;
  estado: EstadoAprobacionCalculadora;
  proyeccion: ProyeccionAprobacion | null;
  tieneErrores: boolean;
}

export function redondear2(valor: number): number {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

/** Formatea una nota con dos decimales y coma (`15.2` → `'15,20'`). */
export function formatearNotaDecimal(valor: number): string {
  return redondear2(valor).toFixed(2).replace('.', ',');
}

/** Formatea porcentaje sin decimales redundantes (`40` → `'40%'`, `33.33` → `'33,33%'`). */
export function formatearPorcentaje(valor: number): string {
  const r = redondear2(valor);
  const texto = Number.isInteger(r)
    ? String(r)
    : r.toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
  return `${texto}%`;
}

export function crearEvaluacionesIniciales(): EvaluacionEntrada[] {
  return [
    { id: 'ev-1', nota: '', ponderacion: '' },
    { id: 'ev-2', nota: '', ponderacion: '' },
  ];
}

/**
 * Normaliza `,` → `.` y admite vacío o hasta 3 dígitos enteros y 2
 * decimales (`"14."` permitido como estado intermedio de escritura; `"."`
 * solo, negativos o texto se rechazan con `null`).
 */
export function sanitizarEntradaDecimal(texto: string): string | null {
  const limpio = texto.replace(/,/g, '.').trim();
  if (limpio === '') return '';
  if (limpio === '.') return null;
  if (!/^\d{0,3}(\.\d{0,2})?$/.test(limpio)) return null;
  return limpio;
}

export function parsearNumeroDecimal(texto: string): number | null {
  const limpio = sanitizarEntradaDecimal(texto);
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

export interface ResultadoValidacionCampo {
  aceptado: boolean;
  valor: string;
  aviso: string | null;
}

/**
 * Valida la escritura en el campo de nota: permite `"0"` intermedio para
 * escribir `"01"`..`"09"` y bloquea valores superiores a 20.
 */
export function validarCambioNota(textoNuevo: string): ResultadoValidacionCampo {
  const sanitizado = sanitizarEntradaDecimal(textoNuevo);
  if (sanitizado === null) {
    return { aceptado: false, valor: '', aviso: null };
  }
  if (sanitizado === '') {
    return { aceptado: true, valor: '', aviso: null };
  }
  const numero = parsearNumeroDecimal(sanitizado);
  if (numero !== null && numero > NOTA_MAX_CALCULADORA) {
    return {
      aceptado: false,
      valor: '',
      aviso: 'La nota máxima permitida es 20 puntos.',
    };
  }
  return { aceptado: true, valor: sanitizado, aviso: null };
}

/**
 * Valida la escritura en el campo de ponderación impidiendo que el total
 * acumulado entre todas las evaluaciones supere el 100%.
 */
export function validarCambioPonderacion(
  textoNuevo: string,
  ponderacionOtrasFilas: number,
): ResultadoValidacionCampo {
  const sanitizado = sanitizarEntradaDecimal(textoNuevo);
  if (sanitizado === null) {
    return { aceptado: false, valor: '', aviso: null };
  }
  if (sanitizado === '') {
    return { aceptado: true, valor: '', aviso: null };
  }
  const maximoPermitido = redondear2(Math.max(0, PONDERACION_MAX_TOTAL - ponderacionOtrasFilas));
  const numero = parsearNumeroDecimal(sanitizado);
  if (numero !== null && numero > maximoPermitido + 1e-9) {
    const aviso =
      maximoPermitido <= 0
        ? 'Ya alcanzaste el 100% de ponderación.'
        : `El total no puede superar 100% (máximo disponible: ${formatearPorcentaje(maximoPermitido)}).`;
    return { aceptado: false, valor: '', aviso };
  }
  return { aceptado: true, valor: sanitizado, aviso: null };
}

export function calcularNotas(evaluaciones: EvaluacionEntrada[]): ResultadoCalculadora {
  const filas: EvaluacionCalculada[] = [];
  let sumaPondAsignada = 0;
  let sumaPondEvaluada = 0;
  let sumaPonderada = 0;
  let tieneErrores = false;

  for (const ev of evaluaciones) {
    const notaTxt = ev.nota.trim();
    const pondTxt = ev.ponderacion.trim();

    const notaParsed = parsearNumeroDecimal(notaTxt);
    const pondParsed = parsearNumeroDecimal(pondTxt);

    let errorNota: string | null = null;
    let notaValida: number | null = null;
    if (notaTxt !== '') {
      if (
        notaParsed === null ||
        notaParsed < NOTA_MIN_CALCULADORA ||
        notaParsed > NOTA_MAX_CALCULADORA
      ) {
        errorNota = 'La nota debe estar entre 01 y 20';
        tieneErrores = true;
      } else {
        notaValida = notaParsed;
      }
    }

    let errorPonderacion: string | null = null;
    let pondValida: number | null = null;
    if (pondTxt !== '') {
      if (pondParsed === null || pondParsed <= 0 || pondParsed > PONDERACION_MAX_TOTAL) {
        errorPonderacion = 'Debe ser mayor a 0% y hasta 100%';
        tieneErrores = true;
      } else {
        pondValida = pondParsed;
      }
    }

    if (pondValida !== null) {
      sumaPondAsignada += pondValida;
    }

    const validaParaCalculo = notaValida !== null && pondValida !== null;
    let aporte: number | null = null;
    if (validaParaCalculo && notaValida !== null && pondValida !== null) {
      const producto = notaValida * pondValida;
      sumaPonderada += producto;
      sumaPondEvaluada += pondValida;
      aporte = redondear2(producto / PONDERACION_MAX_TOTAL);
    }

    filas.push({
      id: ev.id,
      notaNumerica: notaValida,
      ponderacionNumerica: pondValida,
      aporte,
      errorNota,
      errorPonderacion,
      validaParaCalculo,
    });
  }

  const ponderacionAsignada = redondear2(sumaPondAsignada);
  const ponderacionEvaluada = redondear2(sumaPondEvaluada);
  const excedePonderacion = ponderacionAsignada > PONDERACION_MAX_TOTAL + 1e-9;
  const ponderacionDisponible = redondear2(Math.max(0, PONDERACION_MAX_TOTAL - ponderacionAsignada));

  if (excedePonderacion) {
    tieneErrores = true;
  }

  if (excedePonderacion || ponderacionEvaluada <= 0) {
    return {
      filas,
      ponderacionAsignada,
      ponderacionDisponible,
      ponderacionEvaluada,
      excedePonderacion,
      puntosAcumulados: null,
      promedioEvaluado: null,
      esFinal: false,
      estado: 'sinDatos',
      proyeccion: null,
      tieneErrores,
    };
  }

  const puntosAcumulados = redondear2(sumaPonderada / PONDERACION_MAX_TOTAL);
  const promedioEvaluado = redondear2(sumaPonderada / sumaPondEvaluada);
  const esFinal = Math.abs(ponderacionEvaluada - PONDERACION_MAX_TOTAL) < 1e-6;

  if (esFinal) {
    return {
      filas,
      ponderacionAsignada,
      ponderacionDisponible,
      ponderacionEvaluada: PONDERACION_MAX_TOTAL,
      excedePonderacion: false,
      puntosAcumulados,
      promedioEvaluado,
      esFinal: true,
      estado: puntosAcumulados >= NOTA_APROBATORIA_CALCULADORA ? 'aprobada' : 'reprobada',
      proyeccion: null,
      tieneErrores,
    };
  }

  const ponderacionRestante = redondear2(PONDERACION_MAX_TOTAL - ponderacionEvaluada);
  let proyeccion: ProyeccionAprobacion;
  if (puntosAcumulados >= NOTA_APROBATORIA_CALCULADORA) {
    proyeccion = { tipo: 'asegurada' };
  } else {
    const notaNecesariaRaw =
      ((NOTA_APROBATORIA_CALCULADORA - sumaPonderada / PONDERACION_MAX_TOTAL) *
        PONDERACION_MAX_TOTAL) /
      ponderacionRestante;
    const notaNecesaria = Math.max(
      NOTA_MIN_CALCULADORA,
      Math.ceil((notaNecesariaRaw - 1e-9) * 100) / 100,
    );
    proyeccion =
      notaNecesaria > NOTA_MAX_CALCULADORA
        ? { tipo: 'inalcanzable', notaNecesaria, ponderacionRestante }
        : { tipo: 'alcanzable', notaNecesaria, ponderacionRestante };
  }

  return {
    filas,
    ponderacionAsignada,
    ponderacionDisponible,
    ponderacionEvaluada,
    excedePonderacion: false,
    puntosAcumulados,
    promedioEvaluado,
    esFinal: false,
    estado: 'enProgreso',
    proyeccion,
    tieneErrores,
  };
}
