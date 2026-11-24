/**
 * Directorio de decanatos y contactos oficiales de UNIMAR. Contenido
 * informativo estático: la app no gestiona trámites ni mensajes, solo
 * enlaza a los correos y teléfonos publicados por la universidad.
 */

export type GrupoDecanato = 'pregrado' | 'postgrado';

export interface AutoridadDecanato {
  /** Cargo tal como lo publica la universidad (Decano, Decana, Asistente…). */
  cargo: string;
  nombre: string;
  correo: string;
}

export interface TramoHorario {
  /** Mañana / Tarde: etiqueta de la fila del horario. */
  etiqueta: string;
  inicio: string;
  fin: string;
}

export interface HorarioDecanato {
  dias: string;
  tramos: readonly TramoHorario[];
}

export interface Decanato {
  /** Slug de la ruta `/decanatos/[slug]`. */
  id: string;
  nombre: string;
  grupo: GrupoDecanato;
  /** Resumen corto para la fila del directorio. */
  descripcion: string;
  carreras: string[];
  autoridades: AutoridadDecanato[];
  correo: string;
  /** Teléfono legible (puede incluir extensión). */
  telefono: string;
  /** URI tel: sin extensión. */
  telefonoDestino: string;
  horario: HorarioDecanato;
  urlOficial: string;
}
