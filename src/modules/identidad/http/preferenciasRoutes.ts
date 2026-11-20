import { Router, type Request } from 'express';
import { z } from 'zod';
import { asyncHandler, authenticate, parseBody } from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { Claims, IJwtService } from '../../../shared/security/jwt';
import type { ObtenerPreferencias } from '../application/obtenerPreferencias';
import type { ActualizarPreferencias } from '../application/actualizarPreferencias';

// Capa HTTP de preferencias de usuario. Request body en snake_case (Zod v4),
// respuesta en camelCase ({ data: PreferenciasUsuario }).

export const actualizarPreferenciasSchema = z.object({
  recordatorio_cuotas: z.boolean(),
});

function requireAuth(req: Request): Claims {
  return (req as AuthRequest).auth!;
}

export interface PreferenciasRoutesDeps {
  jwtService: IJwtService;
  obtener: ObtenerPreferencias;
  actualizar: ActualizarPreferencias;
}

export function preferenciasRouter(deps: PreferenciasRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService));

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const data = await deps.obtener.ejecutar(requireAuth(req));
      res.json({ data });
    }),
  );

  router.patch(
    '/',
    asyncHandler(async (req, res) => {
      const body = parseBody(actualizarPreferenciasSchema, req.body);
      const data = await deps.actualizar.ejecutar(requireAuth(req), {
        recordatorioCuotas: body.recordatorio_cuotas,
      });
      res.json({ data });
    }),
  );

  return router;
}
