import { jest } from '@jest/globals';
import * as SecureStore from 'expo-secure-store';

import {
  BIOMETRIA_STORAGE_KEY,
  BIOMETRIA_TOKEN_KEY,
  TOKEN_STORAGE_KEY,
  ULTIMO_PERFIL_STORAGE_KEY,
} from '@/shared/lib/constants';
import { queryClient } from '@/shared/api/queryClient';
import type { PerfilUsuario } from '../types';

const mockApiGet = jest.fn<(...args: unknown[]) => Promise<unknown>>();
const mockApiPost = jest.fn<(...args: unknown[]) => Promise<unknown>>();

jest.mock('@/shared/api/axios', () => ({
  api: {
    delete: jest.fn(async () => undefined),
    get: (...args: unknown[]) => mockApiGet(...args),
    post: (...args: unknown[]) => mockApiPost(...args),
  },
}));

jest.mock('@/shared/api/queryClient', () => ({
  queryClient: { clear: jest.fn() },
}));

jest.mock('@/shared/notifications/pendingLink', () => ({
  limpiarRutaPendiente: jest.fn(),
}));

jest.mock('expo-secure-store', () => {
  const store = new Map<string, string>();
  return {
    __store: store,
    getItemAsync: jest.fn(async (key: string) => store.get(key) ?? null),
    setItemAsync: jest.fn(async (key: string, value: string) => {
      store.set(key, value);
    }),
    deleteItemAsync: jest.fn(async (key: string) => {
      store.delete(key);
    }),
    canUseBiometricAuthentication: jest.fn(() => true),
  };
});

import { leerUltimoPerfil, useSesionStore } from './sesion.store';

type MockedSecureStore = typeof SecureStore & {
  __store: Map<string, string>;
};

const mockedStore = SecureStore as unknown as MockedSecureStore;

function encodeBase64Url(json: string): string {
  return Buffer.from(json, 'utf-8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function crearTokenJwt(
  expOffsetSec = 3600,
  role:
    | 'ESTUDIANTE'
    | 'PROFESOR'
    | 'PERSONAL'
    | 'COMUNICADOR'
    | 'ADMIN'
    | 'ADMIN_SISTEMA' = 'ESTUDIANTE',
  extra: Record<string, unknown> = {},
): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const header = encodeBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = encodeBase64Url(
    JSON.stringify({
      sub: 'user-123',
      role,
      decanato_id: 1,
      nombre: 'Ana Pérez',
      iat: nowSec,
      exp: nowSec + expOffsetSec,
      ...extra,
    }),
  );
  return `${header}.${payload}.firma`;
}

beforeEach(() => {
  mockedStore.__store.clear();
  mockApiGet.mockReset();
  mockApiPost.mockReset();
  jest.clearAllMocks();

  jest.mocked(SecureStore.getItemAsync).mockImplementation(
    async (key: string) => mockedStore.__store.get(key) ?? null,
  );
  jest.mocked(SecureStore.setItemAsync).mockImplementation(
    async (key: string, value: string) => {
      mockedStore.__store.set(key, value);
    },
  );
  jest.mocked(SecureStore.deleteItemAsync).mockImplementation(async (key: string) => {
    mockedStore.__store.delete(key);
  });
  jest.mocked(SecureStore.canUseBiometricAuthentication).mockReturnValue(true);

  useSesionStore.setState({
    token: null,
    usuario: null,
    perfiles: [],
    emailSesion: null,
    dispositivoId: null,
    pushDeshabilitado: false,
    biometriaActiva: false,
    bloqueadoPorBiometria: false,
    cambiandoPerfil: false,
    hidratado: false,
    loggingOut: false,
  });
});

describe('useSesionStore — roles', () => {
  it.each(['PROFESOR', 'PERSONAL', 'COMUNICADOR', 'ADMIN', 'ADMIN_SISTEMA'] as const)(
    'setSesion hidrata el rol %s desde el JWT',
    async (rol) => {
      const token = crearTokenJwt(3600, rol);
      await useSesionStore.getState().setSesion(token);

      expect(useSesionStore.getState().usuario?.rol).toBe(rol);
    },
  );
});

