import { api } from '@/shared/api/axios';

/** Espejo del wire de GET /carreras (BFF módulo Identidad). */
export interface Carrera {
  id: number;
  decanatoId: number;
  nombre: string;
}

export async function listarCarreras(decanatoId?: number): Promise<Carrera[]> {
  const { data } = await api.get<Carrera[]>('/carreras', {
    params: decanatoId !== undefined ? { decanato_id: decanatoId } : undefined,
  });
  return data;
}
