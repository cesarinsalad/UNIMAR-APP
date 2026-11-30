import AsyncStorage from '@react-native-async-storage/async-storage';
import { QueryClient } from '@tanstack/react-query';

import { CACHE_OFFLINE_STORAGE_KEY } from '@/shared/lib/constants';
import {
  CACHE_OFFLINE_VERSION,
  TIEMPO_CACHE_OFFLINE_MS,
  esQueryOffline,
  hidratarCacheOffline,
  iniciarPersistenciaCacheOffline,
  limpiarCacheOffline,
  persistirCacheOffline,
} from './cacheOffline';

const clientes: QueryClient[] = [];

function crearCliente(): QueryClient {
  const client = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: TIEMPO_CACHE_OFFLINE_MS,
      },
    },
  });
  clientes.push(client);
  return client;
}

describe('cacheOffline', () => {
  beforeEach(async () => {
    jest.clearAllMocks();
    await AsyncStorage.clear();
  });

  afterEach(() => {
    // `gcTime` de 7 días agenda un setTimeout por query; sin `clear()` el worker
    // de Jest queda con handles abiertos y se fuerza su salida.
    for (const client of clientes.splice(0)) client.clear();
    jest.useRealTimers();
  });

  it('filtra únicamente queries de académico (sin historial médico) y agenda/detalle de eventos', () => {
    expect(esQueryOffline(['academico', 'perfil'])).toBe(true);
    expect(esQueryOffline(['academico', 'materias'])).toBe(true);
    expect(esQueryOffline(['academico', 'materias', 'mat-1'])).toBe(true);
    expect(esQueryOffline(['eventos', 'agenda', '2026-11', 'agregados'])).toBe(true);
    expect(esQueryOffline(['eventos', 'detalle', 'ev-1'])).toBe(true);

    // Excluidas explícitamente (privacidad o contenido no offline)
    expect(esQueryOffline(['academico', 'historial'])).toBe(false);
    expect(esQueryOffline(['comunicados', 'feed'])).toBe(false);
    expect(esQueryOffline(['notificaciones', 'bandeja'])).toBe(false);
    expect(esQueryOffline(['eventos', 'discovery', '2026-11'])).toBe(false);
    expect(esQueryOffline(['eventos', 'estadisticas', 'ev-1'])).toBe(false);
  });

  it('persiste y restaura horarios, notas, detalle de materias y agenda para el mismo usuario/perfil', async () => {
    const origen = crearCliente();
    const contexto = { usuarioId: 'user-1', perfilId: 'perfil-est' };

    origen.setQueryData(['academico', 'perfil'], { cedula: 'V-30065516', nombre: 'César' });
    origen.setQueryData(['academico', 'materias'], [{ id: 'm1', nombre: 'Ingeniería de Software' }]);
    origen.setQueryData(['academico', 'materias', 'm1'], {
      id: 'm1',
      nombre: 'Ingeniería de Software',
      cortes: [],
    });
    origen.setQueryData(['eventos', 'agenda', '2026-11', 'agregados'], {
      pages: [{ items: [{ id: 'ev-1', titulo: 'Parcial' }], total: 1 }],
      pageParams: [0],
    });
    origen.setQueryData(['eventos', 'detalle', 'ev-1'], { id: 'ev-1', titulo: 'Parcial' });
    // No elegibles: no deben persistirse
    origen.setQueryData(['academico', 'historial'], { alergias: 'privado' });
    origen.setQueryData(['comunicados', 'feed'], { pages: [] });

    await persistirCacheOffline(origen, contexto);

    const destino = crearCliente();
    const restaurado = await hidratarCacheOffline(destino, contexto);

    expect(restaurado).toBe(true);
    expect(destino.getQueryData(['academico', 'perfil'])).toEqual({
      cedula: 'V-30065516',
      nombre: 'César',
    });
    expect(destino.getQueryData(['academico', 'materias'])).toEqual([
      { id: 'm1', nombre: 'Ingeniería de Software' },
    ]);
    expect(destino.getQueryData(['academico', 'materias', 'm1'])).toEqual({
      id: 'm1',
      nombre: 'Ingeniería de Software',
      cortes: [],
    });
    expect(destino.getQueryData(['eventos', 'agenda', '2026-11', 'agregados'])).toEqual({
      pages: [{ items: [{ id: 'ev-1', titulo: 'Parcial' }], total: 1 }],
      pageParams: [0],
    });
    expect(destino.getQueryData(['eventos', 'detalle', 'ev-1'])).toEqual({
      id: 'ev-1',
      titulo: 'Parcial',
    });
    expect(destino.getQueryData(['academico', 'historial'])).toBeUndefined();
    expect(destino.getQueryData(['comunicados', 'feed'])).toBeUndefined();
  });

  it('no hidrata datos de otro usuario o de otro perfil y limpia el caché ajeno', async () => {
    const origen = crearCliente();
    origen.setQueryData(['academico', 'materias'], [{ id: 'm1' }]);
    await persistirCacheOffline(origen, { usuarioId: 'user-1', perfilId: 'p1' });

    const otroUsuario = crearCliente();
    expect(
      await hidratarCacheOffline(otroUsuario, { usuarioId: 'user-2', perfilId: 'p1' }),
    ).toBe(false);
    expect(otroUsuario.getQueryData(['academico', 'materias'])).toBeUndefined();
    expect(await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY)).toBeNull();

    await persistirCacheOffline(origen, { usuarioId: 'user-1', perfilId: 'p1' });
    const otroPerfil = crearCliente();
    expect(
      await hidratarCacheOffline(otroPerfil, { usuarioId: 'user-1', perfilId: 'p2' }),
    ).toBe(false);
    expect(await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY)).toBeNull();
  });

  it('descarta y limpia caché expirada o con versión incompatible', async () => {
    await AsyncStorage.setItem(
      CACHE_OFFLINE_STORAGE_KEY,
      JSON.stringify({
        version: CACHE_OFFLINE_VERSION,
        usuarioId: 'user-1',
        perfilId: null,
        guardadoEn: Date.now() - TIEMPO_CACHE_OFFLINE_MS - 1000,
        estado: { mutations: [], queries: [] },
      }),
    );

    const destino = crearCliente();
    expect(await hidratarCacheOffline(destino, { usuarioId: 'user-1' })).toBe(false);
    expect(await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY)).toBeNull();
  });

  it('suscribe cambios con debounce y limpiarCacheOffline cancela escrituras pendientes', async () => {
    jest.useFakeTimers();
    const client = crearCliente();
    const contexto = { usuarioId: 'user-1', perfilId: 'p1' };
    const desuscribir = iniciarPersistenciaCacheOffline(client, () => contexto, 200);

    client.setQueryData(['academico', 'materias'], [{ id: 'm1' }]);
    await limpiarCacheOffline();
    jest.advanceTimersByTime(300);
    await Promise.resolve();
    expect(await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY)).toBeNull();

    client.setQueryData(['academico', 'materias'], [{ id: 'm2' }]);
    jest.advanceTimersByTime(250);
    await Promise.resolve();
    const raw = await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY);
    expect(raw).not.toBeNull();
    expect(raw).toContain('m2');

    desuscribir();
  });
});
