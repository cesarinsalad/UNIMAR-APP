/**
 * Catálogo de roles del sistema.
 *
 * Los roles lectores (ESTUDIANTE, PROFESOR, PERSONAL) comparten la base de
 * consumo; COMUNICADOR y ADMIN forman la escalera editorial (ADMIN es la
 * Dirección de Comunicación, no el administrador de sistema). ADMIN_SISTEMA
 * es ortogonal: administra usuarios/roles/permisos y NO hereda permisos
 * editoriales, por eso la relación se define como matriz de capacidades y no
 * como un único rango lineal.
 */
export const ROLES = [
  'ESTUDIANTE',
  'PROFESOR',
  'PERSONAL',
  'COMUNICADOR',
  'ADMIN',
  'ADMIN_SISTEMA',
] as const;
export type Role = (typeof ROLES)[number];

/** Roles que consumen contenido institucional (audiencia de comunicados/eventos). */
export const ROLES_LECTOR = ['ESTUDIANTE', 'PROFESOR', 'PERSONAL'] as const;

/** Roles con acceso a la consola editorial (comunicados y eventos oficiales). */
export const ROLES_EDITORIAL = ['COMUNICADOR', 'ADMIN'] as const;

/**
 * Capacidades efectivas por rol: un rol satisface los roles listados.
 * Se conserva la herencia histórica COMUNICADOR > ESTUDIANTE y
 * ADMIN > COMUNICADOR para no cambiar el comportamiento existente.
 * ADMIN_SISTEMA queda aislado a propósito (sin editorial).
 */
const CAPACIDADES: Record<Role, readonly Role[]> = {
  ESTUDIANTE: ['ESTUDIANTE'],
  PROFESOR: ['PROFESOR'],
  PERSONAL: ['PERSONAL'],
  COMUNICADOR: ['ESTUDIANTE', 'COMUNICADOR'],
  ADMIN: ['ESTUDIANTE', 'COMUNICADOR', 'ADMIN'],
  ADMIN_SISTEMA: ['ADMIN_SISTEMA'],
};

/** Jerarquía implícita editorial: ADMIN > COMUNICADOR > ESTUDIANTE. */
const HIERARCHY: Partial<Record<Role, number>> = {
  ESTUDIANTE: 0,
  PROFESOR: 0,
  PERSONAL: 0,
  COMUNICADOR: 1,
  ADMIN: 2,
};

/** Rango editorial (ADMIN_SISTEMA y roles desconocidos → -1, fail-closed). */
export function roleRank(role: string): number {
  return HIERARCHY[role as Role] ?? -1;
}

/** Verdadero si el rol del usuario satisface el rol requerido. */
export function hasRole(userRole: string, required: Role): boolean {
  return CAPACIDADES[userRole as Role]?.includes(required) ?? false;
}
