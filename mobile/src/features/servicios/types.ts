/**
 * Servicios académicos: contenido informativo de la web oficial de UNIMAR.
 * La app NO gestiona estos trámites; cada ficha enlaza a la universidad.
 * El catálogo es estático y versionado (ver `datos/catalogo.ts`).
 */

export type CategoriaServicio = 'tramites' | 'pagos' | 'apoyo' | 'recursos';

export type IconoServicio =
  | 'cambio-carrera'
  | 'reingreso'
  | 'equivalencias'
  | 'retiro-trimestre'
  | 'retiro-materia'
  | 'extra-creditos'
  | 'pago-online'
  | 'metodos-pago'
  | 'planillas'
  | 'becas'
  | 'comunitario'
  | 'correo'
  | 'calendario'
  | 'aula';

export type TipoContacto = 'email' | 'telefono' | 'whatsapp';

export interface ContactoServicio {
  etiqueta: string;
  tipo: TipoContacto;
  /** Texto visible (correo o número). */
  valor: string;
  /** URI que abre `Linking.openURL`: mailto:, tel: o https://wa.me/… */
  destino: string;
}

export interface EnlaceExterno {
  etiqueta: string;
  url: string;
  descripcion?: string;
}

export type BloqueFicha =
  | { tipo: 'parrafo'; texto: string }
  | { tipo: 'subtitulo'; texto: string }
  | { tipo: 'lista'; items: string[] }
  | { tipo: 'aviso'; texto: string }
  | { tipo: 'enlaces'; titulo?: string; items: EnlaceExterno[] }
  | { tipo: 'contactos'; items: ContactoServicio[] };

export type ModalidadTramite = 'presencial' | 'online';

export interface VarianteModalidad {
  modalidad: ModalidadTramite;
  pasos: string[];
  nota?: string;
}

interface ServicioBase {
  /** Slug de la ruta `/servicios/[slug]`. */
  id: string;
  titulo: string;
  descripcion: string;
  categoria: CategoriaServicio;
  icono: IconoServicio;
  /**
   * Acción rápida del directorio. No se repite dentro de las secciones:
   * se pinta arriba como botón de acceso directo.
   */
  destacado?: boolean;
}

export interface ServicioEnlace extends ServicioBase {
  tipo: 'enlace';
  url: string;
}

export interface ServicioFicha extends ServicioBase {
  tipo: 'ficha';
  bloques: BloqueFicha[];
  urlOficial?: string;
}

export interface ServicioTramite extends ServicioBase {
  tipo: 'tramite';
  /** A quién aplica, tal como lo publica la universidad. */
  dirigidoA?: string;
  /** Pasos comunes cuando la web no separa por modalidad. */
  pasos?: string[];
  /** Pasos por modalidad cuando la web los separa. */
  variantes?: VarianteModalidad[];
  nota?: string;
  contactos?: ContactoServicio[];
  urlOficial: string;
}

export type ServicioAcademico = ServicioEnlace | ServicioFicha | ServicioTramite;
