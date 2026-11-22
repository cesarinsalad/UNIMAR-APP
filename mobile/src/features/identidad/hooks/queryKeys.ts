import type { Rol } from '../types';

export const CLAVES_IDENTIDAD = {
  preferencias: ['identidad', 'preferencias'] as const,
  adminUsuariosBase: ['identidad', 'admin', 'usuarios'] as const,
  adminUsuarios: (filtro: {
    q?: string;
    rol?: Rol;
    decanatoId?: number;
    limite?: number;
  }) =>
    [
      'identidad',
      'admin',
      'usuarios',
      filtro.q ?? '',
      filtro.rol ?? '',
      filtro.decanatoId ?? '',
      filtro.limite ?? '',
    ] as const,
  adminRolesResumen: ['identidad', 'admin', 'roles', 'resumen'] as const,
};
