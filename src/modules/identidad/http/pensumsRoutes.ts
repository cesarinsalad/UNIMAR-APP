import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, authenticate, parseBody } from '../../../shared/http/middlewares';
import type { AuthRequest } from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import type { ListarPensums } from '../application/listarPensums';

// Capa HTTP del módulo de identidad (catálogo de pensums). Requiere JWT como
// el resto de rutas de negocio; devuelve el envoltorio estándar { data }.

const listarPensumsQuerySchema = z.object({
  carrera_id: z.coerce.number().int().positive('ID de carrera inválido').optional(),
});

export interface PensumsRoutesDeps {
  jwtService: IJwtService;
  listar: ListarPensums;
}

export function pensumsRouter(deps: PensumsRoutesDeps): Router {
  const router = Router();

  router.use(authenticate(deps.jwtService));

  router.get(
    '/',
    asyncHandler(async (req, res) => {
      const query = parseBody(listarPensumsQuerySchema, req.query);
      const result = await deps.listar.ejecutar(
        (req as AuthRequest).auth!,
        query.carrera_id,
      );
      res.json({ data: result });
    }),
  );

  return router;
}
