import { escalaBase, planoAPantalla, type Camara, type Viewport } from './camara';
import type { Caja } from './geometria';
import { cajaIsoDe, centroTechoIso, techoIso } from './isometrica';
import type { Lugar, Punto, TipoLugar } from './types';

const ANCHO_GLIFO = 6.6;
const PADDING_PILDORA = 14;
const MARGEN_COLISION_X = 6;
const ALTO_COLISION = 22;
const MARGEN_VIEWPORT = 40;
const ANCHO_MIN_PANTALLA = 34;

export interface RotuloIso {
  id: string;
  texto: string;
  posicionIso: Punto;
  prioridad: number;
  seleccionado: boolean;
  destacado: boolean;
}

interface MetaLugar {
  posicionIso: Punto;
  anchoIso: number;
  area: number;
}

const META_CACHE = new WeakMap<Lugar, MetaLugar>();

function areaPoligono(pts: readonly Punto[]): number {
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]!;
    const [x1, y1] = pts[(i + 1) % pts.length]!;
    s += x0 * y1 - x1 * y0;
  }
  return Math.abs(s) / 2;
}

function metaDe(lugar: Lugar): MetaLugar {
  const cached = META_CACHE.get(lugar);
  if (cached) return cached;
  const techo = techoIso(lugar);
  const caja = cajaIsoDe(lugar);
  const meta: MetaLugar = {
    posicionIso: centroTechoIso(lugar),
    anchoIso: caja.maxX - caja.minX,
    area: areaPoligono(techo),
  };
  META_CACHE.set(lugar, meta);
  return meta;
}

function solapan(a: Caja, b: Caja): boolean {
  return !(a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY);
}

/**
 * Rótulos nativos visibles en el mapa isométrico según prioridad y
 * detección de colisiones en píxeles de pantalla:
 *   1. Lugar seleccionado (siempre incluido).
 *   2. Coincidentes con el filtro activo (`tiposVisibles`).
 *   3. Referentes principales (`referente: true`, visibles desde zoom 1×).
 *   4. Resto, ordenado por área descendente, cuando mide ≥ 34 px en pantalla.
 */
export function rotulosVisiblesIso(
  lugares: readonly Lugar[],
  cam: Camara,
  viewport: Viewport,
  opciones: {
    seleccionadoId: string | null;
    tiposVisibles: ReadonlySet<TipoLugar> | null;
  } = { seleccionadoId: null, tiposVisibles: null },
): RotuloIso[] {
  const pxPorIso = escalaBase(viewport) * cam.escala;
  const { seleccionadoId, tiposVisibles } = opciones;

  interface Candidato {
    lugar: Lugar;
    meta: MetaLugar;
    sx: number;
    sy: number;
    prioridad: number;
    seleccionado: boolean;
    destacado: boolean;
  }

  const candidatos: Candidato[] = [];

  for (const lugar of lugares) {
    const meta = metaDe(lugar);
    const [sx, sy] = planoAPantalla(meta.posicionIso[0], meta.posicionIso[1], cam, viewport);
    const seleccionado = lugar.id === seleccionadoId;
    const coincideFiltro = tiposVisibles ? tiposVisibles.has(lugar.tipo) : false;

    if (
      !seleccionado &&
      (sx < -MARGEN_VIEWPORT ||
        sx > viewport.ancho + MARGEN_VIEWPORT ||
        sy < -MARGEN_VIEWPORT ||
        sy > viewport.alto + MARGEN_VIEWPORT)
    ) {
      continue;
    }

    const anchoPantalla = meta.anchoIso * pxPorIso;
    let prioridad: number | null = null;
    if (seleccionado) {
      prioridad = 1;
    } else if (coincideFiltro) {
      prioridad = 2;
    } else if (lugar.referente) {
      prioridad = 3;
    } else if (anchoPantalla >= ANCHO_MIN_PANTALLA) {
      prioridad = 4;
    }

    if (prioridad === null) continue;

    candidatos.push({
      lugar,
      meta,
      sx,
      sy,
      prioridad,
      seleccionado,
      destacado: seleccionado || coincideFiltro,
    });
  }

  candidatos.sort((a, b) => a.prioridad - b.prioridad || b.meta.area - a.meta.area);

  const ocupadas: Caja[] = [];
  const rotulos: RotuloIso[] = [];

  for (const c of candidatos) {
    const { lugar, meta, sx, sy, prioridad, seleccionado, destacado } = c;
    const anchoPantalla = meta.anchoIso * pxPorIso;
    const texto =
      seleccionado ||
      !lugar.rotulo ||
      anchoPantalla >= Math.max(96, lugar.nombre.length * 4.8)
        ? lugar.nombre
        : lugar.rotulo;

    const anchoEstimado = texto.length * ANCHO_GLIFO + PADDING_PILDORA;
    const medioAncho = (anchoEstimado + MARGEN_COLISION_X) / 2;
    const medioAlto = ALTO_COLISION / 2;
    const caja: Caja = {
      minX: sx - medioAncho,
      minY: sy - medioAlto,
      maxX: sx + medioAncho,
      maxY: sy + medioAlto,
    };

    if (!seleccionado && ocupadas.some((o) => solapan(o, caja))) continue;

    ocupadas.push(caja);
    rotulos.push({
      id: lugar.id,
      texto,
      posicionIso: meta.posicionIso,
      prioridad,
      seleccionado,
      destacado,
    });
  }

  return rotulos;
}
