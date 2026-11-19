import { z } from 'zod';
import { TIPOS_EVENTO } from '../domain/evento';

/**
 * Esquemas Zod de los endpoints del componente Calendario.
 *
 * Validación en el borde (fail-fast): cualquier input inválido se rechaza
 * con 400 antes de tocar el dominio. Los nombres en snake_case reflejan la
 * convención del cliente en JSON; la capa HTTP traduce a camelCase.
 */
const isoDateTime = z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
  message: 'La fecha o la hora seleccionada no es válida.',
});

export const crearEventoSchema = z
  .object({
    titulo: z
      .string()
      .min(1, 'Escribe un título para el evento.')
      .max(200, 'El título es demasiado largo (máximo 200 caracteres).'),
    descripcion: z
      .string()
      .max(2000, 'La descripción es demasiado larga (máximo 2000 caracteres).')
      .nullable()
      .optional(),
    tipo: z.enum(TIPOS_EVENTO),
    inicio_at: isoDateTime,
    fin_at: isoDateTime.nullable().optional(),
    dia_completo: z.boolean().optional(),
    recordatorio_minutos: z.number().int().nonnegative().nullable().optional(),
    lugar: z
      .string()
      .trim()
      .min(1, 'Escribe una ubicación válida o deja el campo en blanco.')
      .max(120, 'La ubicación es demasiado larga (máximo 120 caracteres).')
      .nullable()
      .optional(),
    decanato_ids: z.array(z.number().int().positive()).optional(),
  })
  .refine(
    (data) =>
      !data.fin_at || new Date(data.fin_at) >= new Date(data.inicio_at),
    {
      message: 'La hora de finalización debe ser posterior a la hora de inicio.',
      path: ['fin_at'],
    },
  );

export const editarEventoSchema = z
  .object({
    titulo: z
      .string()
      .min(1, 'Escribe un título para el evento.')
      .max(200, 'El título es demasiado largo (máximo 200 caracteres).')
      .optional(),
    descripcion: z
      .string()
      .max(2000, 'La descripción es demasiado larga (máximo 2000 caracteres).')
      .nullable()
      .optional(),
    inicio_at: isoDateTime.optional(),
    fin_at: isoDateTime.nullable().optional(),
    dia_completo: z.boolean().optional(),
    recordatorio_minutos: z.number().int().nonnegative().nullable().optional(),
    lugar: z
      .string()
      .trim()
      .min(1, 'Escribe una ubicación válida o deja el campo en blanco.')
      .max(120, 'La ubicación es demasiado larga (máximo 120 caracteres).')
      .nullable()
      .optional(),
    decanato_ids: z.array(z.number().int().positive()).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Realiza al menos un cambio antes de guardar.',
  });

export const listarEventosQuerySchema = z.object({
  desde: isoDateTime,
  hasta: isoDateTime,
  /** 'agregados': solo PERSONAL propios + OFICIALES agregados + INSTITUCIONAL/FERIADO (agenda). */
  incluir_oficiales: z.enum(['todos', 'agregados']).default('todos'),
  /** Recorte por naturaleza del evento (consola de gestión; PERSONAL no se pide). */
  tipo: z.enum(TIPOS_EVENTO).optional(),
  /** Búsqueda textual: título O lugar (consola de gestión; ILIKE case-insensitive). */
  q: z
    .string()
    .trim()
    .min(1, 'Escribe algo para buscar.')
    .max(100, 'La búsqueda es demasiado larga (máximo 100 caracteres).')
    .optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const uuidParamSchema = z
  .string()
  .uuid('No se pudo identificar el evento seleccionado.');
