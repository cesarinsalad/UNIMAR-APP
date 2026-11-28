import type { DbTx } from '../../../shared/kernel/db';
import type {
  ICedulaResolver,
  IUsuarioIdResolver,
} from '../../../shared/kernel/cedulaResolver';
import type { Carrera } from './carrera';
import type { Decanato } from './decanato';
import type { Pensum } from './pensum';
import type {
  CrearUsuarioAdminInput,
  FiltroUsuariosAdmin,
  ListaUsuariosAdmin,
  PerfilAsignacionInput,
  PerfilUsuario,
  ResumenRol,
  UsuarioAdmin,
} from './administracion';
import type { Role } from '../../../shared/security/rbac';

export type {
  ActualizarUsuarioAdminInput,
  CrearUsuarioAdminInput,
  FiltroUsuariosAdmin,
  ListaUsuariosAdmin,
  PerfilAsignacionInput,
  PerfilUsuario,
  ResumenRol,
  ResumenRolesAdmin,
  UsuarioAdmin,
} from './administracion';

export interface CredencialesUniversitarias {
  email: string;
  password: string;
}

/** Perfil devuelto por la universidad tras validar credenciales. */
export interface PerfilUniversitario {
  /** Cédula del usuario. Llave de mapeo con usuarios.cedula. */
  cedula: string;
  nombre: string;
  /** FK a la tabla decanatos. null cuando el usuario no pertenece a un decanato (ej. ADMIN). */
  decanatoId: number | null;
  /** FK a la tabla carreras (opcional en APIs antiguas o roles no estudiantiles). */
  carreraId?: number | null;
  /** Código oficial del pensum (p. ej. "17-6"); se resuelve contra `pensums`. */
  pensumCodigo?: string | null;
  /** Trimestre cursado (1..12); null si egresado o rol no estudiantil. */
  trimestre?: number | null;
  /** True si el estudiante ya egresó de la carrera. */
  esEgresado?: boolean;
  /** Correo institucional ya normalizado (obligatorio en el dominio). */
  email: string;
}

/**
 * Puerto de dominio: contrato de autenticación contra la API de la universidad.
 * Implementaciones: MockUniversityAuthService (ahora) y ApiUniversityAuthService
 * (cuando UNIMAR entregue los endpoints) — swap por inyección de dependencias (DIP).
 */
export interface IUniversityAuthService {
  validateCredentials(credenciales: CredencialesUniversitarias): Promise<PerfilUniversitario>;
}

export interface Usuario {
  id: string;
  cedula: string;
  nombre: string;
  rolNombre: string;
  decanatoId: number | null;
  carreraId: number | null;
  pensumId?: number | null;
  trimestre: number | null;
  esEgresado: boolean;
  preferencias: Record<string, unknown>;
  perfiles: PerfilUsuario[];
}

export interface PreferenciasUsuario {
  recordatorioCuotas: boolean;
}

export interface IPreferenciasRepository {
  obtenerPreferencias(tx: DbTx, usuarioId: string): Promise<PreferenciasUsuario>;
  actualizarRecordatorioCuotas(
    tx: DbTx,
    usuarioId: string,
    activo: boolean,
  ): Promise<PreferenciasUsuario>;
}

/**
 * Extiende dos puertos del shared kernel:
 *  - `ICedulaResolver`: UUID interno → cédula institucional.
 *  - `IUsuarioIdResolver`: cédula → UUID interno.
 *
 * Cualquier consumidor que necesite alguno de los dos mapeos puede
 * recibir un `IUsuarioRepository` directamente. El módulo Académico
 * (Paso 5) lo aprovecha para evitar hacer `tx.query` directamente,
 * manteniendo la encapsulación de la base de datos y la metodología DSBC.
 */
export interface IUsuarioRepository extends ICedulaResolver, IUsuarioIdResolver {
  /**
   * Crea el usuario si no existe (rol por defecto ESTUDIANTE) o actualiza sus
   * datos académicos en su perfil ESTUDIANTE. NUNCA sobrescribe roles no
   * estudiantiles ni sus adscripciones decanales.
   */
  upsertDesdePerfil(tx: DbTx, perfil: PerfilUniversitario): Promise<Usuario>;
  listarPerfilesUsuario(tx: DbTx, usuarioId: string): Promise<PerfilUsuario[]>;
  obtenerUsuarioConPerfiles(tx: DbTx, usuarioId: string): Promise<Usuario | null>;
}

/**
 * Puerto del catálogo de decanatos (solo lectura). Alimenta los selectores
 * de audiencia del cliente móvil: COMUNICADOR usa su decanato fijo, ADMIN
 * elige GLOBAL ([]) o cualquier lista.
 */
export interface IDecanatoRepository {
  listar(tx: DbTx): Promise<Decanato[]>;
}

/**
 * Puerto del catálogo de carreras (solo lectura). Alimenta el Nivel 2
 * de segmentación en Comunicados y Avisos de Decanato.
 */
export interface ICarreraRepository {
  listar(tx: DbTx, decanatoId?: number): Promise<Carrera[]>;
}

/**
 * Puerto del catálogo de pensums (solo lectura). Alimenta el atributo
 * académico del estudiante y el filtro opcional de segmentación.
 */
export interface IPensumRepository {
  listar(tx: DbTx, carreraId?: number): Promise<Pensum[]>;
}

/**
 * Puerto de administración de usuarios y roles (consola de ADMIN_SISTEMA).
 */
export interface IAdminUsuariosRepository {
  listarUsuarios(tx: DbTx, filtro: FiltroUsuariosAdmin): Promise<ListaUsuariosAdmin>;
  contarPorRol(tx: DbTx): Promise<ResumenRol[]>;
  contarTotalUsuarios(tx: DbTx): Promise<number>;
  obtenerUsuarioPorId(tx: DbTx, id: string): Promise<UsuarioAdmin | null>;
  crearUsuario(tx: DbTx, input: CrearUsuarioAdminInput): Promise<UsuarioAdmin>;
  actualizarUsuario(
    tx: DbTx,
    id: string,
    cambios: {
      perfiles: PerfilAsignacionInput[];
      nombre: string;
      email: string;
    },
  ): Promise<UsuarioAdmin>;
  contarUsuariosPorRol(tx: DbTx, rol: Role): Promise<number>;
  existeDecanato(tx: DbTx, decanatoId: number): Promise<boolean>;
}
