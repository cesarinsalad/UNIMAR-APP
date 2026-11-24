import type {
  CategoriaServicio,
  ModalidadTramite,
  ServicioAcademico,
  ServicioTramite,
} from './types';

export const ETIQUETA_CATEGORIA: Record<CategoriaServicio, string> = {
  tramites: 'Trámites académicos',
  pagos: 'Pagos',
  apoyo: 'Apoyo',
  recursos: 'Recursos',
};

export const ETIQUETA_MODALIDAD: Record<ModalidadTramite, string> = {
  presencial: 'Presencial',
  online: 'En línea',
};

/** Accesos rápidos del directorio (no se repiten en las secciones). */
export function serviciosDestacados(
  catalogo: readonly ServicioAcademico[],
): ServicioAcademico[] {
  return catalogo.filter((servicio) => servicio.destacado === true);
}

/** Servicios de una sección, en el orden del catálogo. */
export function serviciosDe(
  catalogo: readonly ServicioAcademico[],
  categoria: CategoriaServicio,
): ServicioAcademico[] {
  return catalogo.filter(
    (servicio) => servicio.destacado !== true && servicio.categoria === categoria,
  );
}

export function buscarServicio(
  catalogo: readonly ServicioAcademico[],
  id: string | undefined,
): ServicioAcademico | undefined {
  if (!id) return undefined;
  return catalogo.find((servicio) => servicio.id === id);
}

/** Modalidad que se muestra al abrir un trámite (la primera de la web). */
export function modalidadInicial(tramite: ServicioTramite): ModalidadTramite | null {
  return tramite.variantes?.[0]?.modalidad ?? null;
}

/** Pasos y nota vigentes para la modalidad elegida. */
export function pasosDeVariante(
  tramite: ServicioTramite,
  modalidad: ModalidadTramite | null,
): { pasos: string[]; nota?: string } {
  const variante =
    modalidad === null
      ? undefined
      : tramite.variantes?.find((item) => item.modalidad === modalidad);
  return {
    pasos: variante?.pasos ?? tramite.pasos ?? [],
    nota: variante?.nota ?? tramite.nota,
  };
}
