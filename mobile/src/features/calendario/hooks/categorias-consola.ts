import type { Rol } from '@/features/identidad/types';
import type { TipoEvento } from '../types';
import { audienciaParaEvento } from './formulario-evento';

/**
 * Categorías oficiales del calendario (las que pinta PALETA_CALENDARIO_UNIMAR
 * y filtra el Camino B). `PERSONAL` queda fuera: es privada del dueño y vive
 * en el tab calendario, no en la consola de gestión.
 */
export type CategoriaEventoConsola = 'INSTITUCIONAL' | 'CAMPUS' | 'DECANATO' | 'FERIADO';

/**
 * Categorías que la consola ofrece al crear un evento. El ADMIN crea las
 * cuatro; el COMUNICADOR solo "Decanato" (su RLS le impide el alcance global
 * y los tipos institucionales). El primero es el default del formulario:
 * CAMPUS replica el alcance global que el formulario daba por defecto.
 */
export function categoriasConsola(rol: Rol | null | undefined): CategoriaEventoConsola[] {
  if (rol === 'ADMIN') return ['CAMPUS', 'DECANATO', 'INSTITUCIONAL', 'FERIADO'];
  if (rol === 'COMUNICADOR') return ['DECANATO'];
  return [];
}

/** Categoría → `tipo` del wire: Campus y Decanato son OFICIAL (con/sin audiencia). */
export function tipoWireDeCategoria(categoria: CategoriaEventoConsola): TipoEvento {
  return categoria === 'CAMPUS' || categoria === 'DECANATO' ? 'OFICIAL' : categoria;
}

/**
 * Categoría visible de un evento existente: los OFICIALES se despliegan por
 * su audiencia (sin decanatos = Campus global; con decanatos = Decanato),
 * igual que `clasificarEventoVisual`. Un PERSONAL (fuera de la consola) cae
 * en Campus para no romper el formulario.
 */
export function categoriaDeEvento(
  tipo: TipoEvento,
  decanatoIds: readonly number[],
): CategoriaEventoConsola {
  if (tipo === 'OFICIAL') return decanatoIds.length > 0 ? 'DECANATO' : 'CAMPUS';
  return tipo === 'INSTITUCIONAL' || tipo === 'FERIADO' ? tipo : 'CAMPUS';
}

/**
 * Audiencia que viaja en el wire según la categoría: Decanato usa la regla
 * de `audienciaParaEvento` (COMUNICADOR fijo a su decanato); Campus es un
 * OFICIAL global (`[]`); Institucional y Feriado no aceptan audiencia (`null`).
 */
export function audienciaDeCategoria(
  rol: Rol | 'ESTUDIANTE',
  categoria: CategoriaEventoConsola,
  decanatoId: number | null,
  seleccion: number[] | null,
): number[] | null {
  if (categoria === 'CAMPUS') return [];
  if (categoria === 'DECANATO') {
    return audienciaParaEvento(rol, 'OFICIAL', decanatoId, seleccion);
  }
  return null;
}
