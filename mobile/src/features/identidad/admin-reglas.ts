import { requiereDecanato, type PerfilUsuario, type Rol, type UsuarioAdmin } from './types';

export type GrupoRol = 'Sistema' | 'Editorial' | 'Lectores';

export interface InfoRolCatalogo {
  rol: Rol;
  grupo: GrupoRol;
  requiereDecanato: boolean;
  descripcion: string;
  capacidades: readonly string[];
}

export const CATALOGO_ROLES_INFO: readonly InfoRolCatalogo[] = [
  {
    rol: 'ADMIN_SISTEMA',
    grupo: 'Sistema',
    requiereDecanato: false,
    descripcion:
      'Administración técnica de identidades y permisos desde la consola /admin. Es exclusivo (no combinable con otros roles) y no publica ni aprueba comunicados.',
    capacidades: [
      'Listar, buscar y filtrar usuarios por rol y decanato',
      'Pre-aprovisionar cuentas antes de su primer inicio de sesión',
      'Asignar roles mixtos y adscripción decanal (salvo autodegradación)',
    ],
  },
  {
    rol: 'ADMIN',
    grupo: 'Editorial',
    requiereDecanato: false,
    descripcion:
      'Dirección de Comunicación. Supervisa la plataforma editorial con alcance global sin funciones de administración de usuarios.',
    capacidades: [
      'Aprobar, rechazar o publicar comunicados normales de toda la universidad',
      'Crear eventos oficiales globales, institucionales y feriados',
      'Ver métricas globales de lectura',
    ],
  },
  {
    rol: 'COMUNICADOR',
    grupo: 'Editorial',
    requiereDecanato: true,
    descripcion:
      'Enlace editorial adscrito a un decanato. Redacta comunicados para revisión y gestiona avisos directos para su facultad.',
    capacidades: [
      'Crear comunicados y enviarlos a revisión de Dirección de Comunicación',
      'Publicar avisos de decanato visibles solo para estudiantes de su decanato',
      'Crear eventos oficiales dirigidos a su decanato',
    ],
  },
  {
    rol: 'ESTUDIANTE',
    grupo: 'Lectores',
    requiereDecanato: true,
    descripcion:
      'Usuario principal de la aplicación móvil, vinculado a un decanato académico.',
    capacidades: [
      'Consultar feed de comunicados, avisos de su decanato y notificaciones push',
      'Acceder a calendario universitario y crear eventos personales',
      'Consultar materias, notas, carnet y recordatorios académicos',
    ],
  },
  {
    rol: 'PROFESOR',
    grupo: 'Lectores',
    requiereDecanato: true,
    descripcion: 'Personal docente vinculado a un decanato académico.',
    capacidades: [
      'Lectura institucional y de su decanato (backend/RLS)',
      'Gestión de eventos personales privados',
    ],
  },
  {
    rol: 'PERSONAL',
    grupo: 'Lectores',
    requiereDecanato: false,
    descripcion: 'Personal administrativo y obrero sin decanato específico.',
    capacidades: [
      'Lectura global institucional (sin decanato asignado)',
      'Gestión de eventos personales privados',
    ],
  },
] as const;

export interface PerfilFormulario {
  rol: Rol;
  decanatoId: number | null;
  esPrincipal: boolean;
}

export interface ErroresUsuarioAdmin {
  cedula?: string;
  nombre?: string;
  email?: string;
  perfiles?: string;
  decanatosPorRol?: Partial<Record<Rol, string>>;
}

const REGEX_CEDULA = /^[VE]-[0-9]{7,9}$/;
const REGEX_EMAIL =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_+'.-]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;
const DOMINIO_EMAIL = 'unimar.edu.ve';

