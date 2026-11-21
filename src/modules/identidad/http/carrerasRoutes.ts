import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, authenticate, parseBody } from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import type { ListarCarreras } from '../application/listarCarreras';

// Capa HTTP del módulo de identidad (catálogo de carreras). Requiere JWT
// como el resto de rutas de negocio; devuelve el envoltorio estándar { data }.

const listarCarrerasQuerySchema = z.object({
  decanato_id: z.coerce.number().int().positive('ID de decanato inválido').optional(),
});

export interface CarrerasRoutesDeps {
  jwtService: IJwtService;
  listar: ListarCarreras;
}

export function carrerasRouter(deps: CarrerasRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService));

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const query = parseBody(listarCarrerasQuerySchema, req.query);
      const result = await deps.listar.ejecutar(
        (req as AuthRequest).auth!,
        query.decanato_id,
      );
      res.json({ data: result });
    }),
  );

  return router;
}
