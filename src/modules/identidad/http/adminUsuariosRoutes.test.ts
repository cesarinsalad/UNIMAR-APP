// Tests HTTP de adminUsuariosRouter (capa Express + Zod + authenticate/authorize, sin DB).

import { describe, expect, it, vi } from 'vitest';
import express, { type Express } from 'express';
import request from 'supertest';
import { UnauthorizedError } from '../../../shared/errors';
import { errorHandler } from '../../../shared/http/middlewares';
import type { Claims, IJwtService } from '../../../shared/security/jwt';
import type { ActualizarUsuarioAdmin } from '../application/actualizarUsuarioAdmin';
import type { CrearUsuarioAdmin } from '../application/crearUsuarioAdmin';
import type { ListarUsuariosAdmin } from '../application/listarUsuariosAdmin';
import type { ObtenerResumenRoles } from '../application/obtenerResumenRoles';
import type { UsuarioAdmin } from '../domain/ports';
import { adminUsuariosRouter } from './adminUsuariosRoutes';

const CLAIMS_ADMIN_SISTEMA: Claims = {
  sub: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
  role: 'ADMIN_SISTEMA',
  decanato_id: null,
  nombre: 'Sofía Sistema',
};

const CLAIMS_POR_TOKEN: Record<string, Claims> = {
  'token-sys': CLAIMS_ADMIN_SISTEMA,
  'token-admin': {
    sub: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
    role: 'ADMIN',
    decanato_id: null,
    nombre: 'Ana Admin',
  },
  'token-com': {
    sub: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
    role: 'COMUNICADOR',
    decanato_id: 5,
    nombre: 'Flavio Comunicador',
  },
  'token-est': {
    sub: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
    role: 'ESTUDIANTE',
    decanato_id: 5,
    nombre: 'César Estudiante',
  },
};

const USER_UUID = '11111111-1111-4111-8111-111111111111';

const USUARIO_EJEMPLO: UsuarioAdmin = {
  id: USER_UUID,
  cedula: 'V-30065516',
  nombre: 'César García',
  email: 'cgarcia@unimar.edu.ve',
  rol: 'ESTUDIANTE',
  decanatoId: 5,
  decanatoNombre: 'Ingeniería y Afines',
  perfiles: [
    {
      id: 'perf-1',
      rol: 'ESTUDIANTE',
      decanatoId: 5,
      decanatoNombre: 'Ingeniería y Afines',
      carreraId: 10,
      trimestre: 12,
      esEgresado: false,
      esPrincipal: true,
    },
  ],
  createdAt: '2026-11-21T12:00:00.000Z',
};

function buildApp() {
  const jwtService: IJwtService = {
    sign: () => 'tok',
    verify: (token) => {
      const claims = CLAIMS_POR_TOKEN[token];
      if (!claims) {
        throw new UnauthorizedError('Token inválido');
      }
      return claims;
    },
  };

  const listarSpy = vi.fn(async () => ({ items: [USUARIO_EJEMPLO], total: 1 }));
  const resumenSpy = vi.fn(async () => ({
    totalUsuarios: 1,
    porRol: [{ rol: 'ESTUDIANTE' as const, total: 1 }],
  }));
  const crearSpy = vi.fn(async () => USUARIO_EJEMPLO);
  const actualizarSpy = vi.fn(async () => USUARIO_EJEMPLO);

  const app: Express = express();
  app.use(express.json());
  app.use(
    '/api/v1/admin',
    adminUsuariosRouter({
      jwtService,
      listar: { ejecutar: listarSpy } as unknown as ListarUsuariosAdmin,
      resumenRoles: { ejecutar: resumenSpy } as unknown as ObtenerResumenRoles,
      crear: { ejecutar: crearSpy } as unknown as CrearUsuarioAdmin,
      actualizar: { ejecutar: actualizarSpy } as unknown as ActualizarUsuarioAdmin,
    }),
  );
  app.use(errorHandler);

  return { app, listarSpy, resumenSpy, crearSpy, actualizarSpy };
}

