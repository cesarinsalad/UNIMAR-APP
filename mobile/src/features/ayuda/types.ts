import type { Rol } from '@/features/identidad/types';

/**
 * Manual de usuario / Preguntas frecuentes de UNIMAR Campus.
 * Catálogo estático versionado filtrado por el rol activo del usuario.
 */

export type IconoAyuda =
  | 'cuenta'
  | 'noticias-agenda'
  | 'clases-pensum'
  | 'tramites-cuotas'
  | 'publicar'
  | 'avisos-decanato'
  | 'direccion';

export interface PreguntaAyuda {
  id: string;
  pregunta: string;
  respuesta: string;
  /** Pasos numerados opcionales para guías prácticas ("cómo hacer X"). */
  pasos?: readonly string[];
  /** Roles que ven esta pregunta. Si se omite, aplica a todos los roles del tema. */
  roles?: readonly Rol[];
}

export interface TemaAyuda {
  /** Slug de la ruta `/ayuda/[slug]`. */
  id: string;
  titulo: string;
  descripcion: string;
  icono: IconoAyuda;
  /** Roles que ven este tema. Si se omite, aplica a todos los roles con Perfil. */
  roles?: readonly Rol[];
  preguntas: readonly PreguntaAyuda[];
}
