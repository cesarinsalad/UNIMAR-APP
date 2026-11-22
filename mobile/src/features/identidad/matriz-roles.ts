import type { Rol } from './types';

/**
 * Matriz de capacidades efectivas del sistema.
 *
 * Fuente de verdad auditada contra el backend:
 * - `authorize()` en `src/modules/*\/http/*Routes.ts` y la escalera RBAC de
 *   `src/shared/security/rbac.ts` (ADMIN > COMUNICADOR > ESTUDIANTE).
 * - Políticas RLS de `supabase/migrations/` (lectura por decanato/audiencia y
 *   escritura editorial).
 * - Decisiones de producto: ADMIN_SISTEMA es ortogonal (no hereda editorial y
 *   su superficie es /admin); los avisos de decanato son del COMUNICADOR.
 *
 * `si` = puede; `no` = no puede; `parcial` = puede con un límite (el motivo
 * vive en `detallePorRol`). Si el backend cambia, esta tabla debe cambiar con
 * él: es documentación ejecutable, no marketing.
 */
export type Cobertura = 'si' | 'no' | 'parcial';

export type GrupoCapacidad = 'Comunidad' | 'Editorial' | 'Sistema';

export interface CapacidadMatriz {
  id: string;
  etiqueta: string;
  grupo: GrupoCapacidad;
  porRol: Record<Rol, Cobertura>;
  detallePorRol?: Partial<Record<Rol, string>>;
}

const TODOS: Record<Rol, Cobertura> = {
  ESTUDIANTE: 'no',
  PROFESOR: 'no',
  PERSONAL: 'no',
  COMUNICADOR: 'no',
  ADMIN: 'no',
  ADMIN_SISTEMA: 'no',
};

function cobertura(parcial: Partial<Record<Rol, Cobertura>>): Record<Rol, Cobertura> {
  return { ...TODOS, ...parcial };
}

const LECTORES: Partial<Record<Rol, Cobertura>> = {
  ESTUDIANTE: 'si',
  PROFESOR: 'si',
  PERSONAL: 'si',
  COMUNICADOR: 'si',
  ADMIN: 'si',
};

const EDITORIAL: Partial<Record<Rol, Cobertura>> = {
  COMUNICADOR: 'si',
  ADMIN: 'si',
};

export const CAPACIDADES_MATRIZ: readonly CapacidadMatriz[] = [
  {
    id: 'leer-feed',
    etiqueta: 'Leer el feed de comunicados de su audiencia',
    grupo: 'Comunidad',
    porRol: cobertura(LECTORES),
  },
  {
    id: 'calendario-personal',
    etiqueta: 'Consultar el calendario y crear eventos personales',
    grupo: 'Comunidad',
    porRol: cobertura(LECTORES),
  },
  {
    id: 'notificaciones',
    etiqueta: 'Recibir notificaciones push de su decanato',
    grupo: 'Comunidad',
    porRol: cobertura(LECTORES),
  },
  {
    id: 'academico',
    etiqueta: 'Consultar materias, notas y carnet',
    grupo: 'Comunidad',
    porRol: cobertura({ ESTUDIANTE: 'si' }),
  },
  {
    id: 'redactar-comunicados',
    etiqueta: 'Redactar comunicados y enviarlos a revisión',
    grupo: 'Editorial',
    porRol: cobertura(EDITORIAL),
  },
  {
    id: 'aprobar-comunicados',
    etiqueta: 'Aprobar, rechazar o publicar comunicados',
    grupo: 'Editorial',
    porRol: cobertura({ ADMIN: 'si' }),
  },
  {
    id: 'avisos-decanato',
    etiqueta: 'Publicar avisos de decanato (14 días)',
    grupo: 'Editorial',
    porRol: cobertura({ COMUNICADOR: 'si' }),
    detallePorRol: {
      COMUNICADOR: 'Solo su decanato; ADMIN no los ve ni los gestiona.',
    },
  },
  {
    id: 'eventos-decanato',
    etiqueta: 'Crear eventos oficiales de su decanato',
    grupo: 'Editorial',
    porRol: cobertura(EDITORIAL),
  },
  {
    id: 'eventos-globales',
    etiqueta: 'Crear eventos globales, institucionales y feriados',
    grupo: 'Editorial',
    porRol: cobertura({ ADMIN: 'si' }),
  },
  {
    id: 'adjuntos',
    etiqueta: 'Adjuntar imágenes y documentos a comunicados',
    grupo: 'Editorial',
    porRol: cobertura(EDITORIAL),
  },
  {
    id: 'metricas',
    etiqueta: 'Ver métricas de lectura',
    grupo: 'Editorial',
    porRol: cobertura({ COMUNICADOR: 'parcial', ADMIN: 'si' }),
    detallePorRol: {
      COMUNICADOR: 'Acotadas a su decanato.',
      ADMIN: 'Alcance global.',
    },
  },
  {
    id: 'identidades',
    etiqueta: 'Administrar cuentas, roles y adscripciones',
    grupo: 'Sistema',
    porRol: cobertura({ ADMIN_SISTEMA: 'si' }),
  },
  {
    id: 'catalogo-roles',
    etiqueta: 'Consultar el resumen de roles y esta matriz',
    grupo: 'Sistema',
    porRol: cobertura({ ADMIN_SISTEMA: 'si' }),
  },
];

/** Roles en el orden de las columnas de la matriz. */
export const ROLES_MATRIZ: readonly Rol[] = [
  'ESTUDIANTE',
  'PROFESOR',
  'PERSONAL',
  'COMUNICADOR',
  'ADMIN',
  'ADMIN_SISTEMA',
];

const CAPACIDAD_PRINCIPAL: Record<Rol, string> = {
  ESTUDIANTE: 'academico',
  PROFESOR: 'leer-feed',
  PERSONAL: 'leer-feed',
  COMUNICADOR: 'redactar-comunicados',
  ADMIN: 'aprobar-comunicados',
  ADMIN_SISTEMA: 'identidades',
};

/**
 * Capacidad que identifica al rol, para el hint del selector de roles del
 * formulario. Es explícita (no "la primera sí") para que el texto sea el que
 * un administrador usaría al explicar el rol.
 */
export function capacidadPrincipalDeRol(rol: Rol): string {
  const id = CAPACIDAD_PRINCIPAL[rol];
  return (
    CAPACIDADES_MATRIZ.find((c) => c.id === id)?.etiqueta ?? 'Sin capacidades asignadas'
  );
}
