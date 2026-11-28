import { BadRequestError } from '../../../shared/errors';
import type { Role } from '../../../shared/security/rbac';

/** Roles que pertenecen obligatoriamente a un decanato específico. */
export const ROLES_CON_DECANATO: readonly Role[] = [
  'ESTUDIANTE',
  'PROFESOR',
  'COMUNICADOR',
] as const;

/** Roles de alcance institucional o global (sin decanato asignado). */
export const ROLES_SIN_DECANATO: readonly Role[] = [
  'PERSONAL',
  'ADMIN',
  'ADMIN_SISTEMA',
] as const;

/** Roles con acceso a la plataforma web (/gestion o /admin). */
export const ROLES_WEB: readonly Role[] = [
  'COMUNICADOR',
  'ADMIN',
  'ADMIN_SISTEMA',
] as const;

export function requiereDecanato(rol: Role): boolean {
  return ROLES_CON_DECANATO.includes(rol);
}

export function esRolWeb(rol: Role): boolean {
  return ROLES_WEB.includes(rol);
}

/**
 * Regla de dominio: la pertenencia a un decanato depende del rol.
 * - ESTUDIANTE, PROFESOR, COMUNICADOR -> decanato obligatorio.
 * - PERSONAL, ADMIN, ADMIN_SISTEMA -> decanato null.
 */
export function validarAsignacionRolDecanato(rol: Role, decanatoId: number | null): void {
  if (requiereDecanato(rol) && decanatoId === null) {
    throw new BadRequestError(`El rol ${rol} requiere un decanato asignado`);
  }
  if (!requiereDecanato(rol) && decanatoId !== null) {
    throw new BadRequestError(`El rol ${rol} no pertenece a un decanato específico`);
  }
}

export interface PerfilUsuario {
  id: string;
  rol: Role;
  decanatoId: number | null;
  decanatoNombre: string | null;
  carreraId: number | null;
  pensumId?: number | null;
  pensumCodigo?: string | null;
  pensumNombre?: string | null;
  trimestre: number | null;
  esEgresado: boolean;
  esPrincipal: boolean;
}

export interface PerfilAsignacionInput {
  rol: Role;
  decanatoId: number | null;
  esPrincipal: boolean;
}

/**
 * Reglas de combinación multi-perfil:
 * - Al menos 1 perfil.
 * - Máximo 1 perfil por tipo de rol.
 * - `ADMIN_SISTEMA` es exclusivo (no puede combinarse con ningún otro rol).
 * - Exactamente 1 perfil principal (`esPrincipal: true`).
 * - Cada perfil cumple la regla rol ↔ decanato.
 */
export function validarPerfilesAsignacion(perfiles: readonly PerfilAsignacionInput[]): void {
  if (perfiles.length === 0) {
    throw new BadRequestError('Debe asignarse al menos un rol');
  }

  const rolesVistos = new Set<Role>();
  let principales = 0;
  let tieneAdminSistema = false;

  for (const perfil of perfiles) {
    if (rolesVistos.has(perfil.rol)) {
      throw new BadRequestError('No se puede asignar el mismo rol más de una vez');
    }
    rolesVistos.add(perfil.rol);
    if (perfil.rol === 'ADMIN_SISTEMA') {
      tieneAdminSistema = true;
    }
    if (perfil.esPrincipal) {
      principales += 1;
    }
    validarAsignacionRolDecanato(perfil.rol, perfil.decanatoId);
  }

  if (tieneAdminSistema && perfiles.length > 1) {
    throw new BadRequestError(
      'El rol ADMIN_SISTEMA es exclusivo y no puede combinarse con otros roles',
    );
  }

  if (principales !== 1) {
    throw new BadRequestError('Debe indicarse exactamente un perfil principal');
  }
}

export interface UsuarioAdmin {
  id: string;
  cedula: string;
  nombre: string;
  email: string;
  rol: Role;
  decanatoId: number | null;
  decanatoNombre: string | null;
  perfiles: PerfilUsuario[];
  createdAt: string;
}

export interface ResumenRol {
  rol: Role;
  total: number;
}

export interface ResumenRolesAdmin {
  totalUsuarios: number;
  porRol: ResumenRol[];
}

export interface ListaUsuariosAdmin {
  items: UsuarioAdmin[];
  total: number;
}

export interface FiltroUsuariosAdmin {
  q?: string;
  rol?: Role;
  decanatoId?: number;
  limit: number;
  offset: number;
}

export interface CrearUsuarioAdminInput {
  cedula: string;
  nombre: string;
  email: string;
  perfiles: PerfilAsignacionInput[];
}

export interface ActualizarUsuarioAdminInput {
  perfiles?: PerfilAsignacionInput[];
  nombre?: string;
  email?: string;
}
