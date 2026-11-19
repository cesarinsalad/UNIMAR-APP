/** Espejo del wire de /eventos (camelCase, fechas ISO-string). */
export type TipoEvento = 'OFICIAL' | 'PERSONAL' | 'INSTITUCIONAL' | 'FERIADO';

export const TIPOS_EVENTO: readonly TipoEvento[] = [
  'OFICIAL',
  'PERSONAL',
  'INSTITUCIONAL',
  'FERIADO',
] as const;

export interface Evento {
  id: string;
  titulo: string;
  descripcion: string | null;
  tipo: TipoEvento;
  /** Creador/dueño: PERSONAL solo lo ve él; OFICIAL editable por él o ADMIN. */
  usuarioId: string;
  inicioAt: string;
  finAt: string | null;
  diaCompleto: boolean;
  recordatorioMinutos: number | null;
  /** Ubicación opcional (aula, sala, edificio). */
  lugar: string | null;
  /** Entidad organizadora derivada del creador en el BFF ("Decanato de <nombre>" o "UNIMAR"). */
  organizadorNombre?: string;
  createdAt: string;
  /** Audiencia (solo OFICIAL); [] = GLOBAL. */
  decanatoIds: number[];
  /** True si el usuario lo agregó a su agenda (pivot participar). */
  participo: boolean;
}

export interface FiltroEventos {
  /** Rango obligatorio del contrato (máx 90 días). */
  desde: string;
  hasta: string;
  /**
   * 'agregados': agenda = PERSONAL propios + OFICIALES de mi decanato
   * (automáticos) + OFICIALES globales que agregué + INSTITUCIONAL/FERIADO
   * (la tab Agenda). Default 'todos'.
   */
  incluirOficiales?: 'todos' | 'agregados';
  /** Recorte por naturaleza (consola de gestión; PERSONAL no se pide). */
  tipo?: TipoEvento;
  /** Búsqueda textual título O lugar (consola de gestión). */
  q?: string;
  limit: number;
  offset: number;
}