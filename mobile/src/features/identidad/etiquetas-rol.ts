import type { Rol } from './types';

/**
 * Etiquetas presentables de los roles (Sentence Case, STYLE.md §2).
 * `ADMIN` es la Dirección de Comunicación; el administrador de sistema es
 * `ADMIN_SISTEMA` y no tiene permisos editoriales.
 */
export const ETIQUETAS_ROL: Record<Rol, string> = {
  ESTUDIANTE: 'Estudiante',
  PROFESOR: 'Profesor',
  PERSONAL: 'Personal',
  COMUNICADOR: 'Comunicador',
  ADMIN: 'Dirección',
  ADMIN_SISTEMA: 'Administrador del sistema',
};

export function etiquetaRol(rol: Rol | null | undefined): string {
  return rol ? ETIQUETAS_ROL[rol] : '';
}

/** Variante compacta para columnas estrechas (matriz de roles). */
export const ETIQUETAS_ROL_CORTAS: Record<Rol, string> = {
  ESTUDIANTE: 'Estudiante',
  PROFESOR: 'Profesor',
  PERSONAL: 'Personal',
  COMUNICADOR: 'Comunicador',
  ADMIN: 'Dirección',
  ADMIN_SISTEMA: 'Admin. sistema',
};

export function etiquetaRolCorta(rol: Rol | null | undefined): string {
  return rol ? ETIQUETAS_ROL_CORTAS[rol] : '';
}