/** Espejo de `src/shared/validation/identidad.ts` del BFF. */
export function normalizarCedulaUsuario(valor: string): string {
  const limpio = valor.trim().toUpperCase().replace(/[\s.]/g, '');
  const conPrefijo = /^([VE])-?([0-9]{7,9})$/.exec(limpio);
  if (conPrefijo) return `${conPrefijo[1]}-${conPrefijo[2]}`;
  if (/^[0-9]{7,9}$/.test(limpio)) return `V-${limpio}`;
  return valor.trim();
}

export function puedeCambiarRolDe(
  actorId: string | undefined,
  objetivo: Pick<UsuarioAdmin, 'id'>,
): boolean {
  return Boolean(actorId) && actorId !== objetivo.id;
}

export interface EstadoFormularioUsuario {
  cedula: string;
  nombre: string;
  email: string;
  perfiles: readonly PerfilFormulario[];
}

function normalizarPerfilesFormulario(
  perfiles: readonly PerfilFormulario[],
): PerfilFormulario[] {
  return [...perfiles]
    .map((p) => ({
      rol: p.rol,
      decanatoId: requiereDecanato(p.rol) ? p.decanatoId : null,
      esPrincipal: p.esPrincipal,
    }))
    .sort((a, b) => a.rol.localeCompare(b.rol));
}

/**
 * ¿El formulario tiene cambios sin guardar? Compara texto ya recortado y
 * perfiles normalizados (orden y decanato irrelevante en roles globales),
 * así escribir y borrar un espacio no marca sucio.
 */
export function formularioSucio(
  inicial: EstadoFormularioUsuario,
  actual: EstadoFormularioUsuario,
): boolean {
  if (inicial.cedula.trim() !== actual.cedula.trim()) return true;
  if (inicial.nombre.trim() !== actual.nombre.trim()) return true;
  if (inicial.email.trim() !== actual.email.trim()) return true;

  const a = normalizarPerfilesFormulario(inicial.perfiles);
  const b = normalizarPerfilesFormulario(actual.perfiles);
  if (a.length !== b.length) return true;

  return a.some((perfil, indice) => {
    const otro = b[indice];
    if (!otro) return true;
    return (
      perfil.rol !== otro.rol ||
      perfil.decanatoId !== otro.decanatoId ||
      perfil.esPrincipal !== otro.esPrincipal
    );
  });
}

/** ¿La cuenta tiene hoy el rol exclusivo de administración del sistema? */
export function usuarioTieneAdminSistema(
  usuario: Pick<UsuarioAdmin, 'rol' | 'decanatoId' | 'perfiles'>,
): boolean {
  if (usuario.perfiles.length > 0) {
    return usuario.perfiles.some((p) => p.rol === 'ADMIN_SISTEMA');
  }
  return usuario.rol === 'ADMIN_SISTEMA';
}

/**
 * Motivo por el que no se puede quitar ADMIN_SISTEMA a esta cuenta, o null
 * si la operación es válida. El backend responde 409; esto lo anticipa con
 * el resumen de roles para no descubrirlo después de guardar.
 */
export function bloqueoQuitarAdminSistema(
  usuario: Pick<UsuarioAdmin, 'rol' | 'decanatoId' | 'perfiles'> | null,
  totalAdminSistema: number | undefined,
): string | null {
  if (!usuario || !usuarioTieneAdminSistema(usuario)) return null;
  if (totalAdminSistema === undefined || totalAdminSistema > 1) return null;
  return 'Es el único Administrador del sistema. Asigna el rol a otra persona antes de quitarlo.';
}

export function perfilesDesdeUsuarioAdmin(
  usuario: Pick<UsuarioAdmin, 'rol' | 'decanatoId' | 'perfiles'>,
): PerfilFormulario[] {
  if (usuario.perfiles.length > 0) {
    return usuario.perfiles.map((p: PerfilUsuario) => ({
      rol: p.rol,
      decanatoId: p.decanatoId,
      esPrincipal: p.esPrincipal,
    }));
  }
  return [{ rol: usuario.rol, decanatoId: usuario.decanatoId, esPrincipal: true }];
}

