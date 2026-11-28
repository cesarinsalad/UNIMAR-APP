export type Rol =
  | 'ESTUDIANTE'
  | 'PROFESOR'
  | 'PERSONAL'
  | 'COMUNICADOR'
  | 'ADMIN'
  | 'ADMIN_SISTEMA';

export const ROLES: readonly Rol[] = [
  'ESTUDIANTE',
  'PROFESOR',
  'PERSONAL',
  'COMUNICADOR',
  'ADMIN',
  'ADMIN_SISTEMA',
] as const;

/** Roles que consumen contenido institucional (audiencia). */
export const ROLES_LECTOR: readonly Rol[] = ['ESTUDIANTE', 'PROFESOR', 'PERSONAL'] as const;

/** Roles con acceso a la consola editorial. */
export const ROLES_EDITORIAL: readonly Rol[] = ['COMUNICADOR', 'ADMIN'] as const;

/** Roles con acceso a la plataforma web (/gestion o /admin). */
export const ROLES_WEB: readonly Rol[] = ['COMUNICADOR', 'ADMIN', 'ADMIN_SISTEMA'] as const;

export function esRolWeb(rol: Rol | null | undefined): boolean {
  return rol ? ROLES_WEB.includes(rol) : false;
}

/** Roles que pertenecen obligatoriamente a un decanato específico. */
export const ROLES_CON_DECANATO: readonly Rol[] = [
  'ESTUDIANTE',
  'PROFESOR',
  'COMUNICADOR',
] as const;

export function requiereDecanato(rol: Rol): boolean {
  return ROLES_CON_DECANATO.includes(rol);
}

/**
 * Roles cuyas funciones aún no están implementadas: la app les muestra una
 * pantalla única "En desarrollo" en lugar de montar tabs ni llamar a APIs.
 */
export const ROLES_EN_DESARROLLO: readonly Rol[] = [
  'PROFESOR',
  'PERSONAL',
] as const;

export function estaEnDesarrollo(rol: Rol | null | undefined): boolean {
  return rol ? ROLES_EN_DESARROLLO.includes(rol) : false;
}

export interface PerfilUsuario {
  id: string;
  rol: Rol;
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

export interface PerfilAsignacionBody {
  rol: Rol;
  decanato_id: number | null;
  es_principal: boolean;
}

export interface UsuarioAdmin {
  id: string;
  cedula: string;
  nombre: string;
  email: string;
  rol: Rol;
  decanatoId: number | null;
  decanatoNombre: string | null;
  perfiles: PerfilUsuario[];
  createdAt: string;
}

export interface ResumenRol {
  rol: Rol;
  total: number;
}

export interface ResumenRolesAdmin {
  totalUsuarios: number;
  porRol: ResumenRol[];
}

export interface CrearUsuarioAdminBody {
  cedula: string;
  nombre: string;
  email: string;
  perfiles: PerfilAsignacionBody[];
}

export interface ActualizarUsuarioAdminBody {
  perfiles?: PerfilAsignacionBody[];
  nombre?: string;
  email?: string;
}

export interface Usuario {
  id: string;
  perfil_id?: string;
  cedula: string;
  nombre: string;
  rol: Rol;
  decanato_id: number | null;
  carrera_id?: number | null;
  pensum_id?: number | null;
  trimestre?: number | null;
  es_egresado?: boolean;
}

export interface SesionActiva {
  token: string;
  usuario: Usuario;
  perfiles: PerfilUsuario[];
}

export interface PreferenciasUsuario {
  recordatorioCuotas: boolean;
}

export interface PushDataPayload {
  tipo:
    | 'COMUNICADO_PUBLICADO'
    | 'COMUNICADO_RECHAZADO'
    | 'EVENTO_OFICIAL_CREADO'
    | 'EVENTO_RECORDATORIO'
    | 'NOTA_PUBLICADA'
    | 'CUOTA_RECORDATORIO'
    | 'ALERTA_URGENTE';
  referencia_id?: string | null;
  rol_destino?: Rol | null;
}

export type { JwtClaims } from '@/shared/lib/jwt';
