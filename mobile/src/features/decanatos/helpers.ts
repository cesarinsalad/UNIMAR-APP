import type { ContactoDirecto } from '@/shared/ui';
import type { Decanato, GrupoDecanato } from './types';

export const ETIQUETA_GRUPO: Record<GrupoDecanato, string> = {
  pregrado: 'Decanatos',
  postgrado: 'Investigación y Postgrado',
};

const CONECTORES = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'e']);

/**
 * Iniciales para el avatar de una autoridad: primera y segunda palabra
 * significativa (sin conectores ni iniciales sueltas). Nunca fotografías.
 */
export function iniciales(nombre: string): string {
  const palabras = nombre
    .split(/\s+/)
    .map((palabra) => palabra.replace(/[.,]/g, ''))
    .filter(
      (palabra) =>
        palabra.length > 2 && !CONECTORES.has(palabra.toLowerCase()),
    );
  const primera = palabras[0]?.[0] ?? '';
  const segunda = palabras[1]?.[0] ?? '';
  return `${primera}${segunda}`.toUpperCase();
}

export function decanatosDe(
  catalogo: readonly Decanato[],
  grupo: GrupoDecanato,
): Decanato[] {
  return catalogo.filter((decanato) => decanato.grupo === grupo);
}

export function buscarDecanato(
  catalogo: readonly Decanato[],
  id: string | undefined,
): Decanato | undefined {
  if (!id) return undefined;
  return catalogo.find((decanato) => decanato.id === id);
}

/** Correo y teléfono generales del decanato, listos para la fila compartida. */
export function contactosDe(decanato: Decanato): ContactoDirecto[] {
  return [
    {
      etiqueta: 'Correo',
      tipo: 'email',
      valor: decanato.correo,
      destino: `mailto:${decanato.correo}`,
    },
    {
      etiqueta: 'Teléfono',
      tipo: 'telefono',
      valor: decanato.telefono,
      destino: decanato.telefonoDestino,
    },
  ];
}
