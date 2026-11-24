import type { Rol } from '@/features/identidad/types';

import type { TemaAyuda } from './types';

function visibleParaRol(
  roles: readonly Rol[] | undefined,
  rol: Rol | null | undefined,
): boolean {
  if (!roles || roles.length === 0) return true;
  if (!rol) return false;
  return roles.includes(rol);
}

/**
 * Devuelve los temas y preguntas aplicables al rol activo.
 * Si un tema queda sin preguntas visibles para ese rol, se omite.
 */
export function temasParaRol(
  catalogo: readonly TemaAyuda[],
  rol: Rol | null | undefined,
): TemaAyuda[] {
  const resultado: TemaAyuda[] = [];
  for (const tema of catalogo) {
    if (!visibleParaRol(tema.roles, rol)) continue;
    const preguntas = tema.preguntas.filter((p) => visibleParaRol(p.roles, rol));
    if (preguntas.length === 0) continue;
    resultado.push({ ...tema, preguntas });
  }
  return resultado;
}

/** Busca un tema por slug ya filtrado para el rol activo. */
export function buscarTemaParaRol(
  catalogo: readonly TemaAyuda[],
  slug: string | undefined,
  rol: Rol | null | undefined,
): TemaAyuda | undefined {
  if (!slug) return undefined;
  return temasParaRol(catalogo, rol).find((tema) => tema.id === slug);
}

export function etiquetaCantidadPreguntas(total: number): string {
  return total === 1 ? '1 pregunta' : `${total} preguntas`;
}
