// Tests unitarios de AuthService (sin base de datos ni red).
// Los cuatro colaboradores se sustituyen por mocks estructurales que cumplen
// sus interfaces: esto aísla la lógica pura del caso de uso — "qué recibe, qué
// delega a quién y qué devuelve" — y no depende de que haya un Supabase arriba.
// fakeTx es un objeto vacío porque el repositorio mock nunca lo toca realmente.

import { describe, expect, it, vi } from 'vitest';
import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  IUniversityAuthService,
  IUsuarioRepository,
  PerfilUsuario,
  Usuario,
} from '../domain/ports';
import type { IJwtService, Claims } from '../../../shared/security/jwt';
import { AuthService } from './authService';
import { NotFoundError, UnauthorizedError } from '../../../shared/errors';

const fakeTx = {} as DbTx;

function makeUnitOfWork() {
  return {
    run: async <T>(fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
    runAs: async <T>(_claims: Claims, fn: (tx: DbTx) => Promise<T>) => fn(fakeTx),
  } as unknown as UnitOfWork;
}

function makeUsuarioRepo(overrides: Partial<IUsuarioRepository> = {}): IUsuarioRepository {
  return {
    upsertDesdePerfil: async () => ({}) as Usuario,
    listarPerfilesUsuario: async () => [],
    obtenerUsuarioConPerfiles: async () => null,
    obtenerCedula: async () => '20123456',
    obtenerUsuarioIdPorCedula: async () => 'uuid-ana',
    ...overrides,
  };
}

describe('AuthService', () => {
  it('login exitoso valida, upsertea y emite un JWT con los claims del perfil principal', async () => {
    const credentials = { email: 'ana.admin@unimar.edu.ve', password: 'unimar123' };
    const perfil = {
      cedula: '20123456',
      nombre: 'Ana Administradora',
      decanatoId: null,
      email: credentials.email,
    };
    const perfilAdmin: PerfilUsuario = {
      id: 'perf-ana',
      rol: 'ADMIN',
      decanatoId: null,
      decanatoNombre: null,
      carreraId: null,
      trimestre: null,
      esEgresado: false,
      esPrincipal: true,
    };
    const usuario: Usuario = {
      id: 'uuid-ana',
      cedula: perfil.cedula,
      nombre: perfil.nombre,
      rolNombre: 'ADMIN',
      decanatoId: null,
      carreraId: null,
      trimestre: null,
      esEgresado: false,
      preferencias: {},
      perfiles: [perfilAdmin],
    };

    const universityAuth: IUniversityAuthService = {
      validateCredentials: async () => perfil,
    };

    const jwt: IJwtService = {
      sign: (claims: Claims) => `token-con-${claims.sub}-${claims.perfil_id}`,
      verify: () => {
        throw new Error('no se usa');
      },
    };

    const usuarios = makeUsuarioRepo({
      upsertDesdePerfil: async () => usuario,
      obtenerCedula: async () => usuario.cedula,
      obtenerUsuarioIdPorCedula: async () => usuario.id,
    });

    const authService = new AuthService(universityAuth, usuarios, jwt, makeUnitOfWork());
    const result = await authService.login(credentials);

    expect(result.token).toBe('token-con-uuid-ana-perf-ana');
    expect(result.usuario.rol).toBe('ADMIN');
    expect(result.usuario.perfil_id).toBe('perf-ana');
    expect(result.usuario.decanato_id).toBe(null);
    expect(result.perfiles).toEqual([perfilAdmin]);
  });

  it('propaga UnauthorizedError cuando la universidad rechaza credenciales', async () => {
    const universityAuth: IUniversityAuthService = {
      validateCredentials: async () => {
        throw new UnauthorizedError('Credenciales inválidas');
      },
    };

    const jwt: IJwtService = { sign: () => 'x', verify: () => ({}) as Claims };
    const authService = new AuthService(universityAuth, makeUsuarioRepo(), jwt, makeUnitOfWork());

    await expect(
      authService.login({ email: 'x@unimar.edu.ve', password: 'bad' }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it('rechaza perfiles corruptos de la universidad antes de tocar la base', async () => {
    const perfilesInvalidos = [
      { cedula: 'ABC-123', nombre: 'Ana', decanatoId: null, email: 'ana@unimar.edu.ve' },
      { cedula: 'V-20123456', nombre: 'A', decanatoId: null, email: 'ana@unimar.edu.ve' },
      { cedula: 'V-20123456', nombre: 'Ana', decanatoId: null, email: 'ana@gmail.com' },
    ];

    for (const perfil of perfilesInvalidos) {
      const upsert = vi.fn(async () => ({}) as Usuario);
      const authService = new AuthService(
        { validateCredentials: async () => perfil },
        makeUsuarioRepo({ upsertDesdePerfil: upsert }),
        { sign: () => 'x', verify: () => ({}) as Claims },
        makeUnitOfWork(),
      );

      await expect(
        authService.login({ email: 'ana@unimar.edu.ve', password: 'unimar123' }),
      ).rejects.toThrow(UnauthorizedError);
      expect(upsert).not.toHaveBeenCalled();
    }
  });

  it('el JWT hereda el rol del perfil activo sin sobrescribirlo (preservación por upsert)', async () => {
    const perfil = { cedula: '17420667', nombre: 'Flavio Rosales', decanatoId: 6, email: 'f@unimar.edu.ve' };
    const perfilesFlavio: PerfilUsuario[] = [
      {
        id: 'perf-com',
        rol: 'COMUNICADOR',
        decanatoId: 5,
        decanatoNombre: 'Ingeniería y Afines',
        carreraId: null,
        trimestre: null,
        esEgresado: false,
        esPrincipal: true,
      },
      {
        id: 'perf-est',
        rol: 'ESTUDIANTE',
        decanatoId: 6,
        decanatoNombre: 'Postgrado',
        carreraId: null,
        trimestre: 2,
        esEgresado: false,
        esPrincipal: false,
      },
    ];
    const usuarioComunicador: Usuario = {
      id: 'uuid-flavio',
      cedula: perfil.cedula,
      nombre: perfil.nombre,
      rolNombre: 'COMUNICADOR',
      decanatoId: 5,
      carreraId: null,
      trimestre: null,
      esEgresado: false,
      preferencias: {},
      perfiles: perfilesFlavio,
    };

    const signedClaims: Claims[] = [];
    const authService = new AuthService(
      { validateCredentials: async () => perfil },
      makeUsuarioRepo({ upsertDesdePerfil: async () => usuarioComunicador }),
      {
        sign: (c: Claims) => {
          signedClaims.push(c);
          return 'token';
        },
        verify: () => ({}) as Claims,
      },
      makeUnitOfWork(),
    );

    await authService.login({ email: 'f@unimar.edu.ve', password: 'unimar123' });

    expect(signedClaims[0]).toMatchObject({
      sub: 'uuid-flavio',
      perfil_id: 'perf-com',
      role: 'COMUNICADOR',
      decanato_id: 5,
      carrera_id: null,
      trimestre: null,
      es_egresado: false,
    });
  });

  it('login respeta perfilId solicitado en móvil y soloWeb en navegador', async () => {
    const perfilesMixtos: PerfilUsuario[] = [
      {
        id: 'perf-est',
        rol: 'ESTUDIANTE',
        decanatoId: 6,
        decanatoNombre: 'Postgrado',
        carreraId: null,
        trimestre: 2,
        esEgresado: false,
        esPrincipal: true,
      },
      {
        id: 'perf-com',
        rol: 'COMUNICADOR',
        decanatoId: 5,
        decanatoNombre: 'Ingeniería y Afines',
        carreraId: null,
        trimestre: null,
        esEgresado: false,
        esPrincipal: false,
      },
    ];
    const usuario: Usuario = {
      id: 'uuid-mix',
      cedula: '17420667',
      nombre: 'Flavio Rosales',
      rolNombre: 'ESTUDIANTE',
      decanatoId: 6,
      carreraId: null,
      trimestre: 2,
      esEgresado: false,
      preferencias: {},
      perfiles: perfilesMixtos,
    };

    const signedClaims: Claims[] = [];
    const authService = new AuthService(
      {
        validateCredentials: async () => ({
          cedula: 'V-17420667',
          nombre: 'Flavio Rosales',
          decanatoId: 6,
          email: 'f@unimar.edu.ve',
        }),
      },
      makeUsuarioRepo({ upsertDesdePerfil: async () => usuario }),
      {
        sign: (c: Claims) => {
          signedClaims.push(c);
          return `tok-${c.role}`;
        },
        verify: () => ({}) as Claims,
      },
      makeUnitOfWork(),
    );

    // En móvil, perfilId solicitado selecciona ese perfil aunque no sea el principal.
    const resMovil = await authService.login(
      { email: 'f@unimar.edu.ve', password: 'unimar123' },
      { perfilId: 'perf-com', soloWeb: false },
    );
    expect(resMovil.usuario.rol).toBe('COMUNICADOR');
    expect(resMovil.usuario.perfil_id).toBe('perf-com');

    // En web, aunque último perfil fuera ESTUDIANTE, soloWeb selecciona el perfil web COMUNICADOR.
    const resWeb = await authService.login(
      { email: 'f@unimar.edu.ve', password: 'unimar123' },
      { perfilId: 'perf-est', soloWeb: true },
    );
    expect(resWeb.usuario.rol).toBe('COMUNICADOR');
    expect(resWeb.usuario.perfil_id).toBe('perf-com');
  });

  it('listarPerfiles y cambiarPerfil validan propiedad del perfil y re-mintean JWT', async () => {
    const perfiles: PerfilUsuario[] = [
      {
        id: 'perf-com',
        rol: 'COMUNICADOR',
        decanatoId: 5,
        decanatoNombre: 'Ingeniería y Afines',
        carreraId: null,
        trimestre: null,
        esEgresado: false,
        esPrincipal: true,
      },
      {
        id: 'perf-est',
        rol: 'ESTUDIANTE',
        decanatoId: 6,
        decanatoNombre: 'Postgrado',
        carreraId: null,
        trimestre: 2,
        esEgresado: false,
        esPrincipal: false,
      },
    ];
    const usuario: Usuario = {
      id: 'uuid-flavio',
      cedula: '17420667',
      nombre: 'Flavio Rosales',
      rolNombre: 'COMUNICADOR',
      decanatoId: 5,
      carreraId: null,
      trimestre: null,
      esEgresado: false,
      preferencias: {},
      perfiles,
    };

    const authService = new AuthService(
      {
        validateCredentials: async () => ({
          cedula: 'V-12345678',
          nombre: 'x',
          decanatoId: null,
          email: 'x@unimar.edu.ve',
        }),
      },
      makeUsuarioRepo({
        listarPerfilesUsuario: async () => perfiles,
        obtenerUsuarioConPerfiles: async () => usuario,
      }),
      {
        sign: (c: Claims) => `jwt-${c.perfil_id}-${c.role}`,
        verify: () => ({}) as Claims,
      },
      makeUnitOfWork(),
    );

    const claims: Claims = {
      sub: 'uuid-flavio',
      perfil_id: 'perf-com',
      role: 'COMUNICADOR',
      decanato_id: 5,
      nombre: 'Flavio Rosales',
    };

    await expect(authService.listarPerfiles(claims)).resolves.toEqual(perfiles);

    const cambiado = await authService.cambiarPerfil(claims, 'perf-est');
    expect(cambiado.token).toBe('jwt-perf-est-ESTUDIANTE');
    expect(cambiado.usuario).toMatchObject({
      rol: 'ESTUDIANTE',
      perfil_id: 'perf-est',
      decanato_id: 6,
      trimestre: 2,
    });

    await expect(authService.cambiarPerfil(claims, 'perf-ajeno')).rejects.toThrow(NotFoundError);
  });

  it('propaga carrera, trimestre y egresado de estudiantes al JWT y respuesta', async () => {
    const perfil = {
      cedula: '25123456',
      nombre: 'Elena Egresada',
      decanatoId: 5,
      carreraId: 10,
      trimestre: null,
      esEgresado: true,
      email: 'elena.egresada@unimar.edu.ve',
    };
    const usuarioEgresado: Usuario = {
      id: 'uuid-elena',
      cedula: perfil.cedula,
      nombre: perfil.nombre,
      rolNombre: 'ESTUDIANTE',
      decanatoId: 5,
      carreraId: 10,
      trimestre: null,
      esEgresado: true,
      preferencias: {},
      perfiles: [
        {
          id: 'perf-elena',
          rol: 'ESTUDIANTE',
          decanatoId: 5,
          decanatoNombre: 'Ingeniería y Afines',
          carreraId: 10,
          trimestre: null,
          esEgresado: true,
          esPrincipal: true,
        },
      ],
    };

    const signedClaims: Claims[] = [];
    const authService = new AuthService(
      { validateCredentials: async () => perfil },
      makeUsuarioRepo({ upsertDesdePerfil: async () => usuarioEgresado }),
      {
        sign: (c: Claims) => {
          signedClaims.push(c);
          return 'jwt-elena';
        },
        verify: () => ({}) as Claims,
      },
      makeUnitOfWork(),
    );

    const res = await authService.login({
      email: 'elena.egresada@unimar.edu.ve',
      password: 'unimar123',
    });

    expect(signedClaims[0]).toMatchObject({
      sub: 'uuid-elena',
      perfil_id: 'perf-elena',
      decanato_id: 5,
      carrera_id: 10,
      trimestre: null,
      es_egresado: true,
    });
    expect(res.usuario).toMatchObject({
      decanato_id: 5,
      carrera_id: 10,
      trimestre: null,
      es_egresado: true,
    });
  });
});
