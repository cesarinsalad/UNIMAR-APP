import type { Icon } from 'phosphor-react-native';
import {
  BooksIcon,
  BuildingsIcon,
  CertificateIcon,
  ChartLineUpIcon,
  FlaskIcon,
  GearSixIcon,
  HandshakeIcon,
  PaletteIcon,
  ScalesIcon,
} from 'phosphor-react-native';

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es');
}

/**
 * Icono representativo de un decanato según su nombre. Los nombres son datos
 * de la universidad (placeholder en seed, ajustables), así que el mapeo es
 * por palabras clave con fallback al edificio genérico: un decanato nuevo
 * nunca se queda sin icono. Compartido por el selector de audiencia y el
 * directorio de decanatos.
 */
export function iconoDeDecanato(nombre: string): Icon {
  const clave = normalizar(nombre);
  if (clave.includes('estudios generales')) return BooksIcon;
  if (
    clave.includes('humanidades') ||
    clave.includes('artes') ||
    clave.includes('educacion')
  ) {
    return PaletteIcon;
  }
  if (clave.includes('economicas') || clave.includes('sociales')) {
    return ChartLineUpIcon;
  }
  if (
    clave.includes('juridicas') ||
    clave.includes('politicas') ||
    clave.includes('derecho')
  ) {
    return ScalesIcon;
  }
  if (clave.includes('ingenieria')) return GearSixIcon;
  if (clave.includes('investigacion')) return FlaskIcon;
  if (clave.includes('postgrado')) return CertificateIcon;
  if (clave.includes('extension')) return HandshakeIcon;
  return BuildingsIcon;
}
