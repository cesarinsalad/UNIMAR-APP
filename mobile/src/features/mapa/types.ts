/**
 * Modelo del mapa del campus (fase 2: isométrico pre-renderizado).
 *
 * Las coordenadas viven en el ESPACIO DE PLANTA (unidades del plano
 * institucional calcado, 1024×737): es la fuente única de la que sale
 * tanto la imagen isométrica como la detección de toques y resaltados.
 */

/** Punto en espacio de planta o isométrico: [x, y]. */
export type Punto = readonly [number, number];

/** 0 = planta baja; el edificio más alto del campus tiene 3 niveles. */
export type Piso = 0 | 1 | 2;

/** 0 = zona abierta plana (canchas, estacionamiento); omitido = 1 piso. */
export type CantidadPisos = 0 | 1 | 2 | 3;

export type TipoLugar =
  | 'AULA'
  | 'LABORATORIO'
  | 'SALA'
  | 'ADMINISTRATIVO'
  | 'SERVICIOS'
  | 'COMIDA'
  | 'BANOS'
  | 'DEPORTES'
  | 'ESTACIONAMIENTO';

export interface Lugar {
  /** Estable: lo usan las rutas (`/mapa?lugar=<id>`) y las keys. */
  id: string;
  /** Rótulo tal como aparece en el plano oficial. */
  nombre: string;
  /** Rótulo corto para el plano cuando el nombre no cabe. */
  rotulo?: string;
  tipo: TipoLugar;
  /**
   * Códigos de aula/laboratorio que caen en este lugar, en cualquier
   * grafía (`A-21`, `L04`, `Lab. 4`): se normalizan al indexar. Los
   * rangos del plano ("A-30 a 39") se expanden con `rangoCodigos`.
   */
  codigos?: readonly string[];
  /** Piso del lugar completo, si se conoce. */
  piso?: Piso;
  /**
   * Piso por código cuando un mismo bloque reparte aulas en varios
   * niveles (p. ej. A-30…A-39). Clave = código normalizado.
   */
  pisoPorCodigo?: Readonly<Record<string, Piso>>;
  /** Altura en pisos del edificio/bloque (0 = superficie plana; default 1). */
  pisos?: CantidadPisos;
  /** Aclaratoria cuando hay varios niveles sin mapeo exacto aula→piso. */
  notaPisos?: string;
  /** Lugar principal visible desde la vista general del campus (zoom 1×). */
  referente?: boolean;
  /** Polígono en espacio de planta (sentido horario, sin cerrar). */
  poligono: readonly Punto[];
}

/** Resultado de traducir un código de aula (wire del BFF) a un lugar. */
export interface UbicacionResuelta {
  lugar: Lugar;
  /** Código normalizado que hizo match (p. ej. `A35`). */
  codigo: string;
  piso?: Piso;
}
