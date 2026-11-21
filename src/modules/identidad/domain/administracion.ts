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

export function requiereDecanato(rol: Role): boolean {
  return ROLES_CON_DECANATO.includes(rol);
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

export interface UsuarioAdmin {
  id: string;
  cedula: string;
  nombre: string;
  email: string | null;
  rol: Role;
  decanatoId: number | null;
  decanatoNombre: string | null;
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
  email: string | null;
  rol: Role;
  decanatoId: number | null;
}

export interface ActualizarUsuarioAdminInput {
  rol?: Role;
  decanatoId?: number | null;
  nombre?: string;
  email?: string | null;
}
