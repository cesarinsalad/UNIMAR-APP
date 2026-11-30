/**
 * Directorio académico: correos y teléfonos oficiales publicados por la
 * universidad. Contenido informativo estático: la app solo abre las apps
 * del sistema (`mailto:`/`tel:`), no gestiona mensajes ni trámites.
 */

export type TipoContactoDirectorio = 'email' | 'telefono';

export interface ContactoDirectorio {
  /** Dependencia, decanato o servicio al que pertenece el contacto. */
  dependencia: string;
  tipo: TipoContactoDirectorio;
  /** Dato visible: correo o teléfono. */
  valor: string;
  /** URI que abre `Linking.openURL`: mailto: o tel:. */
  destino: string;
}
