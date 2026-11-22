import type { Rol } from '@/features/identidad/types';

export interface DestinoPendiente {
  ruta: string;
  rolDestino: Rol | null;
}

/**
 * Cola de una sola ruta para deep-links de notificaciones tocadas con la app
 * cerrada (o antes de iniciar sesión), más un suscriptor en vivo cuando la
 * sesión ya está montada en `(app)/_layout` para poder confirmar cambios de
 * perfil antes de navegar.
 */
let pendiente: DestinoPendiente | null = null;
let listenerTap: ((destino: DestinoPendiente) => void) | null = null;

export function guardarRutaPendiente(ruta: string, rolDestino: Rol | null = null): void {
  pendiente = { ruta, rolDestino };
}

export function tomarRutaPendiente(): string | null {
  const actual = pendiente;
  pendiente = null;
  return actual?.ruta ?? null;
}

export function tomarDestinoPendiente(): DestinoPendiente | null {
  const actual = pendiente;
  pendiente = null;
  return actual;
}

export function limpiarRutaPendiente(): void {
  pendiente = null;
}

export function suscribirTapNotificacion(
  fn: (destino: DestinoPendiente) => void,
): () => void {
  listenerTap = fn;
  return () => {
    if (listenerTap === fn) {
      listenerTap = null;
    }
  };
}

export function emitirTapNotificacion(destino: DestinoPendiente): boolean {
  if (listenerTap) {
    listenerTap(destino);
    return true;
  }
  guardarRutaPendiente(destino.ruta, destino.rolDestino);
  return false;
}
