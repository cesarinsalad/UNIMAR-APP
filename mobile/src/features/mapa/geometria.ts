import type { Punto } from './types';

/** Caja envolvente de un polígono. */
export interface Caja {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export function cajaDe(poligono: readonly Punto[]): Caja {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of poligono) {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  }
  return { minX, minY, maxX, maxY };
}

/**
 * Centroide de área (fórmula del polígono simple): cae dentro de las
 * formas en L del plano, a diferencia del centro de la caja.
 */
export function centroDe(poligono: readonly Punto[]): Punto {
  let area2 = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < poligono.length; i++) {
    const [x0, y0] = poligono[i]!;
    const [x1, y1] = poligono[(i + 1) % poligono.length]!;
    const cruz = x0 * y1 - x1 * y0;
    area2 += cruz;
    cx += (x0 + x1) * cruz;
    cy += (y0 + y1) * cruz;
  }
  if (area2 === 0) {
    const c = cajaDe(poligono);
    return [(c.minX + c.maxX) / 2, (c.minY + c.maxY) / 2];
  }
  return [cx / (3 * area2), cy / (3 * area2)];
}

/** Ray casting: ¿el punto cae dentro del polígono? */
export function puntoEnPoligono([px, py]: Punto, poligono: readonly Punto[]): boolean {
  let dentro = false;
  for (let i = 0, j = poligono.length - 1; i < poligono.length; j = i++) {
    const [xi, yi] = poligono[i]!;
    const [xj, yj] = poligono[j]!;
    const cruza = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (cruza) dentro = !dentro;
  }
  return dentro;
}

/** Polígono → atributo `points` de SVG. */
export function aPuntosSvg(poligono: readonly Punto[]): string {
  return poligono.map(([x, y]) => `${x},${y}`).join(' ');
}
