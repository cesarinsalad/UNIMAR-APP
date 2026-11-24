import { Linking } from 'react-native';

/**
 * Abre una URL en la app del sistema (navegador, correo, teléfono). Devuelve
 * `false` en vez de lanzar: las pantallas muestran un aviso discreto si el
 * enlace no se puede abrir.
 */
export async function abrirEnlace(url: string): Promise<boolean> {
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    return false;
  }
}
