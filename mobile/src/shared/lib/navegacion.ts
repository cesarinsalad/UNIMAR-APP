import { router, type Href } from 'expo-router';

/**
 * Back blindado de la casa: si la pantalla actual es la raíz del stack
 * (recarga en web, deep-link en frío de un push, bookmark) no hay a dónde
 * volver y `router.back()` despacharía un GO_BACK sin manejar ("The action
 * 'GO_BACK' was not handled by any navigator"). En ese caso se sustituye la
 * entrada por el origen natural de la pantalla.
 */
export function volverA(origen: Href): void {
  if (router.canGoBack()) {
    router.back();
  } else {
    router.replace(origen);
  }
}
