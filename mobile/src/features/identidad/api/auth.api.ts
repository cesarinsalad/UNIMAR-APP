import { api } from '@/shared/api/axios';
import type { PerfilUsuario, SesionActiva, Rol } from '../types';

export interface LoginOpciones {
  perfilId?: string;
  soloWeb?: boolean;
}

export async function login(
  email: string,
  password: string,
  opciones?: LoginOpciones,
): Promise<SesionActiva> {
  const { data } = await api.post<SesionActiva>('/auth/login', {
    email,
    password,
    ...(opciones?.perfilId ? { perfil_id: opciones.perfilId } : {}),
    ...(opciones?.soloWeb ? { solo_web: true } : {}),
  });
  return data;
}

export async function listarMisPerfiles(): Promise<PerfilUsuario[]> {
  const { data } = await api.get<PerfilUsuario[]>('/auth/perfiles');
  return data;
}

export async function cambiarPerfil(perfilId: string): Promise<SesionActiva> {
  const { data } = await api.post<SesionActiva>('/auth/cambiar-perfil', {
    perfil_id: perfilId,
  });
  return data;
}

export type { PerfilUsuario, SesionActiva, Rol };
