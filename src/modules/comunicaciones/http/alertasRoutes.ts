import { Router, type Request } from 'express';
import { BadRequestError } from '../../../shared/errors';
import { asyncHandler, authenticate, authorize, parseBody } from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import type { CrearAlerta } from '../application/crearAlerta';
import type { ListarAlertasActivas } from '../application/listarAlertasActivas';
import type { ListarAlertasHistorial } from '../application/listarAlertasHistorial';
import type { EditarAlerta } from '../application/editarAlerta';
import type { ResolverAlerta } from '../application/resolverAlerta';
import type { ConfirmarAlerta } from '../application/confirmarAlerta';
import {
  crearAlertaSchema,
  editarAlertaSchema,
  listarAlertasQuerySchema,
  uuidParamSchema,
} from './schemas';

export interface AlertasRoutesDeps {
  jwtService: IJwtService;
  crear: CrearAlerta;
  listarActivas: ListarAlertasActivas;
  listarHistorial: ListarAlertasHistorial;
  editar: EditarAlerta;
  resolver: ResolverAlerta;
  confirmar: ConfirmarAlerta;
}

function getParamId(raw: string | string[] | undefined): string | undefined {
  if (Array.isArray(raw)) return raw[0];
  return raw;
}

function parseId(raw: string | undefined): string {
  const result = uuidParamSchema.safeParse(raw);
  if (!result.success) {
    throw new BadRequestError('ID de alerta inválido');
  }
  return result.data;
}

function requireAuth(req: Request): AuthRequest['auth'] {
  return (req as AuthRequest).auth;
}

/**
 * Capa HTTP de Alertas Urgentes (/api/v1/alertas).
 * Orden crítico: rutas fijas (/activas) antes de /:id.
 */
export function alertasRoutes(deps: AlertasRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService));

  router.get(
    '/activas',
    asyncHandler(async (req, res) => {
      const result = await deps.listarActivas.ejecutar(requireAuth(req)!);
      res.json({ data: result });
    }),
  );

  router.get(
    '/',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const query = parseBody(listarAlertasQuerySchema, req.query);
      const result = await deps.listarHistorial.ejecutar(requireAuth(req)!, {
        limit: query.limit,
        offset: query.offset,
      });
      res.json({ data: result });
    }),
  );

  router.post(
    '/',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const body = parseBody(crearAlertaSchema, req.body);
      const result = await deps.crear.ejecutar(requireAuth(req)!, {
        titulo: body.titulo,
        mensaje: body.mensaje,
        expiraAt: body.expira_at,
      });
      res.status(201).json({ data: result });
    }),
  );

  router.patch(
    '/:id',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const body = parseBody(editarAlertaSchema, req.body);
      const result = await deps.editar.ejecutar(requireAuth(req)!, id, {
        titulo: body.titulo,
        mensaje: body.mensaje,
        expiraAt: body.expira_at,
      });
      res.json({ data: result });
    }),
  );

  router.post(
    '/:id/resolver',
    authorize('ADMIN'),
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.resolver.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  router.post(
    '/:id/confirmar',
    asyncHandler(async (req, res) => {
      const id = parseId(getParamId(req.params.id));
      const result = await deps.confirmar.ejecutar(requireAuth(req)!, id);
      res.json({ data: result });
    }),
  );

  return router;
}
