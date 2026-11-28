import { api } from '@/shared/api/axios';

/** Espejo del wire de GET /pensums (BFF módulo Identidad). */
export interface Pensum {
  id: number;
  carreraId: number;
  /** Código oficial: "17-5", "17-6", "ÚNICO"… */
  codigo: string;
  nombre: string;
}

export async function listarPensums(carreraId?: number): Promise<Pensum[]> {
  const { data } = await api.get<Pensum[]>('/pensums', {
    params: carreraId !== undefined ? { carrera_id: carreraId } : undefined,
  });
  return data;
}
