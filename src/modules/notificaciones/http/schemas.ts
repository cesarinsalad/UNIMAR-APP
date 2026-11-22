import { z } from 'zod';
import { PLATAFORMAS } from '../domain/dispositivo';

/**
 * Esquemas Zod de los endpoints del componente Notificaciones.
 *
 * Validación en el borde (fail-fast): cualquier input inválido se rechaza
 * con 400 antes de tocar el dominio. Los nombres en snake_case reflejan la
 * convención del cliente en JSON; la capa HTTP traduce a camelCase.
 */
export const registrarDispositivoSchema = z.object({
  push_token: z
    .string()
    .trim()
    .min(1, 'El push_token es requerido')
    .max(500, 'Máximo 500 caracteres')
    .regex(
      /^Expo(nent)?PushToken\[[^\]\s]+\]$/,
      'El push token no tiene un formato Expo válido',
    ),
  plataforma: z.enum(PLATAFORMAS),
});

export const listarNotificacionesQuerySchema = z.object({
  // String estricto 'true'/'false' transformado a boolean, NO z.coerce.boolean():
  // Boolean('false') evalúa true, y los query params llegan como strings.
  // Garbage o string vacío → 400 (fail-fast), igual que los numéricos.
  solo_no_leidas: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const uuidParamSchema = z.string().uuid('ID inválido');

export const MAX_ELIMINAR_NOTIFICACIONES = 100;

export const eliminarNotificacionesSchema = z.object({
  ids: z
    .array(uuidParamSchema)
    .min(1, 'Debes seleccionar al menos una notificación')
    .max(
      MAX_ELIMINAR_NOTIFICACIONES,
      `Máximo ${MAX_ELIMINAR_NOTIFICACIONES} notificaciones por solicitud`,
    ),
});
