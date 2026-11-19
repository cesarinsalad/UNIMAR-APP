import type { Evento } from '../types';

/**
 * Reglas de pertenencia a la agenda, espejo de la consulta del BFF
 * (`incluir_oficiales=agregados`):
 *  - PERSONAL: siempre del dueño (RLS).
 *  - OFICIAL con audiencia de decanato: entra automáticamente para los
 *    usuarios de ese decanato (no se agrega ni se quita).
 *  - OFICIAL global (sin audiencia): opt-in vía `evento_participantes`.
 *  - INSTITUCIONAL / FERIADO: visibles para todos (RLS).
 */

/** True si el evento OFICIAL está dirigido al decanato del usuario. */
export function esDeMiDecanato(
  evento: Pick<Evento, 'tipo' | 'decanatoIds'>,
  decanatoId: number | null,
): boolean {
  return (
    evento.tipo === 'OFICIAL' &&
    decanatoId !== null &&
    evento.decanatoIds.includes(decanatoId)
  );
}

/**
 * True si el evento ya está en la agenda del usuario, espejo de la consulta
 * del BFF: PERSONAL/INSTITUCIONAL/FERIADO siempre; OFICIAL por participación
 * explícita o por audiencia de su decanato (automático y fijo).
 */
export function estaEnAgenda(
  evento: Pick<Evento, 'tipo' | 'decanatoIds' | 'participo'>,
  decanatoId: number | null,
): boolean {
  if (
    evento.tipo === 'PERSONAL' ||
    evento.tipo === 'INSTITUCIONAL' ||
    evento.tipo === 'FERIADO'
  ) {
    return true;
  }
  return evento.participo || esDeMiDecanato(evento, decanatoId);
}
