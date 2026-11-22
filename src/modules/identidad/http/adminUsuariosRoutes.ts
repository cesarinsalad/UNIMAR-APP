import { Router, type Request } from 'express';
import { z } from 'zod';
import { BadRequestError } from '../../../shared/errors';
import {
  asyncHandler,
  authenticate,
  authorize,
  parseBody,
} from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import { ROLES } from '../../../shared/security/rbac';
import type { ActualizarUsuarioAdmin } from '../application/actualizarUsuarioAdmin';
import type { CrearUsuarioAdmin } from '../application/crearUsuarioAdmin';
import type { ListarUsuariosAdmin } from '../application/listarUsuariosAdmin';
import type { ObtenerResumenRoles } from '../application/obtenerResumenRoles';
import type { PerfilAsignacionInput } from '../domain/ports';

// Capa HTTP de administración de usuarios/roles (solo ADMIN_SISTEMA).
// Request bodies/queries en snake_case; respuestas en camelCase ({ data }).

const emailOpcional = z.union([
  z.string().trim().max(0),
  z.string().trim().pipe(z.email('Correo inválido').max(120)),
]);

export const perfilAsignacionSchema = z.object({
  rol: z.enum(ROLES),
  decanato_id: z
    .number()
    .int()
    .positive('ID de decanato inválido')
    .nullable()
    .default(null),
  es_principal: z.boolean().default(false),
});

export const listarUsuariosQuerySchema = z.object({
  q: z
    .string()
    .trim()
    .min(1, 'La búsqueda no puede quedar vacía')
    .max(100, 'Máximo 100 caracteres')
    .optional(),
  rol: z.enum(ROLES).optional(),
  decanato_id: z.coerce.number().int().positive('ID de decanato inválido').optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
});

export const crearUsuarioAdminSchema = z
  .object({
    cedula: z
      .string()
      .trim()
      .min(4, 'Mínimo 4 caracteres')
      .max(20, 'Máximo 20 caracteres')
      .regex(/^[A-Za-z0-9-]+$/, 'Solo letras, números y guiones'),
    nombre: z
      .string()
      .trim()
      .min(2, 'Mínimo 2 caracteres')
      .max(120, 'Máximo 120 caracteres'),
    email: emailOpcional
      .nullable()
      .optional()
      .transform((v) => (v ? v : null)),
    perfiles: z.array(perfilAsignacionSchema).min(1, 'Asigna al menos un rol').optional(),
    rol: z.enum(ROLES).optional(),
    decanato_id: z
      .number()
      .int()
      .positive('ID de decanato inválido')
      .nullable()
      .optional(),
  })
  .refine((data) => Boolean(data.perfiles || data.rol), {
    message: 'Debe especificar perfiles o rol para el usuario',
  });

export const actualizarUsuarioAdminSchema = z
  .object({
    perfiles: z.array(perfilAsignacionSchema).min(1, 'Asigna al menos un rol').optional(),
    rol: z.enum(ROLES).optional(),
    decanato_id: z
      .number()
      .int()
      .positive('ID de decanato inválido')
      .nullable()
      .optional(),
    nombre: z
      .string()
      .trim()
      .min(2, 'Mínimo 2 caracteres')
      .max(120, 'Máximo 120 caracteres')
      .optional(),
    email: emailOpcional
      .nullable()
      .optional()
      .transform((v) => (v === undefined ? undefined : v ? v : null)),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined), {
    message: 'Se requiere al menos un campo para actualizar',
  });

export const uuidParamSchema = z.string().uuid('ID de usuario inválido');

function getParamId(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function parseId(raw: string | undefined): string {
  const result = uuidParamSchema.safeParse(raw);
  if (!result.success) {
    throw new BadRequestError('ID de usuario inválido');
  }
  return result.data;
}

function requireAuth(req: Request): AuthRequest['auth'] {
  return (req as AuthRequest).auth;
}

function mapPerfilesBody(
  perfiles?: z.infer<typeof perfilAsignacionSchema>[],
  rol?: (typeof ROLES)[number],
  decanatoId?: number | null,
): PerfilAsignacionInput[] | undefined {
  if (perfiles) {
    return perfiles.map((p) => ({
      rol: p.rol,
      decanatoId: p.decanato_id,
      esPrincipal: p.es_principal,
    }));
  }
  if (rol) {
    return [
      {
        rol,
        decanatoId: decanatoId ?? null,
        esPrincipal: true,
      },
    ];
  }
  return undefined;
}

export interface AdminUsuariosRoutesDeps {
  jwtService: IJwtService;
  listar: ListarUsuariosAdmin;
  resumenRoles: ObtenerResumenRoles;
  crear: CrearUsuarioAdmin;
  actualizar: ActualizarUsuarioAdmin;
}

export function adminUsuariosRouter(deps: AdminUsuariosRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService), authorize('ADMIN_SISTEMA'));

  router.get(
    '/usuarios',
    asyncHandler(async (req, res) => {
      const query = parseBody(listarUsuariosQuerySchema, req.query);
      const result = await deps.listar.ejecutar(requireAuth(req)!, {
        q: query.q,
        rol: query.rol,
        decanatoId: query.decanato_id,
        limit: query.limit,
        offset: query.offset,
      });
      res.json({ data: result });
    }),
  );

  router.get(
    '/roles/resumen',
    asyncHandler(async (req, res) => {
      const result = await deps.resumenRoles.ejecutar(requireAuth(req)!);
      res.json({ data: result });
    }),
  );

  router.post(
    '/usuarios',
    asyncHandler(async (req, res) => {
      const body = parseBody(crearUsuarioAdminSchema, req.body);
      const perfiles = mapPerfilesBody(body.perfiles, body.rol, body.decanato_id)!;
      const result = await deps.crear.ejecutar(requireAuth(req)!, {
        cedula: body.cedula,
        nombre: body.nombre,
        email: body.email,
        perfiles,
      });
      res.status(201).json({ data: result });
    }),
  );

  router.patch(
    '/usuarios/:id',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(actualizarUsuarioAdminSchema, req.body);
      const perfiles = mapPerfilesBody(body.perfiles, body.rol, body.decanato_id);
      const result = await deps.actualizar.ejecutar(requireAuth(req)!, id, {
        perfiles,
        nombre: body.nombre,
        email: body.email,
      });
      res.json({ data: result });
    }),
  );

  return router;
}
