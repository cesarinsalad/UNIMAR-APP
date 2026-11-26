import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  dehydrate,
  hydrate,
  type DehydratedState,
  type QueryClient,
  type QueryKey,
} from '@tanstack/react-query';

import { CACHE_OFFLINE_STORAGE_KEY } from '@/shared/lib/constants';

/** Retención máxima de la caché offline en disco y en memoria (7 días). */
export const TIEMPO_CACHE_OFFLINE_MS = 7 * 24 * 60 * 60 * 1000;

/** Versión del formato persistido: subirla invalida cachés anteriores. */
export const CACHE_OFFLINE_VERSION = 1;

export interface ContextoCacheOffline {
  usuarioId: string;
  perfilId?: string | null;
}

interface SobreCacheOffline {
  version: number;
  usuarioId: string;
  perfilId: string | null;
  guardadoEn: number;
  estado: DehydratedState;
}

let temporizadorGuardado: ReturnType<typeof setTimeout> | null = null;

function cancelarGuardadoPendiente(): void {
  if (temporizadorGuardado !== null) {
    clearTimeout(temporizadorGuardado);
    temporizadorGuardado = null;
  }
}

/**
 * Determina si una query de TanStack Query debe persistirse en disco para
 * lectura offline:
 * - Académico: perfil, materias (horarios + notas) y detalle de cada materia.
 *   Excluye explícitamente `historial` (expediente médico) por privacidad.
 * - Calendario: agenda (ventanas mensual/semanal) y detalle de eventos.
 */
export function esQueryOffline(queryKey: QueryKey): boolean {
  if (!Array.isArray(queryKey) || queryKey.length < 2) return false;
  const [modulo, recurso] = queryKey;
  if (modulo === 'academico') {
    return recurso === 'perfil' || recurso === 'materias';
  }
  if (modulo === 'eventos') {
    return recurso === 'agenda' || recurso === 'detalle';
  }
  return false;
}

/**
 * Serializa y guarda en AsyncStorage las queries offline exitosas del cliente.
 * Best-effort: cualquier fallo de almacenamiento (cuota, modo privado) se
 * ignora silenciosamente para no afectar la experiencia normal.
 */
export async function persistirCacheOffline(
  client: QueryClient,
  contexto: ContextoCacheOffline,
): Promise<void> {
  try {
    const estado = dehydrate(client, {
      shouldDehydrateQuery: (query) =>
        query.state.status === 'success' &&
        query.state.data !== undefined &&
        esQueryOffline(query.queryKey),
    });

    if (estado.queries.length === 0) return;

    const sobre: SobreCacheOffline = {
      version: CACHE_OFFLINE_VERSION,
      usuarioId: contexto.usuarioId,
      perfilId: contexto.perfilId ?? null,
      guardadoEn: Date.now(),
      estado,
    };
    await AsyncStorage.setItem(CACHE_OFFLINE_STORAGE_KEY, JSON.stringify(sobre));
  } catch {
    // Best-effort: el modo offline es degradación elegante, no bloqueante.
  }
}

/**
 * Restaura en `client` las queries offline guardadas en AsyncStorage si
 * corresponden al mismo usuario y perfil y no han expirado. Si pertenecen a
 * otra sesión o están vencidas/corruptas, limpia el almacenamiento.
 */
export async function hidratarCacheOffline(
  client: QueryClient,
  contexto: ContextoCacheOffline,
): Promise<boolean> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_OFFLINE_STORAGE_KEY);
    if (!raw) return false;

    const sobre = JSON.parse(raw) as Partial<SobreCacheOffline>;
    const perfilEsperado = contexto.perfilId ?? null;
    const vigente =
      typeof sobre.guardadoEn === 'number' &&
      Date.now() - sobre.guardadoEn <= TIEMPO_CACHE_OFFLINE_MS;

    if (
      sobre.version !== CACHE_OFFLINE_VERSION ||
      sobre.usuarioId !== contexto.usuarioId ||
      (sobre.perfilId ?? null) !== perfilEsperado ||
      !vigente ||
      !sobre.estado ||
      !Array.isArray(sobre.estado.queries)
    ) {
      await limpiarCacheOffline();
      return false;
    }

    const queriesPermitidas = sobre.estado.queries.filter((q) => esQueryOffline(q.queryKey));
    if (queriesPermitidas.length === 0) return false;

    hydrate(client, {
      ...sobre.estado,
      queries: queriesPermitidas,
    });
    return true;
  } catch {
    await limpiarCacheOffline();
    return false;
  }
}

/**
 * Borra la caché offline persistida y cancela cualquier escritura pendiente.
 * Debe invocarse al cerrar sesión o cambiar de perfil/usuario.
 */
export async function limpiarCacheOffline(): Promise<void> {
  cancelarGuardadoPendiente();
  try {
    await AsyncStorage.removeItem(CACHE_OFFLINE_STORAGE_KEY);
  } catch {
    // Best-effort.
  }
}

/**
 * Suscribe `client` para persistir automáticamente (con debounce) cada vez que
 * una query offline recibe datos frescos. Devuelve una función para cancelar
 * la suscripción.
 */
export function iniciarPersistenciaCacheOffline(
  client: QueryClient,
  obtenerContexto: () => ContextoCacheOffline | null,
  debounceMs = 400,
): () => void {
  const desuscribir = client.getQueryCache().subscribe((evento) => {
    if (evento.type !== 'updated') return;
    const { query } = evento;
    if (query.state.status !== 'success' || query.state.data === undefined) return;
    if (!esQueryOffline(query.queryKey)) return;

    const contexto = obtenerContexto();
    if (!contexto) return;

    cancelarGuardadoPendiente();
    temporizadorGuardado = setTimeout(() => {
      temporizadorGuardado = null;
      const contextoActual = obtenerContexto();
      if (!contextoActual) return;
      void persistirCacheOffline(client, contextoActual);
    }, debounceMs);
  });

  return () => {
    cancelarGuardadoPendiente();
    desuscribir();
  };
}
