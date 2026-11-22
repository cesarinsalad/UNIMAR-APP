import { Router, type Request } from 'express';
import { z } from 'zod';
import {
  asyncHandler,
  authenticate,
  parseBody,
  type AuthRequest,
} from '../../../shared/http/middlewares';
import type { IJwtService } from '../../../shared/security/jwt';
import { emailInstitucionalSchema } from '../../../shared/validation/identidad';
import type { AuthService } from '../application/authService';

// Capa HTTP del módulo de identidad. Las rutas solo "traducen" requests a
// llamadas del caso de uso: validan el body con Zod en el borde (fail-fast),
// delegan la lógica al AuthService y devuelven la respuesta en el envoltorio
// estándar { data }. Sin lógica de negocio aquí.

const loginSchema = z.object({
  email: emailInstitucionalSchema,
  password: z.string().min(1, 'La contraseña es requerida'),
  perfil_id: z.string().uuid('ID de perfil inválido').optional(),
  solo_web: z.boolean().optional(),
});

const cambiarPerfilSchema = z.object({
  perfil_id: z.string().uuid('ID de perfil inválido'),
});

function requireAuth(req: Request): NonNullable<AuthRequest['auth']> {
  return (req as AuthRequest).auth!;
}

export function authRouter(authService: AuthService, jwtService: IJwtService): Router {
  const router = Router();

  router.post(
    '/login',
    asyncHandler(async (req, res) => {
      const body = parseBody(loginSchema, req.body);
      const result = await authService.login(
        { email: body.email, password: body.password },
        { perfilId: body.perfil_id, soloWeb: body.solo_web },
      );
      res.json({ data: result });
    }),
  );

  router.get(
    '/perfiles',
    authenticate(jwtService),
    asyncHandler(async (req, res) => {
      const result = await authService.listarPerfiles(requireAuth(req));
      res.json({ data: result });
    }),
  );

  router.post(
    '/cambiar-perfil',
    authenticate(jwtService),
    asyncHandler(async (req, res) => {
      const body = parseBody(cambiarPerfilSchema, req.body);
      const result = await authService.cambiarPerfil(requireAuth(req), body.perfil_id);
      res.json({ data: result });
    }),
  );

  return router;
}
