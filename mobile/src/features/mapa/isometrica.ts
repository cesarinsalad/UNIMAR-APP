import { LUGARES } from './datos/campus';
import { cajaDe, centroDe, puntoEnPoligono, type Caja } from './geometria';
import type { Lugar, Punto } from './types';

/**
 * Proyección isométrica 2:1 compartida entre el generador de la imagen
 * base (PNG 2400×1300) y la capa interactiva (detección de toques,
 * resaltado vectorial y rótulos).
 *
 * Ejes en planta: +x hacia el este (arriba-derecha en iso → baja-derecha),
 * +y hacia el sur (baja-izquierda), +z hacia arriba.
 */
export const ANCHO_ISO = 2400;
export const ALTO_ISO = 1300;
export const ISO_ESCALA = 1.38;
export const ISO_OX = 966;
export const ISO_OY = 42;
export const ALTURA_PISO = 14;

export interface PiezaPintor {
  lugar: Lugar;
  caja: Caja;
}

/** Proyecta un punto 3D de planta `(x, y, z)` al lienzo isométrico. */
export function proyectarIso(x: number, y: number, z = 0): Punto {
  return [
    ISO_OX + (x - y) * ISO_ESCALA,
    ISO_OY + ((x + y) * 0.5 - z) * ISO_ESCALA,
  ];
}

/** Altura en unidades de planta según la cantidad de pisos del bloque. */
export function alturaDe(lugar: Lugar): number {
  return (lugar.pisos ?? 1) * ALTURA_PISO;
}

/** Polígono del techo proyectado a la altura `z` del lugar. */
export function techoIso(lugar: Lugar): Punto[] {
  const z = alturaDe(lugar);
  return lugar.poligono.map(([x, y]) => proyectarIso(x, y, z));
}

/** Polígono de la huella en el suelo (`z = 0`). */
export function baseIso(lugar: Lugar): Punto[] {
  return lugar.poligono.map(([x, y]) => proyectarIso(x, y, 0));
}

/**
 * Caras verticales visibles en vista isométrica desde el sureste:
 * - `izq`: aristas que miran al sur (`dx < 0`, cara izquierda iluminada media).
 * - `der`: aristas que miran al este (`dy > 0`, cara derecha en sombra).
 */
export function carasVisiblesIso(
  poligono: readonly Punto[],
  z: number,
): { izq: Punto[][]; der: Punto[][] } {
  if (z <= 0 || poligono.length < 3) return { izq: [], der: [] };
  const izq: Punto[][] = [];
  const der: Punto[][] = [];
  for (let i = 0; i < poligono.length; i++) {
    const [x0, y0] = poligono[i]!;
    const [x1, y1] = poligono[(i + 1) % poligono.length]!;
    const dx = x1 - x0;
    const dy = y1 - y0;
    if (dx < 0) {
      izq.push([
        proyectarIso(x0, y0, z),
        proyectarIso(x1, y1, z),
        proyectarIso(x1, y1, 0),
        proyectarIso(x0, y0, 0),
      ]);
    } else if (dy > 0) {
      der.push([
        proyectarIso(x0, y0, z),
        proyectarIso(x1, y1, z),
        proyectarIso(x1, y1, 0),
        proyectarIso(x0, y0, 0),
      ]);
    }
  }
  return { izq, der };
}

/**
 * Descompone un polígono ortogonal (incluidas las formas en L como
 * Biblioteca o A-30 a 39) en rectángulos disjuntos para el pintor.
 */
export function descomponerRects(poligono: readonly Punto[]): Caja[] {
  if (poligono.length === 4) {
    const c = cajaDe(poligono);
    const esRect = poligono.every(
      ([x, y]) => (x === c.minX || x === c.maxX) && (y === c.minY || y === c.maxY),
    );
    if (esRect) return [c];
  }

  const xs = Array.from(new Set(poligono.map(([x]) => x))).sort((a, b) => a - b);
  const ys = Array.from(new Set(poligono.map(([, y]) => y))).sort((a, b) => a - b);
  const rects: Caja[] = [];

  for (let j = 0; j < ys.length - 1; j++) {
    const y0 = ys[j]!;
    const y1 = ys[j + 1]!;
    const cy = (y0 + y1) / 2;
    let inicioX: number | null = null;
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i]!;
      const x1 = xs[i + 1]!;
      const dentro = puntoEnPoligono([(x0 + x1) / 2, cy], poligono);
      if (dentro && inicioX === null) {
        inicioX = x0;
      } else if (!dentro && inicioX !== null) {
        rects.push({ minX: inicioX, minY: y0, maxX: x0, maxY: y1 });
        inicioX = null;
      }
    }
    if (inicioX !== null) {
      rects.push({ minX: inicioX, minY: y0, maxX: xs[xs.length - 1]!, maxY: y1 });
    }
  }

  return rects.length > 0 ? rects : [cajaDe(poligono)];
}

/**
 * Orden topológico del pintor (fondo → frente) sobre los rectángulos
 * descompuestos. Desempata por `(minX + minY)` y cae en un orden estable
 * por centroide si hubiera algún ciclo por solape accidental.
 */
