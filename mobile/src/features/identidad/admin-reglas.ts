import { requiereDecanato, type Rol, type UsuarioAdmin } from './types';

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
      'Administración técnica de identidades y permisos desde la consola /admin. Es ortogonal al flujo editorial y no publica ni aprueba comunicados.',
    capacidades: [
      'Listar, buscar y filtrar usuarios por rol y decanato',
      'Pre-aprovisionar cuentas antes de su primer inicio de sesión',
      'Asignar roles y adscripción decanal (salvo autodegradación)',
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
      'Supervisar avisos de decanato y métricas globales de lectura',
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
    descripcion:
      'Personal docente vinculado a un decanato. Actualmente muestra pantalla provisional mientras se habilita el módulo docente.',
    capacidades: [
      'Alcance de lectura institucional y de su decanato (en backend/RLS)',
      'Gestión de eventos personales privados',
      'Espacio docente en la app móvil en desarrollo',
    ],
  },
  {
    rol: 'PERSONAL',
    grupo: 'Lectores',
    requiereDecanato: false,
    descripcion:
      'Personal administrativo y obrero sin decanato específico. Actualmente muestra pantalla provisional.',
    capacidades: [
      'Alcance de lectura global institucional (sin decanato asignado)',
      'Gestión de eventos personales privados',
      'Espacio de personal en la app móvil en desarrollo',
    ],
  },
] as const;

export interface ErroresUsuarioAdmin {
  cedula?: string;
  nombre?: string;
  email?: string;
  decanatoId?: string;
}

const REGEX_CEDULA = /^[A-Za-z0-9-]+$/;
const REGEX_EMAIL =
  /^(?!\.)(?!.*\.\.)([A-Za-z0-9_+'.-]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;

export function puedeCambiarRolDe(
  actorId: string | undefined,
  objetivo: Pick<UsuarioAdmin, 'id'>,
): boolean {
  return Boolean(actorId) && actorId !== objetivo.id;
}

function validarNombreYCorreo(
  nombre: string,
  email: string,
  rol: Rol,
  decanatoId: number | null,
): Omit<ErroresUsuarioAdmin, 'cedula'> {
  const errores: Omit<ErroresUsuarioAdmin, 'cedula'> = {};

  const nombreLimpio = nombre.trim();
  if (nombreLimpio.length < 2) {
    errores.nombre = 'Ingresa un nombre completo (mínimo 2 caracteres).';
  } else if (nombreLimpio.length > 120) {
    errores.nombre = 'El nombre no puede superar 120 caracteres.';
  }

  const emailLimpio = email.trim();
  if (emailLimpio.length > 0) {
    if (emailLimpio.length > 120) {
      errores.email = 'El correo no puede superar 120 caracteres.';
    } else if (!REGEX_EMAIL.test(emailLimpio)) {
      errores.email = 'Ingresa un correo institucional válido.';
    }
  }

  if (requiereDecanato(rol) && decanatoId === null) {
    errores.decanatoId = 'Selecciona un decanato para este rol.';
  } else if (!requiereDecanato(rol) && decanatoId !== null) {
    errores.decanatoId = 'Este rol no pertenece a un decanato específico.';
  }

  return errores;
}

export function validarCrearUsuario(input: {
  cedula: string;
  nombre: string;
  email: string;
  rol: Rol;
  decanatoId: number | null;
}): ErroresUsuarioAdmin {
  const errores = validarNombreYCorreo(input.nombre, input.email, input.rol, input.decanatoId);
  const cedulaLimpia = input.cedula.trim();

  if (cedulaLimpia.length < 4) {
    return { cedula: 'La cédula debe tener al menos 4 caracteres.', ...errores };
  }
  if (cedulaLimpia.length > 20) {
    return { cedula: 'La cédula no puede superar 20 caracteres.', ...errores };
  }
  if (!REGEX_CEDULA.test(cedulaLimpia)) {
    return { cedula: 'Usa solo letras, números y guiones.', ...errores };
  }

  return errores;
}

export function validarEditarUsuario(input: {
  nombre: string;
  email: string;
  rol: Rol;
  decanatoId: number | null;
}): ErroresUsuarioAdmin {
  return validarNombreYCorreo(input.nombre, input.email, input.rol, input.decanatoId);
}

export function tieneErroresUsuarioAdmin(errores: ErroresUsuarioAdmin): boolean {
  return Boolean(errores.cedula || errores.nombre || errores.email || errores.decanatoId);
}