function validarNombreCorreoYPerfiles(
  nombre: string,
  email: string,
  perfiles: readonly PerfilFormulario[],
): Omit<ErroresUsuarioAdmin, 'cedula'> {
  const errores: Omit<ErroresUsuarioAdmin, 'cedula'> = {};

  const nombreLimpio = nombre.trim();
  if (nombreLimpio.length < 2) {
    errores.nombre = 'Ingresa un nombre completo (mínimo 2 caracteres).';
  } else if (nombreLimpio.length > 120) {
    errores.nombre = 'El nombre no puede superar 120 caracteres.';
  }

  const emailLimpio = email.trim().toLowerCase();
  if (emailLimpio.length === 0) {
    errores.email = 'Ingresa el correo institucional.';
  } else if (emailLimpio.length > 120) {
    errores.email = 'El correo no puede superar 120 caracteres.';
  } else if (!REGEX_EMAIL.test(emailLimpio)) {
    errores.email = 'Ingresa un correo institucional válido.';
  } else if (!emailLimpio.endsWith(`@${DOMINIO_EMAIL}`)) {
    errores.email = `El correo debe terminar en @${DOMINIO_EMAIL}.`;
  }

  if (perfiles.length === 0) {
    errores.perfiles = 'Selecciona al menos un rol para el usuario.';
    return errores;
  }

  const rolesVistos = new Set<Rol>();
  let principales = 0;
  let tieneAdminSistema = false;
  const decanatosPorRol: Partial<Record<Rol, string>> = {};

  for (const perfil of perfiles) {
    if (rolesVistos.has(perfil.rol)) {
      errores.perfiles = 'No se puede asignar el mismo rol más de una vez.';
    }
    rolesVistos.add(perfil.rol);
    if (perfil.rol === 'ADMIN_SISTEMA') {
      tieneAdminSistema = true;
    }
    if (perfil.esPrincipal) {
      principales += 1;
    }
    if (requiereDecanato(perfil.rol) && perfil.decanatoId === null) {
      decanatosPorRol[perfil.rol] = 'Selecciona un decanato para este rol.';
    } else if (!requiereDecanato(perfil.rol) && perfil.decanatoId !== null) {
      decanatosPorRol[perfil.rol] = 'Este rol no pertenece a un decanato específico.';
    }
  }

  if (tieneAdminSistema && perfiles.length > 1) {
    errores.perfiles = 'El rol Administrador del sistema es exclusivo y no puede combinarse.';
  } else if (principales !== 1) {
    errores.perfiles = 'Elige exactamente un perfil principal.';
  }

  if (Object.keys(decanatosPorRol).length > 0) {
    errores.decanatosPorRol = decanatosPorRol;
  }

  return errores;
}

export function validarCrearUsuario(input: {
  cedula: string;
  nombre: string;
  email: string;
  perfiles: readonly PerfilFormulario[];
}): ErroresUsuarioAdmin {
  const errores = validarNombreCorreoYPerfiles(input.nombre, input.email, input.perfiles);
  const cedulaLimpia = normalizarCedulaUsuario(input.cedula);

  if (!REGEX_CEDULA.test(cedulaLimpia)) {
    return {
      cedula: 'Usa el formato V-12345678 o E-12345678 (7 a 9 dígitos).',
      ...errores,
    };
  }

  return errores;
}

export function validarEditarUsuario(input: {
  nombre: string;
  email: string;
  perfiles: readonly PerfilFormulario[];
}): ErroresUsuarioAdmin {
  return validarNombreCorreoYPerfiles(input.nombre, input.email, input.perfiles);
}

export function tieneErroresUsuarioAdmin(errores: ErroresUsuarioAdmin): boolean {
  const hayErrorDecanato = Object.values(errores.decanatosPorRol ?? {}).some(Boolean);
  return Boolean(
    errores.cedula ||
      errores.nombre ||
      errores.email ||
      errores.perfiles ||
      hayErrorDecanato,
  );
}
