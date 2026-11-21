import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { siguienteOffsetConTotal, totalDePaginas } from '@/shared/lib/paginar';
import {
  actualizarUsuarioAdmin,
  crearUsuarioAdmin,
  listarUsuariosAdmin,
  obtenerResumenRoles,
} from '../api/adminUsuarios.api';
import { CLAVES_IDENTIDAD } from './queryKeys';
import type {
  ActualizarUsuarioAdminBody,
  CrearUsuarioAdminBody,
  Rol,
} from '../types';

export const PAGE_SIZE_ADMIN_USUARIOS = 20;

export function useAdminUsuarios(
  filtro: { q?: string; rol?: Rol; decanatoId?: number } = {},
) {
  return useInfiniteQuery({
    queryKey: CLAVES_IDENTIDAD.adminUsuarios(filtro),
    initialPageParam: 0,
    queryFn: ({ pageParam }) =>
      listarUsuariosAdmin({
        q: filtro.q || undefined,
        rol: filtro.rol,
        decanatoId: filtro.decanatoId,
        limit: PAGE_SIZE_ADMIN_USUARIOS,
        offset: pageParam as number,
      }),
    getNextPageParam: (ultima, _todas, ultimoOffset) =>
      siguienteOffsetConTotal(ultima, ultimoOffset, PAGE_SIZE_ADMIN_USUARIOS),
  });
}

export function totalUsuariosAdmin(
  query: ReturnType<typeof useAdminUsuarios>,
): number {
  return totalDePaginas(query.data?.pages);
}

export function useResumenRoles() {
  return useQuery({
    queryKey: CLAVES_IDENTIDAD.adminRolesResumen,
    queryFn: obtenerResumenRoles,
  });
}

export function useCrearUsuarioAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CrearUsuarioAdminBody) => crearUsuarioAdmin(body),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: CLAVES_IDENTIDAD.adminUsuariosBase }),
        qc.invalidateQueries({ queryKey: CLAVES_IDENTIDAD.adminRolesResumen }),
      ]);
    },
  });
}

export function useActualizarUsuarioAdmin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: ActualizarUsuarioAdminBody }) =>
      actualizarUsuarioAdmin(id, body),
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: CLAVES_IDENTIDAD.adminUsuariosBase }),
        qc.invalidateQueries({ queryKey: CLAVES_IDENTIDAD.adminRolesResumen }),
      ]);
    },
  });
}
