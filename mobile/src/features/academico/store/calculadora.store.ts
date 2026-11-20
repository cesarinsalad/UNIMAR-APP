import { create } from 'zustand';

import {
  MAX_EVALUACIONES,
  PONDERACION_MAX_TOTAL,
  crearEvaluacionesIniciales,
  parsearNumeroDecimal,
  redondear2,
  validarCambioNota,
  validarCambioPonderacion,
  type EvaluacionEntrada,
} from '../calculadora';

export interface AvisoLimiteCalculadora {
  filaId: string;
  mensaje: string;
}

interface CalculadoraState {
  evaluaciones: EvaluacionEntrada[];
  avisoLimite: AvisoLimiteCalculadora | null;
  siguienteId: number;
}

interface CalculadoraActions {
  actualizarNota: (id: string, textoNuevo: string) => void;
  actualizarPonderacion: (id: string, textoNuevo: string) => void;
  agregarEvaluacion: () => void;
  eliminarEvaluacion: (id: string) => void;
  limpiar: () => void;
}

export type CalculadoraStore = CalculadoraState & CalculadoraActions;

function sumaPonderaciones(evaluaciones: EvaluacionEntrada[], excluirId?: string): number {
  const total = evaluaciones.reduce((suma, ev) => {
    if (excluirId && ev.id === excluirId) return suma;
    const p = parsearNumeroDecimal(ev.ponderacion);
    if (p === null || p <= 0 || p > PONDERACION_MAX_TOTAL) return suma;
    return suma + p;
  }, 0);
  return redondear2(total);
}

/**
 * Estado en memoria de la calculadora de notas (sin persistencia): conserva
 * los cálculos al cambiar entre Horario / Notas / Calculadora o al
 * consultar el detalle de una materia.
 */
export const useCalculadoraStore = create<CalculadoraStore>((set) => ({
  evaluaciones: crearEvaluacionesIniciales(),
  avisoLimite: null,
  siguienteId: 3,

  actualizarNota: (id, textoNuevo) =>
    set((state) => {
      const resultado = validarCambioNota(textoNuevo);
      if (!resultado.aceptado) {
        if (!resultado.aviso) return state;
        return {
          avisoLimite: { filaId: id, mensaje: resultado.aviso },
        };
      }
      return {
        avisoLimite: null,
        evaluaciones: state.evaluaciones.map((ev) =>
          ev.id === id ? { ...ev, nota: resultado.valor } : ev,
        ),
      };
    }),

  actualizarPonderacion: (id, textoNuevo) =>
    set((state) => {
      const otras = sumaPonderaciones(state.evaluaciones, id);
      const resultado = validarCambioPonderacion(textoNuevo, otras);
      if (!resultado.aceptado) {
        if (!resultado.aviso) return state;
        return {
          avisoLimite: { filaId: id, mensaje: resultado.aviso },
        };
      }
      return {
        avisoLimite: null,
        evaluaciones: state.evaluaciones.map((ev) =>
          ev.id === id ? { ...ev, ponderacion: resultado.valor } : ev,
        ),
      };
    }),

  agregarEvaluacion: () =>
    set((state) => {
      if (state.evaluaciones.length >= MAX_EVALUACIONES) return state;
      if (sumaPonderaciones(state.evaluaciones) >= PONDERACION_MAX_TOTAL) return state;

      const nueva: EvaluacionEntrada = {
        id: `ev-${state.siguienteId}`,
        nota: '',
        ponderacion: '',
      };
      return {
        avisoLimite: null,
        evaluaciones: [...state.evaluaciones, nueva],
        siguienteId: state.siguienteId + 1,
      };
    }),

  eliminarEvaluacion: (id) =>
    set((state) => {
      if (state.evaluaciones.length <= 1) return state;
      return {
        avisoLimite: null,
        evaluaciones: state.evaluaciones.filter((ev) => ev.id !== id),
      };
    }),

  limpiar: () =>
    set({
      evaluaciones: crearEvaluacionesIniciales(),
      avisoLimite: null,
      siguienteId: 3,
    }),
}));