export function ordenPintor(lugares: readonly Lugar[]): PiezaPintor[] {
  const piezas: PiezaPintor[] = [];
  for (const lugar of lugares) {
    for (const caja of descomponerRects(lugar.poligono)) {
      piezas.push({ lugar, caja });
    }
  }

  const n = piezas.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const grado = new Array<number>(n).fill(0);

  for (let i = 0; i < n; i++) {
    const a = piezas[i]!.caja;
    for (let j = 0; j < n; j++) {
      if (i === j) continue;
      const b = piezas[j]!.caja;
      if ((a.maxX <= b.minX && a.minY < b.maxY) || (a.maxY <= b.minY && a.minX < b.maxX)) {
        adj[i]!.push(j);
        grado[j]!++;
      }
    }
  }

  const clave = (p: PiezaPintor) => p.caja.minX + p.caja.minY;
  const cola: number[] = [];
  for (let i = 0; i < n; i++) {
    if (grado[i] === 0) cola.push(i);
  }
  cola.sort((i, j) => clave(piezas[i]!) - clave(piezas[j]!));

  const resultado: PiezaPintor[] = [];
  const visitado = new Array<boolean>(n).fill(false);

  while (cola.length > 0) {
    const idx = cola.shift()!;
    visitado[idx] = true;
    resultado.push(piezas[idx]!);
    for (const sig of adj[idx]!) {
      grado[sig]!--;
      if (grado[sig] === 0) {
        cola.push(sig);
      }
    }
    cola.sort((i, j) => clave(piezas[i]!) - clave(piezas[j]!));
  }

  // Fallback seguro si hubiera solapes en datos futuros.
  if (resultado.length < n) {
    const restantes: number[] = [];
    for (let i = 0; i < n; i++) {
      if (!visitado[i]) restantes.push(i);
    }
    const centro = (p: PiezaPintor) =>
      (p.caja.minX + p.caja.maxX + p.caja.minY + p.caja.maxY) / 2;
    restantes.sort((i, j) => centro(piezas[i]!) - centro(piezas[j]!));
    for (const i of restantes) resultado.push(piezas[i]!);
  }

  return resultado;
}

const PIEZAS_CAMPUS = ordenPintor(LUGARES);

function techoCajaIso(caja: Caja, z: number): Punto[] {
  return [
    proyectarIso(caja.minX, caja.minY, z),
    proyectarIso(caja.maxX, caja.minY, z),
    proyectarIso(caja.maxX, caja.maxY, z),
    proyectarIso(caja.minX, caja.maxY, z),
  ];
}

function carasCajaIso(caja: Caja, z: number): Punto[][] {
  if (z <= 0) return [];
  return [
    [
      proyectarIso(caja.maxX, caja.maxY, z),
      proyectarIso(caja.minX, caja.maxY, z),
      proyectarIso(caja.minX, caja.maxY, 0),
      proyectarIso(caja.maxX, caja.maxY, 0),
    ],
    [
      proyectarIso(caja.maxX, caja.minY, z),
      proyectarIso(caja.maxX, caja.maxY, z),
      proyectarIso(caja.maxX, caja.maxY, 0),
      proyectarIso(caja.maxX, caja.minY, 0),
    ],
  ];
}

/**
 * Resuelve qué lugar fue tocado en coordenadas isométricas, evaluando de
 * frente hacia atrás (techo y muros visibles).
 */
export function lugarEnPuntoIso(
  puntoIso: Punto,
  lugares: readonly Lugar[],
  orden?: readonly Lugar[],
): Lugar | null {
  if (orden) {
    for (let i = orden.length - 1; i >= 0; i--) {
      const lugar = orden[i]!;
      if (puntoEnPoligono(puntoIso, techoIso(lugar))) return lugar;
      const caras = carasVisiblesIso(lugar.poligono, alturaDe(lugar));
      if (
        caras.izq.some((c) => puntoEnPoligono(puntoIso, c)) ||
        caras.der.some((c) => puntoEnPoligono(puntoIso, c))
      ) {
        return lugar;
      }
    }
    return null;
  }

  const piezas =
    lugares === LUGARES
      ? PIEZAS_CAMPUS
      : ordenPintor(lugares);

  for (let i = piezas.length - 1; i >= 0; i--) {
    const { lugar, caja } = piezas[i]!;
    const z = alturaDe(lugar);
    if (puntoEnPoligono(puntoIso, techoCajaIso(caja, z))) return lugar;
    if (carasCajaIso(caja, z).some((c) => puntoEnPoligono(puntoIso, c))) return lugar;
  }
  return null;
}

/** Caja envolvente del techo isométrico (para enfocar la cámara). */
export function cajaIsoDe(lugar: Lugar): Caja {
  return cajaDe(techoIso(lugar));
}

/** Centro visual del techo en coordenadas isométricas. */
export function centroTechoIso(lugar: Lugar): Punto {
  return centroDe(techoIso(lugar));
}
