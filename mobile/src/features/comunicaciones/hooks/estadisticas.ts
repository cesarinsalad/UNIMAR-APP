import { useQuery } from '@tanstack/react-query';

import { estadisticasComunicado } from '../api/comunicados.api';
import type { TipoComunicado } from '../types';
import type { Rol } from '@/features/identidad/types';

/**
 * RBAC de estadísticas — espejo del shared kernel `puedeVerEstadisticas`
 * del BFF: ADMIN (solo comunicados normales), el autor, o el COMUNICADOR
 * cuyo decanato está en la audiencia (audiencia global [] = entre
 * comunicadores). El cliente nunca decide el permiso final: solo evita
 * disparar peticiones 403-aseguro.
 */
export function puedeVerEstadisticas(
  rol: Rol | null,
  esAutor: boolean,
  audienciasDecanato: number[],
  decanatoPropio: number | null,
  tipo: TipoComunicado = 'COMUNICADO',
): boolean {
  if (!rol) return false;
  if (rol === 'ADMIN') return tipo !== 'AVISO_DECANATO';
  if (esAutor) return true;
  if (rol !== 'COMUNICADOR') return false;
  if (audienciasDecanato.length === 0) return true;
  return decanatoPropio !== null && audienciasDecanato.includes(decanatoPropio);
}

/** "1 lectura" / "N lecturas". */
export function etiquetaLecturas(n: number): string {
  return n === 1 ? '1 lectura' : `${n} lecturas`;
}

/**
 * Contador de lecturas del comunicado. `enabled` evita que un usuario sin
 * permiso dispare la petición (que sería 403 a seguro).
 */
export function useEstadisticas(comunicadoId: string, habilitado: boolean) {
  return useQuery({
    queryKey: ['comunicados', 'estadisticas', comunicadoId],
    queryFn: () => estadisticasComunicado(comunicadoId),
    enabled: habilitado,
    staleTime: 60 * 1000,
  });
}

export interface TasasEstadisticas {
  /** lecturas / audiencia; null si no hay destinatarios. */
  recepcion: number | null;
  /** interesados / lecturas; null si aún no hay lecturas. */
  interes: number | null;
}

function tasaPorcentaje(numerador: number, denominador: number): number | null {
  if (denominador <= 0) return null;
  return Math.min(100, (numerador / denominador) * 100);
}

/**
 * Deriva los dos porcentajes de la vista de Estadísticas a partir de los
 * agregados del BFF. La recepción mide cuántos destinatarios abrieron; el
 * interés, cuántos lectores confirmaron relevancia.
 */
export function calcularTasasEstadisticas({
  lecturas,
  interesados,
  audiencia,
}: {
  lecturas: number;
  interesados: number;
  audiencia: number;
}): TasasEstadisticas {
  return {
    recepcion: tasaPorcentaje(lecturas, audiencia),
    interes: tasaPorcentaje(interesados, lecturas),
  };
}

/** "66,7%" o "—" cuando no hay denominador. */
export function formatearPorcentajeEstadistica(valor: number | null): string {
  if (valor === null) return '—';
  return `${valor.toFixed(1).replace('.', ',')}%`;
}
