import Constants from 'expo-constants';

const fromExtra = (Constants.expoConfig?.extra as { apiBaseUrl?: string } | undefined)?.apiBaseUrl;

export const API_BASE_URL: string = fromExtra ?? 'http://localhost:3000/api/v1';

export const TOKEN_STORAGE_KEY = 'unimar.auth_token';

export const ULTIMO_PERFIL_STORAGE_KEY = 'unimar.ultimo_perfil';

export const BIOMETRIA_STORAGE_KEY = 'unimar.biometria_activa';

export const BIOMETRIA_TOKEN_KEY = 'unimar.biometria_token';

export const CACHE_OFFLINE_STORAGE_KEY = 'unimar.cache_offline_v1';

export const SESSION_HYDRATION_WINDOW_MS = 5 * 60 * 1000;