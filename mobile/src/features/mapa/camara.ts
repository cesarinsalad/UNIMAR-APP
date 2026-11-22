import type { Caja } from './geometria';

/**
 * Cámara del mapa: matemática pura de pan/zoom, compartida entre los
 * gestos (hilo UI → directiva 'worklet') y los tests.
 *
 * Modelo: el lienzo mide lo mismo que el contenedor (ancho×alto) y el
 * plano se dibuja dentro "contain" y centrado (escala base `b`). Encima va
 * un transform `translate(tx,ty) scale(s)` con origen en el CENTRO del
 * lienzo (el default de RN), así que un punto c del lienzo aparece en
 *
 *   pantalla = centro + t + s·(c − centro)
 */
export interface Camara {
  escala: number;
  tx: number;
  ty: number;
}

export interface Viewport {
  ancho: number;
  alto: number;
  anchoPlano: number;
  altoPlano: number;
}

export const ESCALA_MIN = 1;
export const ESCALA_MAX = 6;

/** Píxeles de lienzo por unidad de plano con escala 1 ("contain"). */
export function escalaBase(v: Viewport): number {
  'worklet';
  return Math.min(v.ancho / v.anchoPlano, v.alto / v.altoPlano);
}

export function limitarEscala(escala: number): number {
  'worklet';
  return Math.min(ESCALA_MAX, Math.max(ESCALA_MIN, escala));
}

/** Plano → lienzo (sin cámara). */
function planoALienzo(x: number, y: number, v: Viewport): [number, number] {
  'worklet';
  const b = escalaBase(v);
  const ox = (v.ancho - v.anchoPlano * b) / 2;
  const oy = (v.alto - v.altoPlano * b) / 2;
  return [ox + x * b, oy + y * b];
}

/** Plano (coords isométricas) → pantalla (coords del contenedor). */
export function planoAPantalla(
  x: number,
  y: number,
  cam: Camara,
  v: Viewport,
): [number, number] {
  'worklet';
  const [cx, cy] = planoALienzo(x, y, v);
  return [
    v.ancho / 2 + cam.tx + cam.escala * (cx - v.ancho / 2),
    v.alto / 2 + cam.ty + cam.escala * (cy - v.alto / 2),
  ];
}

/** Pantalla (coords del contenedor) → plano: para saber qué se tocó. */
export function pantallaAPlano(
  px: number,
  py: number,
  cam: Camara,
  v: Viewport,
): [number, number] {
  'worklet';
  const b = escalaBase(v);
  const ox = (v.ancho - v.anchoPlano * b) / 2;
  const oy = (v.alto - v.altoPlano * b) / 2;
  const cx = v.ancho / 2 + (px - v.ancho / 2 - cam.tx) / cam.escala;
  const cy = v.alto / 2 + (py - v.alto / 2 - cam.ty) / cam.escala;
  return [(cx - ox) / b, (cy - oy) / b];
}

/**
 * `viewBox` del `<Svg>` superpuesto para la cámara asentada: proyecta la
 * región exacta visible en pantalla a unidades del plano para dibujar
 * vectores a resolución nativa 1:1.
 */
export function viewBoxDeCamara(cam: Camara, v: Viewport): string {
  const [x0, y0] = pantallaAPlano(0, 0, cam, v);
  const [x1, y1] = pantallaAPlano(v.ancho, v.alto, cam, v);
  return `${x0} ${y0} ${x1 - x0} ${y1 - y0}`;
}

/**
 * Traslación máxima por eje: el plano no puede despegarse del borde
 * (si es más chico que la pantalla en ese eje, queda centrado).
 */
export function limitarCamara(cam: Camara, v: Viewport): Camara {
  'worklet';
  const b = escalaBase(v);
  const s = limitarEscala(cam.escala);
  const maxX = Math.max(0, (v.anchoPlano * b * s - v.ancho) / 2);
  const maxY = Math.max(0, (v.altoPlano * b * s - v.alto) / 2);
  return {
    escala: s,
    tx: Math.min(maxX, Math.max(-maxX, cam.tx)),
    ty: Math.min(maxY, Math.max(-maxY, cam.ty)),
  };
}

/**
 * Zoom anclado: el punto del lienzo que estaba bajo `focoInicial` con la
 * cámara `inicio` queda bajo `focoActual` con la nueva escala (pellizco
 * con desplazamiento de dos dedos incluido).
 */
export function zoomAnclado(
  inicio: Camara,
  nuevaEscala: number,
  focoInicialX: number,
  focoInicialY: number,
  focoActualX: number,
  focoActualY: number,
  v: Viewport,
): Camara {
  'worklet';
  const s = limitarEscala(nuevaEscala);
  const mx = v.ancho / 2;
  const my = v.alto / 2;
  // Punto del lienzo bajo el foco al empezar.
  const cx = mx + (focoInicialX - mx - inicio.tx) / inicio.escala;
  const cy = my + (focoInicialY - my - inicio.ty) / inicio.escala;
  return {
    escala: s,
    tx: focoActualX - mx - s * (cx - mx),
    ty: focoActualY - my - s * (cy - my),
  };
}

/**
 * Cámara que centra una caja del plano y la hace ocupar ~`fraccion` del
 * lado más restrictivo de la pantalla.
 */
export function camaraParaCaja(caja: Caja, v: Viewport, fraccion = 0.35): Camara {
  'worklet';
  const b = escalaBase(v);
  const anchoCaja = Math.max(1, caja.maxX - caja.minX) * b;
  const altoCaja = Math.max(1, caja.maxY - caja.minY) * b;
  const escala = limitarEscala(
    Math.min((v.ancho * fraccion) / anchoCaja, (v.alto * fraccion) / altoCaja),
  );
  const [cx, cy] = planoALienzo((caja.minX + caja.maxX) / 2, (caja.minY + caja.maxY) / 2, v);
  return limitarCamara(
    { escala, tx: -escala * (cx - v.ancho / 2), ty: -escala * (cy - v.alto / 2) },
    v,
  );
}

/**
 * Cámara inicial: abre en "cover" acotado (máx 2.1×) centrado en el
 * corazón del campus.
 */
export function camaraInicial(v: Viewport): Camara {
  'worklet';
  const b = escalaBase(v);
  const cover = Math.max(v.ancho / v.anchoPlano, v.alto / v.altoPlano) / b;
  return { escala: limitarEscala(Math.min(cover, 2.1)), tx: 0, ty: 0 };
}

/** Vista completa de todo el campus sin recortes. */
export function camaraCompleta(): Camara {
  'worklet';
  return { escala: 1, tx: 0, ty: 0 };
}