describe('useSesionStore — seguridad biométrica', () => {
  it('activarBiometria cifra el token, guarda la bandera, borra el token plano y activa biometriaActiva', async () => {
    const token = crearTokenJwt();
    await useSesionStore.getState().setSesion(token);
    expect(mockedStore.__store.get(TOKEN_STORAGE_KEY)).toBe(token);

    const resultado = await useSesionStore.getState().activarBiometria();

    expect(resultado).toEqual({ ok: true });
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(
      BIOMETRIA_TOKEN_KEY,
      token,
      expect.objectContaining({ requireAuthentication: true }),
    );
    expect(mockedStore.__store.get(BIOMETRIA_TOKEN_KEY)).toBe(token);
    expect(mockedStore.__store.get(BIOMETRIA_STORAGE_KEY)).toBe('true');
    expect(mockedStore.__store.has(TOKEN_STORAGE_KEY)).toBe(false);
    expect(useSesionStore.getState().biometriaActiva).toBe(true);
    expect(useSesionStore.getState().bloqueadoPorBiometria).toBe(false);
  });

  it('activarBiometria sin soporte biométrico retorna no_disponible y mantiene biometriaActiva en false', async () => {
    const token = crearTokenJwt();
    await useSesionStore.getState().setSesion(token);
    jest.mocked(SecureStore.canUseBiometricAuthentication).mockReturnValue(false);

    const resultado = await useSesionStore.getState().activarBiometria();

    expect(resultado).toEqual({ ok: false, motivo: 'no_disponible' });
    expect(useSesionStore.getState().biometriaActiva).toBe(false);
    expect(mockedStore.__store.get(TOKEN_STORAGE_KEY)).toBe(token);
    expect(mockedStore.__store.has(BIOMETRIA_TOKEN_KEY)).toBe(false);
  });

  it('activarBiometria cancelado por el usuario limpia claves biométricas y retorna cancelado', async () => {
    const token = crearTokenJwt();
    await useSesionStore.getState().setSesion(token);
    jest
      .mocked(SecureStore.setItemAsync)
      .mockRejectedValueOnce(new Error('User canceled the authentication'));

    const resultado = await useSesionStore.getState().activarBiometria();

    expect(resultado).toEqual({ ok: false, motivo: 'cancelado' });
    expect(useSesionStore.getState().biometriaActiva).toBe(false);
    expect(mockedStore.__store.has(BIOMETRIA_STORAGE_KEY)).toBe(false);
    expect(mockedStore.__store.has(BIOMETRIA_TOKEN_KEY)).toBe(false);
    expect(mockedStore.__store.get(TOKEN_STORAGE_KEY)).toBe(token);
  });

  it('hydrate con bandera biométrica activa bloquea la app sin leer aún BIOMETRIA_TOKEN_KEY', async () => {
    const token = crearTokenJwt();
    mockedStore.__store.set(BIOMETRIA_STORAGE_KEY, 'true');
    mockedStore.__store.set(BIOMETRIA_TOKEN_KEY, token);

    await useSesionStore.getState().hydrate();

    const estado = useSesionStore.getState();
    expect(estado.token).toBeNull();
    expect(estado.usuario).toBeNull();
    expect(estado.biometriaActiva).toBe(true);
    expect(estado.bloqueadoPorBiometria).toBe(true);
    expect(estado.hidratado).toBe(true);
    expect(SecureStore.getItemAsync).toHaveBeenCalledWith(BIOMETRIA_STORAGE_KEY);
    expect(SecureStore.getItemAsync).not.toHaveBeenCalledWith(
      BIOMETRIA_TOKEN_KEY,
      expect.anything(),
    );
  });

  it('desbloquearConBiometria hidrata sesión si es válido, mantiene bloqueo si cancela y limpia si expiró', async () => {
    const tokenValido = crearTokenJwt(3600);
    mockedStore.__store.set(BIOMETRIA_STORAGE_KEY, 'true');
    mockedStore.__store.set(BIOMETRIA_TOKEN_KEY, tokenValido);
    await useSesionStore.getState().hydrate();

    // Caso 1: usuario cancela el prompt nativo
    jest
      .mocked(SecureStore.getItemAsync)
      .mockRejectedValueOnce(new Error('User canceled the authentication'));
    const resCancelado = await useSesionStore.getState().desbloquearConBiometria();
    expect(resCancelado).toBe('cancelado');
    expect(useSesionStore.getState().bloqueadoPorBiometria).toBe(true);
    expect(useSesionStore.getState().token).toBeNull();

    // Caso 2: verificación biométrica exitosa con token válido
    const resOk = await useSesionStore.getState().desbloquearConBiometria();
    expect(resOk).toBe('ok');
    expect(useSesionStore.getState().bloqueadoPorBiometria).toBe(false);
    expect(useSesionStore.getState().token).toBe(tokenValido);
    expect(useSesionStore.getState().usuario?.nombre).toBe('Ana Pérez');

    // Caso 3: token expirado en almacén biométrico
    const tokenExpirado = crearTokenJwt(-60);
    mockedStore.__store.set(BIOMETRIA_TOKEN_KEY, tokenExpirado);
    useSesionStore.getState().bloquearPorBiometria();
    const resExpirado = await useSesionStore.getState().desbloquearConBiometria();
    expect(resExpirado).toBe('expirado');
    expect(useSesionStore.getState().bloqueadoPorBiometria).toBe(false);
    expect(useSesionStore.getState().biometriaActiva).toBe(false);
    expect(useSesionStore.getState().token).toBeNull();
    expect(mockedStore.__store.has(BIOMETRIA_STORAGE_KEY)).toBe(false);
    expect(mockedStore.__store.has(BIOMETRIA_TOKEN_KEY)).toBe(false);
  });

  it('desactivarBiometria restaura TOKEN_STORAGE_KEY plano, borra claves biométricas y apaga biometriaActiva', async () => {
    const token = crearTokenJwt();
    await useSesionStore.getState().setSesion(token);
    await useSesionStore.getState().activarBiometria();

    expect(mockedStore.__store.has(TOKEN_STORAGE_KEY)).toBe(false);
    expect(useSesionStore.getState().biometriaActiva).toBe(true);

    await useSesionStore.getState().desactivarBiometria();

    expect(mockedStore.__store.get(TOKEN_STORAGE_KEY)).toBe(token);
    expect(mockedStore.__store.has(BIOMETRIA_STORAGE_KEY)).toBe(false);
    expect(mockedStore.__store.has(BIOMETRIA_TOKEN_KEY)).toBe(false);
    expect(useSesionStore.getState().biometriaActiva).toBe(false);
    expect(useSesionStore.getState().bloqueadoPorBiometria).toBe(false);
    expect(useSesionStore.getState().token).toBe(token);
  });

  it('bloquearPorBiometria limpia token y usuario de memoria y activa bloqueadoPorBiometria', async () => {
    const token = crearTokenJwt();
    await useSesionStore.getState().setSesion(token);
    await useSesionStore.getState().activarBiometria();

    useSesionStore.getState().bloquearPorBiometria();

    const estado = useSesionStore.getState();
    expect(estado.token).toBeNull();
    expect(estado.usuario).toBeNull();
    expect(estado.biometriaActiva).toBe(true);
    expect(estado.bloqueadoPorBiometria).toBe(true);
    expect(queryClient.clear).not.toHaveBeenCalled();
  });

  it('decodifica carrera_id, trimestre y es_egresado con defaults seguros si faltan', async () => {
    const tokenConSeg = crearTokenJwt(3600, 'ESTUDIANTE', {
      carrera_id: 10,
      trimestre: null,
      es_egresado: true,
    });
    await useSesionStore.getState().setSesion(tokenConSeg);
    expect(useSesionStore.getState().usuario).toMatchObject({
      carrera_id: 10,
      trimestre: null,
      es_egresado: true,
    });

    const tokenLegado = crearTokenJwt(3600, 'ESTUDIANTE');
    await useSesionStore.getState().setSesion(tokenLegado);
    expect(useSesionStore.getState().usuario).toMatchObject({
      carrera_id: null,
      trimestre: null,
      es_egresado: false,
    });
  });

  it('cambiarPerfil actualiza JWT, guarda último perfil (preservado en logout) y limpia caché', async () => {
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
    const tokenInicial = crearTokenJwt(3600, 'COMUNICADOR', {
      perfil_id: 'perf-com',
      decanato_id: 5,
    });
    await useSesionStore
      .getState()
      .setSesion(tokenInicial, null, perfiles, 'Flavio.Rosales@unimar.edu.ve');

    expect(await leerUltimoPerfil('flavio.rosales@unimar.edu.ve')).toBe('perf-com');

    const tokenNuevo = crearTokenJwt(3600, 'ESTUDIANTE', {
      perfil_id: 'perf-est',
      decanato_id: 6,
      trimestre: 2,
    });
    mockApiPost.mockResolvedValueOnce({
      data: {
        token: tokenNuevo,
        usuario: { id: 'user-123', rol: 'ESTUDIANTE', decanato_id: 6 },
        perfiles,
      },
    });

    await useSesionStore.getState().cambiarPerfil('perf-est');

    expect(mockApiPost).toHaveBeenCalledWith('/auth/cambiar-perfil', { perfil_id: 'perf-est' });
    expect(useSesionStore.getState().usuario?.rol).toBe('ESTUDIANTE');
    expect(useSesionStore.getState().usuario?.perfil_id).toBe('perf-est');
    expect(mockedStore.__store.get(TOKEN_STORAGE_KEY)).toBe(tokenNuevo);
    expect(queryClient.clear).toHaveBeenCalledTimes(1);

    await useSesionStore.getState().logout();
    expect(useSesionStore.getState().perfiles).toEqual([]);
    expect(mockedStore.__store.has(ULTIMO_PERFIL_STORAGE_KEY)).toBe(true);
    expect(await leerUltimoPerfil('flavio.rosales@unimar.edu.ve')).toBe('perf-est');
  });
});
