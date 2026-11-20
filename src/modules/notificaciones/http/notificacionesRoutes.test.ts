// Tests HTTP de notificacionesRoutes (capa Express + Zod + authenticate, sin DB).

import { describe, expect, it, vi } from 'vitest';
import express, { type Express } from 'express';
import request from 'supertest';
import { UnauthorizedError } from '../../../shared/errors';
import { errorHandler } from '../../../shared/http/middlewares';
import type { Claims, IJwtService } from '../../../shared/security/jwt';
import type { ContarNotificacionesNoLeidas } from '../application/contarNotificacionesNoLeidas';
import type { EliminarNotificaciones } from '../application/eliminarNotificaciones';
import type { ListarNotificaciones } from '../application/listarNotificaciones';
import type { MarcarNotificacionLeida } from '../application/marcarNotificacionLeida';
import type { MarcarTodasLeidas } from '../application/marcarTodasLeidas';
import { notificacionesRoutes } from './notificacionesRoutes';
import { MAX_ELIMINAR_NOTIFICACIONES } from './schemas';

const CLAIMS: Claims = {
  sub: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  role: 'ESTUDIANTE',
  decanato_id: 5,
  nombre: 'Estudiante Test',
};

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';

function buildApp(eliminarSpy = vi.fn(async () => ({ eliminadas: 2 }))): {
  app: Express;
  eliminarSpy: typeof eliminarSpy;
} {
  const jwtService: IJwtService = {
    sign: () => 'tok',
    verify: (token) => {
      if (token !== 'valid-token') {
        throw new UnauthorizedError('Token inválido');
      }
      return CLAIMS;
    },
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/notificaciones',
    notificacionesRoutes({
      jwtService,
      listar: {} as ListarNotificaciones,
      contarNoLeidas: {} as ContarNotificacionesNoLeidas,
      marcarLeida: {} as MarcarNotificacionLeida,
      marcarTodasLeidas: {} as MarcarTodasLeidas,
      eliminar: {
        ejecutar: eliminarSpy,
      } as unknown as EliminarNotificaciones,
    }),
  );
  app.use(errorHandler);

  return { app, eliminarSpy };
}

describe('POST /notificaciones/eliminar', () => {
  it('rechaza 401 sin header Authorization', async () => {
    const { app, eliminarSpy } = buildApp();
    const res = await request(app).post('/notificaciones/eliminar').send({ ids: [UUID_1] });
    expect(res.status).toBe(401);
    expect(eliminarSpy).not.toHaveBeenCalled();
  });

  it('rechaza 400 con ids vacío', async () => {
    const { app, eliminarSpy } = buildApp();
    const res = await request(app)
      .post('/notificaciones/eliminar')
      .set('Authorization', 'Bearer valid-token')
      .send({ ids: [] });
    expect(res.status).toBe(400);
    expect(eliminarSpy).not.toHaveBeenCalled();
  });

  it('rechaza 400 con UUID inválido', async () => {
    const { app, eliminarSpy } = buildApp();
    const res = await request(app)
      .post('/notificaciones/eliminar')
      .set('Authorization', 'Bearer valid-token')
      .send({ ids: ['no-uuid'] });
    expect(res.status).toBe(400);
    expect(eliminarSpy).not.toHaveBeenCalled();
  });

  it(`rechaza 400 con más de ${MAX_ELIMINAR_NOTIFICACIONES} UUIDs`, async () => {
    const { app, eliminarSpy } = buildApp();
    const demasiados = Array.from({ length: MAX_ELIMINAR_NOTIFICACIONES + 1 }, () => UUID_1);
    const res = await request(app)
      .post('/notificaciones/eliminar')
      .set('Authorization', 'Bearer valid-token')
      .send({ ids: demasiados });
    expect(res.status).toBe(400);
    expect(eliminarSpy).not.toHaveBeenCalled();
  });

  it('200 { data: { eliminadas } } con token e IDs válidos', async () => {
    const { app, eliminarSpy } = buildApp();
    const res = await request(app)
      .post('/notificaciones/eliminar')
      .set('Authorization', 'Bearer valid-token')
      .send({ ids: [UUID_1, UUID_2] });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { eliminadas: 2 } });
    expect(eliminarSpy).toHaveBeenCalledWith(CLAIMS, [UUID_1, UUID_2]);
  });
});
