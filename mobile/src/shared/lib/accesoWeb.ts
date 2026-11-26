import { esRolWeb, type PerfilUsuario, type Rol } from '@/features/identidad/types';

/** Resultado de evaluar un acceso desde el navegador (web gate). */
export type ResultadoAccesoWeb = 'pasar' | 'irGestion' | 'irAdmin' | 'bloquear';

/** Selecciona el perfil web más adecuado (principal si es web, o el primero web). */
export function primerPerfilWeb(perfiles: readonly PerfilUsuario[]): PerfilUsuario | null {
  const principalWeb = perfiles.find((p) => p.esPrincipal && esRolWeb(p.rol));
  if (principalWeb) return principalWeb;
  return perfiles.find((p) => esRolWeb(p.rol)) ?? null;
}

/**
 * La web es la plataforma de staff: consola de Gestión + flujo editorial
 * (COMUNICADOR/ADMIN) y consola de Administración del sistema (`/admin`
 * para ADMIN_SISTEMA). El resto del contenido (feed, clases, agenda, perfil)
 * es experiencia de app móvil. Reglas (en orden):
 * - `/login` siempre pasa (acceso para autenticar al staff).
 * - Sin rol (sin sesión): pasa — el `(app)/_layout` ya redirige a login
 *   con su guard de token; la compuerta no duplica esa decisión.
 * - ADMIN_SISTEMA: solo `/admin` pasa; cualquier otra ruta (incluida `/` y
 *   `/gestion`) → redirigir a `/admin`.
 * - Roles fuera de la consola web (ESTUDIANTE, PROFESOR, PERSONAL):
 *   bloquear → pantalla "UNIMAR Campus es para tu teléfono".
 * - Staff editorial (COMUNICADOR/ADMIN = Dirección de Comunicación): la
 *   consola, su flujo editorial y la bandeja de notificaciones pasan;
 *   cualquier otra ruta (incluida `/` y `/admin`) → volver a `/gestion`.
 */
/** Las rutas que el staff editorial puede abrir en navegador: la consola de
 * Gestión (y sus deep-links ?seccion/?estado), el flujo editorial
 * (editores `nuevo` y detalles por uuid) y la bandeja de notificaciones.
 * El resto (feed, agenda, tabs, `mis`, académico, `/admin`) rebota a `/gestion`. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function rutaPermitidaStaffWeb(pathname: string): boolean {
  if (pathname.startsWith('/gestion')) return true;
  if (pathname.startsWith('/notificaciones')) return true;
  if (pathname.startsWith('/comunicados/nuevo') || pathname.startsWith('/eventos/nuevo')) {
    return true;
  }
  const detalle = /^(\/comunicados|\/eventos)\/([^/]+)$/.exec(pathname);
  return Boolean(detalle && UUID.test(detalle[2] ?? ''));
}

/** Rutas habilitadas en web para ADMIN_SISTEMA. */
export function rutaPermitidaAdminSistemaWeb(pathname: string): boolean {
  return (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname.startsWith('/admin?')
  );
}

/** Roles con acceso a la consola editorial en navegador. */
const ROLES_STAFF_WEB: readonly Rol[] = ['COMUNICADOR', 'ADMIN'];

export function evaluarAccesoWeb(pathname: string, rol: Rol | null): ResultadoAccesoWeb {
  // Login: la única puerta de entrada (staff se autentica aquí).
  if (pathname === '/login' || pathname.startsWith('/login')) return 'pasar';
  if (!rol) return 'pasar'; // sin sesión: el guard de token decide (→ /login)
  if (rol === 'ADMIN_SISTEMA') {
    return rutaPermitidaAdminSistemaWeb(pathname) ? 'pasar' : 'irAdmin';
  }
  if (!ROLES_STAFF_WEB.includes(rol)) return 'bloquear';
  return rutaPermitidaStaffWeb(pathname) ? 'pasar' : 'irGestion';
}

/** Ruta inicial tras autenticarse según plataforma y rol. */
export function rutaInicioAutenticado(
  rol: Rol | null,
  esWeb: boolean,
): '/' | '/gestion' | '/admin' {
  if (rol === 'ADMIN_SISTEMA') return '/admin';
  if (esWeb && evaluarAccesoWeb('/', rol) === 'irGestion') {
    return '/gestion';
  }
  return '/';
}
