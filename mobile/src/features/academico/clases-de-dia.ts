import type { MateriaActualDTO } from './types';
import { minutosDeHora, ventanasDeMateria, type Ventana } from './proxima-clase';

/**
 * Estado de una clase respecto a `ahora` del día:
 * - `enCurso`: ahora ∈ [inicio, fin).
 * - `pasada`:  la ventana ya terminó (fin ≤ ahora).
 * - `futura`:  aún no empieza.
 * La agenda del Home atenua `pasada`, destaca `enCurso` (azul sello +
 * "Ahora") y pinta `futura` con la voz neutra del documento.
 */
export type EstadoClase = 'pasada' | 'enCurso' | 'futura';

export interface ClaseDia {
  materia: MateriaActualDTO;
  /** Inicio de la ventana de hoy. */
  inicio: Date;
  /** Fin de la ventana de hoy (siempre > inicio; ventanas incoherentes se descartan). */
  fin: Date;
  /** Aula exacta de la franja. */
  aula?: string;
  estado: EstadoClase;
}

/**
 * Todas las clases del día de `ahora`, en orden horario ascendente.
 *
 * Aplana las ventanas del horario estructurado (preferencia `franjas`,
 * fallback `dias_semana` + `hora_inicio/fin` — misma fuente que
 * `proximaClase`) quedándose solo con las del día ISO-8601 de `ahora`
 * (1=lun … 7=dom). Ventanas con `fin < inicio` se descartan como dato
 * incoherente.
 */
export function clasesDeDia(
  materias: MateriaActualDTO[],
  ahora: Date,
): ClaseDia[] {
  // getDay() da 0=domingo…6=sábado; el contrato usa ISO-8601 1=lun…7=dom.
  const diaIso = ahora.getDay() === 0 ? 7 : ahora.getDay();

  const clases: ClaseDia[] = [];
  for (const materia of materias) {
    for (const ventana of ventanasDeMateria(materia)) {
      if (ventana.dia !== diaIso) continue;
      const inicio = minutosDeHora(ventana.horaInicio, ahora);
      const fin = minutosDeHora(ventana.horaFin, ahora);
      if (fin.getTime() < inicio.getTime()) continue; // incoherente: descartado

      const ms = ahora.getTime();
      clases.push({
        materia,
        inicio,
        fin,
        aula: ventana.aula,
        estado:
          ms >= inicio.getTime() && ms < fin.getTime()
            ? 'enCurso'
            : ms >= fin.getTime()
              ? 'pasada'
              : 'futura',
      });
    }
  }

  return clases.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
}

export interface ProximaJornada {
  diaIso: number;
  offsetDias: number;
  cantidadClases: number;
  /** "HH:MM" de la primera sesión del día. */
  primeraHora: string;
}

export interface ResumenSemanaClases {
  /** Días ISO-8601 (1..7) ordenados ascendente que tienen al menos una ventana válida. */
  diasConClases: number[];
  /** Próximo día (offsetDias 1..7 desde `ahora`) que tiene clases, o null si no hay horario estructurado. */
  proximaJornada: ProximaJornada | null;
}

/**
 * Resume qué días de la semana tienen clases válidas y cuándo retoma el
 * estudiante a partir de mañana (`offsetDias` 1..7). Útil para el estado
 * "sin clases hoy" en Inicio.
 */
export function resumenSemanaClases(
  materias: MateriaActualDTO[],
  ahora: Date,
): ResumenSemanaClases {
  const porDia = new Map<number, Ventana[]>();

  for (const materia of materias) {
    for (const ventana of ventanasDeMateria(materia)) {
      if (ventana.dia < 1 || ventana.dia > 7) continue;
      const inicio = minutosDeHora(ventana.horaInicio, ahora);
      const fin = minutosDeHora(ventana.horaFin, ahora);
      if (fin.getTime() < inicio.getTime()) continue;
      const lista = porDia.get(ventana.dia) ?? [];
      lista.push(ventana);
      porDia.set(ventana.dia, lista);
    }
  }

  const diasConClases = [...porDia.keys()].sort((a, b) => a - b);

  let proximaJornada: ProximaJornada | null = null;
  for (let offsetDias = 1; offsetDias <= 7; offsetDias += 1) {
    const candidato = new Date(
      ahora.getFullYear(),
      ahora.getMonth(),
      ahora.getDate() + offsetDias,
    );
    const diaIso = candidato.getDay() === 0 ? 7 : candidato.getDay();
    const lista = porDia.get(diaIso);
    if (!lista || lista.length === 0) continue;

    let primeraHora = '';
    let minMs = Number.POSITIVE_INFINITY;
    for (const ventana of lista) {
      const ms = minutosDeHora(ventana.horaInicio, ahora).getTime();
      if (ms < minMs) {
        minMs = ms;
        primeraHora = ventana.horaInicio;
      }
    }

    proximaJornada = {
      diaIso,
      offsetDias,
      cantidadClases: lista.length,
      primeraHora,
    };
    break;
  }

  return { diasConClases, proximaJornada };
}
