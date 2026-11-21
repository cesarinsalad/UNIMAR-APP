import { api } from '@/shared/api/axios';
import type { PaginaRemota } from '@/shared/lib/paginar';
import type {
  ActualizarUsuarioAdminBody,
  CrearUsuarioAdminBody,
  ResumenRolesAdmin,
  Rol,
  UsuarioAdmin,
} from '../types';

export interface FiltroUsuariosAdmin {
  q?: string;
  rol?: Rol;
  decanatoId?: number;
  limit: number;
  offset: number;
}

export async function listarUsuariosAdmin(
  filtro: FiltroUsuariosAdmin,
): Promise<PaginaRemota<UsuarioAdmin>> {
  const { data } = await api.get<PaginaRemota<UsuarioAdmin>>('/admin/usuarios', {
    params: {
      q: filtro.q,
      rol: filtro.rol,
      decanato_id: filtro.decanatoId,
      limit: filtro.limit,
      offset: filtro.offset,
    },
  });
  return data;
}

export async function obtenerResumenRoles(): Promise<ResumenRolesAdmin> {
  const { data } = await api.get<ResumenRolesAdmin>('/admin/roles/resumen');
  return data;
}

export async function crearUsuarioAdmin(
  body: CrearUsuarioAdminBody,
): Promise<UsuarioAdmin> {
  const { data } = await api.post<UsuarioAdmin>('/admin/usuarios', body);
  return data;
}

export async function actualizarUsuarioAdmin(
  id: string,
  body: ActualizarUsuarioAdminBody,
): Promise<UsuarioAdmin> {
  const { data } = await api.patch<UsuarioAdmin>(`/admin/usuarios/${id}`, body);
  return data;
}
