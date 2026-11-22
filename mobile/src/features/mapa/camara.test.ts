import {
  ESCALA_MAX,
  camaraCompleta,
  camaraInicial,
  camaraParaCaja,
  limitarCamara,
  pantallaAPlano,
  planoAPantalla,
  viewBoxDeCamara,
  zoomAnclado,
  type Viewport,
} from './camara';
import { LUGARES } from './datos/campus';
import { cajaDe, centroDe, puntoEnPoligono } from './geometria';
import { ALTO_ISO, ANCHO_ISO, cajaIsoDe } from './isometrica';
import { rotulosVisiblesIso } from './rotulos';
import type { Punto } from './types';

const V: Viewport = {
  ancho: 360,
  alto: 600,
  anchoPlano: ANCHO_ISO,
  altoPlano: ALTO_ISO,
};

describe('geometría', () => {
  const L: Punto[] = [
    [0, 0],
    [10, 0],
    [10, 10],
    [5, 10],
    [5, 5],
    [0, 5],
  ];

  it('puntoEnPoligono respeta la muesca de una L', () => {
    expect(puntoEnPoligono([2, 2], L)).toBe(true);
    expect(puntoEnPoligono([7, 8], L)).toBe(true);
    expect(puntoEnPoligono([2, 8], L)).toBe(false);
  });

  it('centroide de área cae dentro de la L', () => {
    expect(puntoEnPoligono(centroDe(L), L)).toBe(true);
  });

  it('cajaDe', () => {
    expect(cajaDe(L)).toEqual({ minX: 0, minY: 0, maxX: 10, maxY: 10 });
  });
});

describe('cámara', () => {
  it('pantallaAPlano y planoAPantalla son inversas', () => {
    const cam = { escala: 3, tx: 40, ty: -25 };
    const [px, py] = planoAPantalla(1200, 650, cam, V);
    const [x, y] = pantallaAPlano(px, py, cam, V);
    expect(x).toBeCloseTo(1200);
    expect(y).toBeCloseTo(650);
  });

  it('viewBoxDeCamara alinea las esquinas del SVG con pantallaAPlano', () => {
    const cam = { escala: 2.5, tx: -30, ty: 18 };
    const [minX, minY, w, h] = viewBoxDeCamara(cam, V).split(' ').map(Number);
    const [x0, y0] = pantallaAPlano(0, 0, cam, V);
    const [x1, y1] = pantallaAPlano(V.ancho, V.alto, cam, V);
    expect(minX).toBeCloseTo(x0);
    expect(minY).toBeCloseTo(y0);
    expect(w).toBeCloseTo(x1 - x0);
    expect(h).toBeCloseTo(y1 - y0);
  });

  it('zoomAnclado mantiene el punto bajo el foco', () => {
    const inicio = { escala: 2, tx: 10, ty: 0 };
    const antes = pantallaAPlano(120, 200, inicio, V);
    const despues = zoomAnclado(inicio, 4, 120, 200, 120, 200, V);
    const ahora = pantallaAPlano(120, 200, despues, V);
    expect(ahora[0]).toBeCloseTo(antes[0]);
    expect(ahora[1]).toBeCloseTo(antes[1]);
  });

  it('limitarCamara acota escala y traslación', () => {
    const c = limitarCamara({ escala: 99, tx: 1e6, ty: -1e6 }, V);
    expect(c.escala).toBe(ESCALA_MAX);
    const [izq] = planoAPantalla(0, 0, c, V);
    expect(izq).toBeCloseTo(0);
    expect(limitarCamara({ escala: 1, tx: 50, ty: 50 }, V)).toEqual({
      escala: 1,
      tx: 0,
      ty: 0,
    });
  });

  it('camaraParaCaja centra el lugar en pantalla', () => {
    const caja = { minX: 1100, minY: 600, maxX: 1200, maxY: 660 };
    const c = camaraParaCaja(caja, V);
    const [x, y] = planoAPantalla(1150, 630, c, V);
    expect(x).toBeCloseTo(V.ancho / 2);
    expect(y).toBeCloseTo(V.alto / 2);
  });

  it('camaraInicial acota el cover inicial y camaraCompleta vuelve a 1×', () => {
    const c = camaraInicial(V);
    expect(c.escala).toBeGreaterThan(1);
    expect(c.escala).toBeLessThanOrEqual(2.1);
    expect(camaraCompleta()).toEqual({ escala: 1, tx: 0, ty: 0 });
  });
});

describe('rotulosVisiblesIso', () => {
  it('en zoom 1× muestra referentes sin solapamientos', () => {
    const cam = camaraCompleta();
    const rotulos = rotulosVisiblesIso(LUGARES, cam, V);
    expect(rotulos.length).toBeGreaterThan(0);
    expect(rotulos.some((r) => r.id === 'biblioteca')).toBe(true);

    // Ningún par de píldoras aceptadas debe solapar sus cajas en pantalla.
    const cajas = rotulos.map((r) => {
      const [sx, sy] = planoAPantalla(r.posicionIso[0], r.posicionIso[1], cam, V);
      const w = r.texto.length * 6.6 + 14 + 6;
      return { minX: sx - w / 2, maxX: sx + w / 2, minY: sy - 11, maxY: sy + 11 };
    });
    for (let i = 0; i < cajas.length; i++) {
      for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i]!;
        const b = cajas[j]!;
        const choca = !(a.maxX <= b.minX || b.maxX <= a.minX || a.maxY <= b.minY || b.maxY <= a.minY);
        expect(choca).toBe(false);
      }
    }
  });

  it('el lugar seleccionado siempre aparece aunque sea pequeño', () => {
    const a21 = LUGARES.find((l) => l.id === 'a-21')!;
    const cam = camaraParaCaja(cajaIsoDe(a21), V);
    const rotulos = rotulosVisiblesIso(LUGARES, cam, V, {
      seleccionadoId: 'a-21',
      tiposVisibles: null,
    });
    const r = rotulos.find((item) => item.id === 'a-21');
    expect(r).toBeDefined();
    expect(r?.seleccionado).toBe(true);
    expect(r?.prioridad).toBe(1);
  });

  it('al filtrar por tipo prioriza y destaca los lugares coincidentes', () => {
    const cam = camaraCompleta();
    const rotulos = rotulosVisiblesIso(LUGARES, cam, V, {
      seleccionadoId: null,
      tiposVisibles: new Set(['LABORATORIO']),
    });
    const labs = rotulos.filter((r) => r.destacado);
    expect(labs.length).toBeGreaterThan(0);
    expect(labs.every((r) => r.prioridad === 2)).toBe(true);
  });
});
