import { z } from 'zod';
import {
  MAX_MENSAJE_ALERTA,
  MAX_TITULO_ALERTA,
  MIN_MENSAJE_ALERTA,
  MIN_TITULO_ALERTA,
} from '../domain/alerta';
import {
  CATEGORIAS,
  ESTADOS,
  TIPOS_COMUNICADO,
  TRIMESTRES_SEGMENTACION,
} from '../domain/comunicado';

// Rechaza enlaces Markdown con schemes peligrosos (javascript:, data:, vbscript:).
// El cliente renderiza Markdown a componentes nativos, pero un link malicioso
// aún podría abrirse en navegador si se toca; esto previene el vector más común.
const DANGEROUS_SCHEME = /\]\(\s*(javascript|data|vbscript):/i;

export const noDangerousSchemes = (value: string) => !DANGEROUS_SCHEME.test(value);

const isoDateTime = z.string().refine((v) => !Number.isNaN(Date.parse(v)), {
  message: 'Debe ser una fecha ISO válida',
});

export const crearComunicadoSchema = z.object({
  titulo: z.string().trim().min(1, 'El título es requerido').max(200, 'Máximo 200 caracteres'),
  cuerpo: z
    .string()
    .max(5000, 'Máximo 5000 caracteres')
    .refine((v) => v.trim().length > 0, 'El cuerpo es requerido')
    .refine(noDangerousSchemes, 'El contenido tiene enlaces con scheme no permitido'),
  decanato_ids: z.array(z.number().int().positive()).default([]),
  carrera_ids: z.array(z.number().int().positive()).default([]),
  pensum_ids: z.array(z.number().int().positive()).default([]),
  trimestres: z.array(z.enum(TRIMESTRES_SEGMENTACION)).default([]),
  programado_para: isoDateTime.optional(),
  expira_at: isoDateTime.optional(),
  categoria: z.enum(CATEGORIAS),
  /** Omitido = COMUNICADO: mantiene compatibilidad con clientes previos. */
  tipo: z.enum(TIPOS_COMUNICADO).default('COMUNICADO'),
});

export const editarComunicadoSchema = z
  .object({
    titulo: z.string().trim().min(1).max(200).optional(),
    cuerpo: z
      .string()
      .max(5000)
      .refine((v) => v.trim().length > 0, 'El cuerpo es requerido')
      .refine(noDangerousSchemes)
      .optional(),
    decanato_ids: z.array(z.number().int().positive()).optional(),
    carrera_ids: z.array(z.number().int().positive()).optional(),
    pensum_ids: z.array(z.number().int().positive()).optional(),
    trimestres: z.array(z.enum(TRIMESTRES_SEGMENTACION)).optional(),
    programado_para: isoDateTime.optional(),
    expira_at: isoDateTime.optional(),
    categoria: z.enum(CATEGORIAS).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Se requiere al menos un campo para editar',
  });

export const aprobarComunicadoSchema = z.object({
  programado_para: isoDateTime.optional(),
  expira_at: isoDateTime.optional(),
});

export const rechazarComunicadoSchema = z.object({
  motivo: z.string().trim().min(1, 'El motivo es requerido').max(500, 'Máximo 500 caracteres'),
});

export const publicarComunicadoSchema = aprobarComunicadoSchema;

export const asignarPortadaSchema = z.object({
  adjunto_id: z.string().uuid('ID de adjunto inválido'),
  pie: z.string().trim().min(1).max(200, 'Máximo 200 caracteres').optional(),
});

export const listarComunicadosQuerySchema = z.object({
  estado: z.enum(ESTADOS).optional(),
  categoria: z.enum(CATEGORIAS).optional(),
  q: z.string().trim().min(1, 'La búsqueda no puede quedar vacía').max(100, 'Máximo 100 caracteres').optional(),
  /** Alcance de un decanato (selector del ADMIN en la consola de gestión). */
  decanato_id: z.coerce.number().int().positive('ID de decanato inválido').optional(),
  /** Nivel 2: filtro opcional por carrera en la consola de gestión. */
  carrera_id: z.coerce.number().int().positive('ID de carrera inválido').optional(),
  /** Filtro opcional por pensum en la consola de gestión. */
  pensum_id: z.coerce.number().int().positive('ID de pensum inválido').optional(),
  /** Nivel 3: filtro opcional por trimestre (1-12) o egresados en gestión. */
  trimestre: z.enum(TRIMESTRES_SEGMENTACION).optional(),
  /** Recorte exacto por autor (Home editorial). */
  autor_id: z.string().uuid('ID de autor inválido').optional(),
  /** Cola de gestión: un COMUNICADOR solo ve autores de su decanato. */
  gestion: z.enum(['true', 'false']).default('false').transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const uuidParamSchema = z.string().uuid('ID inválido');

export const crearAlertaSchema = z.object({
  titulo: z
    .string()
    .trim()
    .min(MIN_TITULO_ALERTA, `El título debe tener al menos ${MIN_TITULO_ALERTA} caracteres`)
    .max(MAX_TITULO_ALERTA, `Máximo ${MAX_TITULO_ALERTA} caracteres`),
  mensaje: z
    .string()
    .trim()
    .min(MIN_MENSAJE_ALERTA, `El mensaje debe tener al menos ${MIN_MENSAJE_ALERTA} caracteres`)
    .max(MAX_MENSAJE_ALERTA, `Máximo ${MAX_MENSAJE_ALERTA} caracteres`),
  expira_at: isoDateTime,
});

export const editarAlertaSchema = z
  .object({
    titulo: z
      .string()
      .trim()
      .min(MIN_TITULO_ALERTA, `El título debe tener al menos ${MIN_TITULO_ALERTA} caracteres`)
      .max(MAX_TITULO_ALERTA, `Máximo ${MAX_TITULO_ALERTA} caracteres`)
      .optional(),
    mensaje: z
      .string()
      .trim()
      .min(MIN_MENSAJE_ALERTA, `El mensaje debe tener al menos ${MIN_MENSAJE_ALERTA} caracteres`)
      .max(MAX_MENSAJE_ALERTA, `Máximo ${MAX_MENSAJE_ALERTA} caracteres`)
      .optional(),
    expira_at: isoDateTime.optional(),
  })
  .refine((d) => Object.values(d).some((v) => v !== undefined), {
    message: 'Se requiere al menos un campo para editar',
  });

export const listarAlertasQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});
