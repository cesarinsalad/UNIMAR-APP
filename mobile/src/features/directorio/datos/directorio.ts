import type { ContactoDirectorio } from '../types';

/**
 * Directorio académico de la universidad (fuente: unimar.edu.ve/contact-us).
 * Para actualizar: editar este archivo y `REVISADO_EL`. Los correos se
 * normalizan a minúsculas y los teléfonos al formato del resto de la app
 * (`+58 412-XXXXXXX`); el destino `tel:` va sin espacios. No se inventan
 * datos ni se replica el relleno de la web.
 */
export const REVISADO_EL = '2026-11-29';
export const REVISADO_EL_TEXTO = '29 de noviembre de 2026';

export const URL_DIRECTORIO = 'https://www.unimar.edu.ve/contact-us';

/** Correos electrónicos, en el orden de la web. */
export const CORREOS_DIRECTORIO: readonly ContactoDirectorio[] = [
  {
    dependencia: 'Control de Estudios',
    tipo: 'email',
    valor: 'control.estudios@unimar.edu.ve',
    destino: 'mailto:control.estudios@unimar.edu.ve',
  },
  {
    dependencia: 'Servicio Comunitario',
    tipo: 'email',
    valor: 'servicio.comunitario@unimar.edu.ve',
    destino: 'mailto:servicio.comunitario@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Ciencias Jurídicas y Políticas',
    tipo: 'email',
    valor: 'decanato.derecho@unimar.edu.ve',
    destino: 'mailto:decanato.derecho@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Ciencias Económicas y Sociales',
    tipo: 'email',
    valor: 'decanato.ceys@unimar.edu.ve',
    destino: 'mailto:decanato.ceys@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Ingeniería y Afines',
    tipo: 'email',
    valor: 'decanato.ingenieria@unimar.edu.ve',
    destino: 'mailto:decanato.ingenieria@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Estudios Generales',
    tipo: 'email',
    valor: 'decanato.estudiosgenerales@unimar.edu.ve',
    destino: 'mailto:decanato.estudiosgenerales@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Humanidades, Artes y Educación',
    tipo: 'email',
    valor: 'decanato.humarte@unimar.edu.ve',
    destino: 'mailto:decanato.humarte@unimar.edu.ve',
  },
  {
    dependencia: 'Dirección General de Investigación',
    tipo: 'email',
    valor: 'direccion.investigacion@unimar.edu.ve',
    destino: 'mailto:direccion.investigacion@unimar.edu.ve',
  },
  {
    dependencia: 'Decanato de Postgrado',
    tipo: 'email',
    valor: 'postgrado@unimar.edu.ve',
    destino: 'mailto:postgrado@unimar.edu.ve',
  },
  {
    dependencia: 'Bienestar Estudiantil',
    tipo: 'email',
    valor: 'bienestar.estudiantil@unimar.edu.ve',
    destino: 'mailto:bienestar.estudiantil@unimar.edu.ve',
  },
  {
    dependencia: 'Vicerectorado Académico',
    tipo: 'email',
    valor: 'vicerrectorado.academico@unimar.edu.ve',
    destino: 'mailto:vicerrectorado.academico@unimar.edu.ve',
  },
  {
    dependencia: 'Vicerectorado de Extensión',
    tipo: 'email',
    valor: 'vicerrectorado.extension@unimar.edu.ve',
    destino: 'mailto:vicerrectorado.extension@unimar.edu.ve',
  },
  {
    dependencia: 'Secretaría General',
    tipo: 'email',
    valor: 'secretaria.general@unimar.edu.ve',
    destino: 'mailto:secretaria.general@unimar.edu.ve',
  },
  {
    dependencia: 'Rectorado',
    tipo: 'email',
    valor: 'rectorado@unimar.edu.ve',
    destino: 'mailto:rectorado@unimar.edu.ve',
  },
  {
    dependencia: 'Dirección General de Talento Humano',
    tipo: 'email',
    valor: 'rrhh@unimar.edu.ve',
    destino: 'mailto:rrhh@unimar.edu.ve',
  },
  {
    dependencia: 'Cobranza',
    tipo: 'email',
    valor: 'cobranza@unimar.edu.ve',
    destino: 'mailto:cobranza@unimar.edu.ve',
  },
];

/** Números telefónicos, en el orden de la web. */
export const TELEFONOS_DIRECTORIO: readonly ContactoDirectorio[] = [
  {
    dependencia: 'Atención al Público',
    tipo: 'telefono',
    valor: '+58 412-1022538',
    destino: 'tel:+584121022538',
  },
  {
    dependencia: 'Atención de Pagos Online',
    tipo: 'telefono',
    valor: '+58 412-5957440',
    destino: 'tel:+584125957440',
  },
  {
    dependencia: 'Control de Estudios',
    tipo: 'telefono',
    valor: '+58 412-5957430',
    destino: 'tel:+584125957430',
  },
  {
    dependencia: 'Unimar Radio Global',
    tipo: 'telefono',
    valor: '+58 412-1501520',
    destino: 'tel:+584121501520',
  },
  {
    dependencia: 'Vicerectorado de Extensión',
    tipo: 'telefono',
    valor: '+58 412-2265963',
    destino: 'tel:+584122265963',
  },
  {
    dependencia: 'Decanato de Estudios Generales',
    tipo: 'telefono',
    valor: '+58 412-2265842',
    destino: 'tel:+584122265842',
  },
  {
    dependencia: 'Decanato de Ciencias Económicas y Sociales',
    tipo: 'telefono',
    valor: '+58 412-2265858',
    destino: 'tel:+584122265858',
  },
  {
    dependencia: 'Decanato de Ciencias Jurídicas y Políticas',
    tipo: 'telefono',
    valor: '+58 412-2265859',
    destino: 'tel:+584122265859',
  },
  {
    dependencia: 'Decanato de Humanidades, Artes y Educación',
    tipo: 'telefono',
    valor: '+58 412-2265956',
    destino: 'tel:+584122265956',
  },
  {
    dependencia: 'Decanato de Ingeniería y Afines',
    tipo: 'telefono',
    valor: '+58 412-2265836',
    destino: 'tel:+584122265836',
  },
  {
    dependencia: 'Coordinación de Comunicación Social',
    tipo: 'telefono',
    valor: '+58 412-2265958',
    destino: 'tel:+584122265958',
  },
];