describe('adminUsuariosRouter — autenticación y RBAC', () => {
  it('rechaza 401 sin token', async () => {
    const { app } = buildApp();
    expect((await request(app).get('/api/v1/admin/usuarios')).status).toBe(401);
    expect((await request(app).get('/api/v1/admin/roles/resumen')).status).toBe(401);
    expect((await request(app).post('/api/v1/admin/usuarios').send({})).status).toBe(401);
    expect((await request(app).patch(`/api/v1/admin/usuarios/${USER_UUID}`).send({})).status).toBe(
      401,
    );
  });

  it.each(['token-admin', 'token-com', 'token-est'])(
    'rechaza 403 para rol editorial o lector (%s)',
    async (token) => {
      const { app, listarSpy, resumenSpy, crearSpy, actualizarSpy } = buildApp();
      const auth = `Bearer ${token}`;

      expect((await request(app).get('/api/v1/admin/usuarios').set('Authorization', auth)).status).toBe(
        403,
      );
      expect(
        (await request(app).get('/api/v1/admin/roles/resumen').set('Authorization', auth)).status,
      ).toBe(403);
      expect(
        (
          await request(app)
            .post('/api/v1/admin/usuarios')
            .set('Authorization', auth)
            .send({ cedula: '123456', nombre: 'Test', rol: 'PERSONAL', decanato_id: null })
        ).status,
      ).toBe(403);
      expect(
        (
          await request(app)
            .patch(`/api/v1/admin/usuarios/${USER_UUID}`)
            .set('Authorization', auth)
            .send({ nombre: 'Test' })
        ).status,
      ).toBe(403);

      expect(listarSpy).not.toHaveBeenCalled();
      expect(resumenSpy).not.toHaveBeenCalled();
      expect(crearSpy).not.toHaveBeenCalled();
      expect(actualizarSpy).not.toHaveBeenCalled();
    },
  );
});

describe('GET /api/v1/admin/usuarios', () => {
  it('aplica defaults y mapea query snake_case a camelCase', async () => {
    const { app, listarSpy } = buildApp();
    const res = await request(app)
      .get('/api/v1/admin/usuarios?q=César&rol=ESTUDIANTE&decanato_id=5&limit=10&offset=20')
      .set('Authorization', 'Bearer token-sys');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: { items: [USUARIO_EJEMPLO], total: 1 } });
    expect(listarSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA, {
      q: 'César',
      rol: 'ESTUDIANTE',
      decanatoId: 5,
      limit: 10,
      offset: 20,
    });
  });

  it('usa limit=20 y offset=0 por defecto', async () => {
    const { app, listarSpy } = buildApp();
    const res = await request(app)
      .get('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys');

    expect(res.status).toBe(200);
    expect(listarSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA, {
      q: undefined,
      rol: undefined,
      decanatoId: undefined,
      limit: 20,
      offset: 0,
    });
  });

  it('rechaza 400 con query inválida', async () => {
    const { app, listarSpy } = buildApp();
    expect(
      (
        await request(app)
          .get('/api/v1/admin/usuarios?rol=NO_EXISTE')
          .set('Authorization', 'Bearer token-sys')
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/usuarios?decanato_id=0')
          .set('Authorization', 'Bearer token-sys')
      ).status,
    ).toBe(400);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/usuarios?limit=101')
          .set('Authorization', 'Bearer token-sys')
      ).status,
    ).toBe(400);
    expect(listarSpy).not.toHaveBeenCalled();
  });
});

describe('GET /api/v1/admin/roles/resumen', () => {
  it('devuelve { data: { totalUsuarios, porRol } } con 200', async () => {
    const { app, resumenSpy } = buildApp();
    const res = await request(app)
      .get('/api/v1/admin/roles/resumen')
      .set('Authorization', 'Bearer token-sys');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      data: {
        totalUsuarios: 1,
        porRol: [{ rol: 'ESTUDIANTE', total: 1 }],
      },
    });
    expect(resumenSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA);
  });
});

