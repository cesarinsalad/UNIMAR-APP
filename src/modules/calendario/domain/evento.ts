/**
 * Entidad del dominio Calendario.
 *
 * Un evento representa una entrada en el calendario institucional. Se divide
 * en tres naturalezas:
 *  - OFICIAL: creado por ADMIN o COMUNICADOR (este último solo para su
 *    propio decanato). Se difunde a una audiencia. Notifica al resto de
 *    usuarios afectados vía fan-out. El usuario puede agregarlo a su agenda
 *    vía la pivot `evento_participantes`.
 *  - PERSONAL: creado por cualquier usuario autenticado. Solo visible para
 *    su dueño.
 *  - INSTITUCIONAL: fechas fijas del calendario académico (solo ADMIN las
 *    crea). Visible para todos automáticamente; no se agrega ni se quita de
 *    la agenda: siempre está presente.
 *  - FERIADO: día no laborable del calendario institucional (puentes,
 *    recesos, efemérides). Mismo régimen que INSTITUCIONAL (solo ADMIN,
 *    visible a todos, sin participantes) — la diferencia es solo presentacional:
 *    la agenda y las tarjetas lo piden con su color propio.
 *
 * El campo `usuario_id` siempre está presente: es el "propietario/creador"
 * del evento, lo que permite que un ADMIN edite/elimine los oficiales que
 * él mismo creó (y los INSTITUCIONAL/FERIADO) sin necesidad de un campo
 * `creado_por` separado.
 */
export const TIPOS_EVENTO = ['OFICIAL', 'PERSONAL', 'INSTITUCIONAL', 'FERIADO'] as const;
export type TipoEvento = (typeof TIPOS_EVENTO)[number];

export interface Evento {
  id: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoEvento;
  usuarioId: string;
  inicioAt: Date;
  finAt: Date | null;
  diaCompleto: boolean;
  /** Ubicación opcional (aula, sala, edificio). */
  lugar: string | null;
  /**
   * Entidad organizadora derivada del creador (`usuario_id`):
   * `"Decanato de <nombre>"` si el creador pertenece a un decanato y no es ADMIN;
   * `"UNIMAR"` si el creador es ADMIN o no tiene decanato asociado.
   */
  organizadorNombre: string;
  createdAt: Date;
  /** Solo aplica a eventos OFICIALES; `[]` = GLOBAL. */
  decanatoIds: number[];
  /**
   * True si el usuario autenticado agregó el evento a su agenda
   * (fila en `evento_participantes`). Los casos de uso lo decoran con las
   * participaciones del claim actual; en contextos sin usuario (job del
   * sistema) queda en false.
   */
  participo: boolean;
}

export interface CrearEventoInput {
  titulo: string;
  descripcion?: string | null;
  tipo: TipoEvento;
  /** ISO 8601 string (validado por Zod en la capa HTTP). */
  inicioAt: string;
  finAt?: string | null;
  diaCompleto?: boolean;
  lugar?: string | null;
  /** Audiencia: aplica solo a OFICIAL; `[]` = GLOBAL. */
  decanatoIds?: number[];
}

/** No se permite cambiar el tipo de un evento (semánticamente incompatible). */
export type EditarEventoInput = Partial<Omit<CrearEventoInput, 'tipo'>>;

export const HITOS_RECORDATORIO = ['DIA_ANTES', 'PROXIMO'] as const;
export type HitoRecordatorio = (typeof HITOS_RECORDATORIO)[number];

export interface RecordatorioPendiente {
  evento: Evento;
  hito: HitoRecordatorio;
}

export function textoRecordatorio(
  evento: Pick<Evento, 'titulo' | 'diaCompleto'>,
  hito: HitoRecordatorio,
): { titulo: string; cuerpo: string } {
  const titulo = `Recordatorio: ${evento.titulo}`;
  if (evento.diaCompleto) {
    return {
      titulo,
      cuerpo: hito === 'DIA_ANTES' ? 'El evento es mañana' : 'El evento es hoy',
    };
  }
  return {
    titulo,
    cuerpo: hito === 'DIA_ANTES' ? 'El evento comienza mañana' : 'El evento comienza en 2 horas',
  };
}

/**
 * Formatea la entidad organizadora a partir del nombre del decanato del creador.
 * Sin decanato (p. ej. ADMIN o sin adscripción) cae a `"UNIMAR"`.
 * Si el nombre ya comienza con `"Decanato"`, evita duplicar el prefijo.
 */
export function formatearOrganizadorEvento(decanatoNombre: string | null | undefined): string {
  const limpio = decanatoNombre?.trim();
  if (!limpio) return 'UNIMAR';
  return /^decanato\b/i.test(limpio) ? limpio : `Decanato de ${limpio}`;
}