describe('POST /api/v1/admin/usuarios', () => {
  it('crea usuario con 201 usando perfiles snake_case y email normalizado', async () => {
    const { app, crearSpy } = buildApp();
    const res = await request(app)
      .post('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys')
      .send({
        cedula: 'V-19000111',
        nombre: 'María Docente',
        email: ' MARIA.DOCENTE@UNIMAR.EDU.VE ',
        perfiles: [
          { rol: 'PROFESOR', decanato_id: 5, es_principal: true },
          { rol: 'ESTUDIANTE', decanato_id: 6, es_principal: false },
        ],
      });

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ data: USUARIO_EJEMPLO });
    expect(crearSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA, {
      cedula: 'V-19000111',
      nombre: 'María Docente',
      email: 'maria.docente@unimar.edu.ve',
      perfiles: [
        { rol: 'PROFESOR', decanatoId: 5, esPrincipal: true },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
      ],
    });
  });

  it('acepta payload legado de rol único normalizándolo a perfiles', async () => {
    const { app, crearSpy } = buildApp();
    const res = await request(app)
      .post('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys')
      .send({
        cedula: '19000111',
        nombre: 'María Docente',
        email: 'maria.docente@unimar.edu.ve',
        rol: 'PROFESOR',
        decanato_id: 5,
      });

    expect(res.status).toBe(201);
    expect(crearSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA, {
      cedula: 'V-19000111',
      nombre: 'María Docente',
      email: 'maria.docente@unimar.edu.ve',
      perfiles: [{ rol: 'PROFESOR', decanatoId: 5, esPrincipal: true }],
    });
  });

  it('rechaza 400 por cédula, email o dominio inválido', async () => {
    const { app, crearSpy } = buildApp();
    const resCedula = await request(app)
      .post('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys')
      .send({
        cedula: '12',
        nombre: 'Corto',
        email: 'corto@unimar.edu.ve',
        rol: 'PERSONAL',
        decanato_id: null,
      });
    expect(resCedula.status).toBe(400);

    const resEmail = await request(app)
      .post('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys')
      .send({
        cedula: 'V-19000111',
        nombre: 'Email Malo',
        email: 'no-es-correo',
        rol: 'PERSONAL',
        decanato_id: null,
      });
    expect(resEmail.status).toBe(400);

    const resDominio = await request(app)
      .post('/api/v1/admin/usuarios')
      .set('Authorization', 'Bearer token-sys')
      .send({
        cedula: 'V-19000111',
        nombre: 'Email Otro Dominio',
        email: 'persona@gmail.com',
        rol: 'PERSONAL',
        decanato_id: null,
      });
    expect(resDominio.status).toBe(400);
    expect(crearSpy).not.toHaveBeenCalled();
  });
});

describe('PATCH /api/v1/admin/usuarios/:id', () => {
  it('rechaza 400 con UUID inválido o body vacío', async () => {
    const { app, actualizarSpy } = buildApp();
    expect(
      (
        await request(app)
          .patch('/api/v1/admin/usuarios/no-uuid')
          .set('Authorization', 'Bearer token-sys')
          .send({ nombre: 'Nuevo' })
      ).status,
    ).toBe(400);

    expect(
      (
        await request(app)
          .patch(`/api/v1/admin/usuarios/${USER_UUID}`)
          .set('Authorization', 'Bearer token-sys')
          .send({})
      ).status,
    ).toBe(400);

    expect(actualizarSpy).not.toHaveBeenCalled();
  });

  it('actualiza usuario con 200 y preserva undefined para campos omitidos', async () => {
    const { app, actualizarSpy } = buildApp();
    const res = await request(app)
      .patch(`/api/v1/admin/usuarios/${USER_UUID}`)
      .set('Authorization', 'Bearer token-sys')
      .send({
        perfiles: [
          { rol: 'COMUNICADOR', decanato_id: 5, es_principal: true },
          { rol: 'ESTUDIANTE', decanato_id: 6, es_principal: false },
        ],
        email: 'NUEVO@UNIMAR.EDU.VE',
      });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ data: USUARIO_EJEMPLO });
    expect(actualizarSpy).toHaveBeenCalledWith(CLAIMS_ADMIN_SISTEMA, USER_UUID, {
      perfiles: [
        { rol: 'COMUNICADOR', decanatoId: 5, esPrincipal: true },
        { rol: 'ESTUDIANTE', decanatoId: 6, esPrincipal: false },
      ],
      nombre: undefined,
      email: 'nuevo@unimar.edu.ve',
    });
  });
});
