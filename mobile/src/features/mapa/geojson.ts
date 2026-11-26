import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';

import { LUGARES } from './datos/campus';
import { centroDe } from './geometria';
import type { Lugar, Punto, TipoLugar } from './types';

/**
 * Modelo GeoJSON 3D offline del campus UNIMAR (arquitectura colonial
 * margariteña), derivado de las plantas de `datos/campus.ts` y enriquecido
 * con techos de teja en capas, zócalos azules, balcones/entrepisos,
 * portal de entrada, cancha techada y vegetación tropical 3D.
 *
 * Proyecta las coordenadas de planta (1024×737) a un sistema WGS84 local
 * isotrópico centrado en `(0, 0)` para renderizar extrusiones 3D reales en
 * MapLibre sin tiles ni conexión externa.
 */
export const ORIGEN_X = 512;
export const ORIGEN_Y = 368.5;
export const METROS_POR_UNIDAD = 0.28;
export const GRADOS_POR_UNIDAD = METROS_POR_UNIDAD / 111_320;
export const METROS_POR_PISO = 4.2;

export const CENTRO_CAMPUS: [number, number] = [0, 0];
export const BOUNDS_CAMPUS: [number, number, number, number] = [
  -0.0022,
  -0.0018,
  0.0022,
  0.0018,
];

export const ZOOM_INICIAL = 17.4;
export const ZOOM_MIN = 16.3;
export const ZOOM_MAX = 20.5;
export const PITCH_3D = 50;
export const BEARING_INICIAL = -28;

/** Paleta arquitectónica colonial UNIMAR (vista normal). */
export const COLOR_TERRENO_CAMPUS = '#CEE0C2';
export const COLOR_ZOCALO_UNIMAR = '#144589';
export const COLOR_MURO_COLONIAL = '#F5F2EA';
export const COLOR_ENTREPISO_MADERA = '#3A312B';
export const COLOR_BALCON_ESTUCO = '#EFECE3';
export const COLOR_TEJA_ALERO = '#B54B27';
export const COLOR_TEJA_MEDIA = '#C95B34';
export const COLOR_TEJA_ALTA = '#D4673E';
export const COLOR_TEJA_CUMBRERA = '#9E3E1D';

/** Paleta por categoría para filtros activos y referencias en Web. */
export const COLOR_EDIFICIO_3D: Record<TipoLugar, string> = {
  AULA: '#6A9BE0',
  LABORATORIO: '#9680DC',
  SALA: '#49B0A4',
  ADMINISTRATIVO: '#788CA6',
  SERVICIOS: '#54B089',
  COMIDA: '#DDA94B',
  BANOS: '#5CAEC9',
  DEPORTES: '#4B8E5C',
  ESTACIONAMIENTO: '#9AA5B1',
};

export const COLOR_SELECCION_3D = '#0D4D98';
export const COLOR_ATENUADO_3D = '#DCE2E8';

const COLOR_SUPERFICIE_ZONA: Readonly<Record<string, string>> = {
  canchas: '#4B8E5C',
  estacionamiento: '#DDD8CB',
  'estacionamiento-estudiantes': '#DDD4C0',
};

export const ESTILO_MAPA_OFFLINE: StyleSpecification = {
  version: 8,
  name: 'UNIMAR Campus Offline 3D',
  glyphs: 'asset://map-glyphs/{fontstack}/{range}.pbf',
  light: {
    anchor: 'map',
    color: '#FFF9EE',
    intensity: 0.52,
    position: [1.5, 135, 52],
  },
  sources: {},
  layers: [
    {
      id: 'fondo',
      type: 'background',
      paint: { 'background-color': '#E4ECE1' },
    },
  ],
};

/** Convierte un punto en coordenadas de planta a `[lng, lat]` local. */
export function plantaAGeo(x: number, y: number): [number, number] {
  return [(x - ORIGEN_X) * GRADOS_POR_UNIDAD, (ORIGEN_Y - y) * GRADOS_POR_UNIDAD];
}

/** Convierte un polígono en planta a anillo GeoJSON cerrado. */
export function poligonoAGeo(pts: readonly Punto[]): [number, number][] {
  const anillo = pts.map(([x, y]) => plantaAGeo(x, y));
  const primero = anillo[0];
  if (primero) anillo.push([primero[0], primero[1]]);
  return anillo;
}

/** Límites `[west, south, east, north]` de un polígono de planta. */
export function limitesGeo(pts: readonly Punto[]): [number, number, number, number] {
  let minLng = Infinity;
  let minLat = Infinity;
  let maxLng = -Infinity;
  let maxLat = -Infinity;
  for (const [x, y] of pts) {
    const [lng, lat] = plantaAGeo(x, y);
    if (lng < minLng) minLng = lng;
    if (lat < minLat) minLat = lat;
    if (lng > maxLng) maxLng = lng;
    if (lat > maxLat) maxLat = lat;
  }
  return [minLng, minLat, maxLng, maxLat];
}

/** Altura real de extrusión 3D en metros (muro estructural). */
export function alturaMetros(lugar: Lugar): number {
  if (lugar.pisos === 0) return 0;
  return (lugar.pisos ?? 1) * METROS_POR_PISO;
}

/** Centro geográfico de un lugar. */
export function centroGeoDe(lugar: Lugar): [number, number] {
  const [cx, cy] = centroDe(lugar.poligono);
  return plantaAGeo(cx, cy);
}

// ── Helpers de geometría en planta ──────────────────────────────────────
function rectPts(x1: number, y1: number, x2: number, y2: number): Punto[] {
  return [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ];
}

function insetRectPts(x1: number, y1: number, x2: number, y2: number, inset: number): Punto[] {
  const maxInsetX = Math.max(0, (x2 - x1) / 2 - 1.2);
  const maxInsetY = Math.max(0, (y2 - y1) / 2 - 1.2);
  const ix = inset > 0 ? Math.min(inset, maxInsetX) : inset;
  const iy = inset > 0 ? Math.min(inset, maxInsetY) : inset;
  return rectPts(x1 + ix, y1 + iy, x2 - ix, y2 - iy);
}

function desplazarPts(pts: readonly Punto[], dx: number, dy: number): Punto[] {
  return pts.map(([x, y]) => [x + dx, y + dy]);
}

function poligonoRegular(cx: number, cy: number, radio: number, lados = 8, fase = 0): Punto[] {
  const pts: Punto[] = [];
  for (let i = 0; i < lados; i++) {
    const a = fase + (i / lados) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * radio, cy + Math.sin(a) * radio]);
  }
  return pts;
}

function estrellaPalmera(
  cx: number,
  cy: number,
  radioExt: number,
  radioInt: number,
  puntas = 7,
  fase = 0,
): Punto[] {
  const pts: Punto[] = [];
  const total = puntas * 2;
  for (let i = 0; i < total; i++) {
    const a = fase + (i / total) * Math.PI * 2;
    const r = i % 2 === 0 ? radioExt : radioInt;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}

function polyFeature(
  pts: readonly Punto[],
  properties: Record<string, unknown>,
  id?: string,
): GeoJSON.Feature<GeoJSON.Polygon> {
  return {
    type: 'Feature',
    ...(id ? { id } : {}),
    properties,
    geometry: {
      type: 'Polygon',
      coordinates: [poligonoAGeo(pts)],
    },
  };
}

function lineFeature(
  pts: readonly Punto[],
  properties: Record<string, unknown>,
): GeoJSON.Feature<GeoJSON.LineString> {
  return {
    type: 'Feature',
    properties,
    geometry: {
      type: 'LineString',
      coordinates: pts.map(([x, y]) => plantaAGeo(x, y)),
    },
  };
}

function ribbonPts(pts: readonly Punto[], halfWidth: number): Punto[] {
  const izq: Punto[] = [];
  const der: Punto[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(pts.length - 1, i + 1)]!;
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.max(0.001, Math.hypot(dx, dy));
    const nx = (-dy / len) * halfWidth;
    const ny = (dx / len) * halfWidth;
    const actual = pts[i]!;
    izq.push([actual[0] + nx, actual[1] + ny]);
    der.push([actual[0] - nx, actual[1] - ny]);
  }
  return [...izq, ...der.reverse()];
}

// ── 1. Entorno del campus (terreno, Río El Valle, plazas, vías, marcas) ─
const QUEBRADA: readonly Punto[] = [
  [158, -10],
  [165, 65],
  [154, 145],
  [172, 225],
  [160, 315],
  [174, 395],
  [206, 470],
  [222, 550],
  [254, 635],
  [294, 756],
];

const CAMINERIAS: readonly [number, number, number, number][] = [
  // Corredores norte-sur
  [250, 112, 266, 452],
  [391, 8, 406, 230],
  [391, 362, 404, 578],
  [454, 214, 474, 396],
  [567, 102, 587, 312],
  [509, 396, 524, 576],
  [486, 574, 510, 696],
  [684, 48, 702, 312],
  [668, 376, 686, 576],
  // Corredores este-oeste y conexión con estacionamientos y puente del río
  [88, 395, 114, 434],
  [92, 418, 258, 434],
  [250, 97, 702, 115],
  [250, 214, 586, 231],
  [380, 274, 586, 313],
  [250, 364, 718, 388],
  [684, 274, 916, 294],
  [391, 467, 684, 481],
  [250, 561, 684, 576],
  [486, 640, 782, 680],
  [496, 636, 524, 697],
  // Sendero peatonal hacia las canchas
  [106, 432, 122, 500],
  [189, 556, 254, 572],
];

/** Plazas abiertas de gravilla donde los estudiantes comparten bajo sombra. */
const PLAZAS_GRAVILLA: readonly [number, number, number, number][] = [
  [382, 274, 452, 316],
  [468, 304, 524, 382],
  [268, 366, 386, 444],
  [672, 316, 712, 364],
];

function construirCirculoCancha(): Punto[] {
  return poligonoRegular(154, 567, 14, 24);
}

/** Rayado peatonal frente al portal principal en la Av. Concepción Mariño. */
function construirRayadoPeatonal(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const franjas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  for (let y = 352; y <= 402; y += 10) {
    franjas.push(polyFeature(rectPts(936, y, 956, y + 5), { clase: 'paso-peatonal' }));
  }
  return franjas;
}

export const GEOJSON_ENTORNO: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    // Terreno general del campus (abarca estacionamiento oeste → avenida este)
    polyFeature(rectPts(-8, -10, 926, 756), { clase: 'terreno' }),
    // Corredor boscoso del Río El Valle y jardines frondosos
    polyFeature(ribbonPts(QUEBRADA, 42), { clase: 'bosque' }),
    polyFeature(rectPts(126, 14, 244, 468), { clase: 'cesped' }),
    polyFeature(rectPts(672, 294, 914, 628), { clase: 'cesped' }),
    polyFeature(rectPts(12, 436, 248, 728), { clase: 'bosque' }),
    // Vialidad principal (Av. Concepción Mariño al este) y acceso oeste
    polyFeature(rectPts(-26, 254, 12, 302), { clase: 'acceso-tierra' }),
    polyFeature(rectPts(922, -10, 932, 756), { clase: 'acera' }),
    polyFeature(rectPts(932, -10, 998, 756), { clase: 'avenida' }),
    polyFeature(rectPts(878, 338, 932, 416), { clase: 'avenida' }),
    // Isleta amarilla con árbol en la entrada (foto dron)
    polyFeature(rectPts(922, 368, 934, 388), { clase: 'isleta-amarilla' }),
    ...construirRayadoPeatonal(),
    // Río El Valle (orilla vegetal, cauce y agua)
    polyFeature(ribbonPts(QUEBRADA, 14), { clase: 'quebrada-orilla' }),
    polyFeature(ribbonPts(QUEBRADA, 7.5), { clase: 'quebrada' }),
    // Caminerías peatonales, puente sobre el río y plazas de gravilla
    ...CAMINERIAS.map(([x1, y1, x2, y2]) =>
      polyFeature(rectPts(x1, y1, x2, y2), { clase: 'camineria' }),
    ),
    polyFeature(rectPts(156, 416, 204, 436), { clase: 'puente' }),
    ...PLAZAS_GRAVILLA.map(([x1, y1, x2, y2]) =>
      polyFeature(rectPts(x1, y1, x2, y2), { clase: 'plaza' }),
    ),
    // Mediana verde con palmeras dentro del Estacionamiento Estudiantes
    polyFeature(rectPts(18, 270, 112, 286), { clase: 'mediana-verde' }),
    // Suelo interior de la Cancha Techada (junto a la cancha abierta)
    polyFeature(rectPts(26, 500, 104, 632), { clase: 'cancha-techada-suelo' }),
    // Puestos azules de movilidad reducida frente al acceso central (foto dron)
    polyFeature(rectPts(718, 360, 742, 374), { clase: 'puesto-azul' }),
    polyFeature(rectPts(718, 380, 742, 394), { clase: 'puesto-azul' }),
    // Línea vial central de la Av. Concepción Mariño
    lineFeature(
      [
        [965, -4],
        [965, 750],
      ],
      { clase: 'linea-vial' },
    ),
    // Marcas deportivas de la cancha abierta
    lineFeature(
      [
        [124, 498],
        [184, 498],
        [184, 636],
        [124, 636],
        [124, 498],
      ],
      { clase: 'marca-blanca' },
    ),
    lineFeature(
      [
        [124, 567],
        [184, 567],
      ],
      { clase: 'marca-blanca' },
    ),
    lineFeature(construirCirculoCancha(), { clase: 'marca-blanca' }),
    lineFeature(
      [
        [140, 498],
        [140, 514],
        [168, 514],
        [168, 498],
      ],
      { clase: 'marca-blanca' },
    ),
    lineFeature(
      [
        [140, 636],
        [140, 620],
        [168, 620],
        [168, 636],
      ],
      { clase: 'marca-blanca' },
    ),
    // Demarcación de puestos en Estacionamiento Profesores y Estudiantes
    ...[348, 384, 420, 456, 492, 528].map((y) =>
      lineFeature(
        [
          [750, y],
          [866, y],
        ],
        { clase: 'marca-suave' },
      ),
    ),
    lineFeature(
      [
        [808, 344],
        [808, 536],
      ],
      { clase: 'marca-blanca' },
    ),
    ...[190, 232, 322, 364].map((y) =>
      lineFeature(
        [
          [20, y],
          [110, y],
        ],
        { clase: 'marca-suave' },
      ),
    ),
  ],
};

// ── 2. Pabellones arquitectónicos (techos coloniales, entrepisos e hitos) ─
type EstiloTecho = 'colonial' | 'emblematico' | 'terraza';

interface Pabellon {
  rect: readonly [number, number, number, number];
  pisos: 1 | 2 | 3;
  estilo: EstiloTecho;
  /** Lado opcional donde se adosa una escalera exterior de ladrillo. */
  escalera?: readonly [number, number, number, number];
}

const PABELLONES: readonly Pabellon[] = [
  // Franja norte
  { rect: [205, 11, 390, 60], pisos: 1, estilo: 'colonial' },
  { rect: [209, 66, 274, 111], pisos: 1, estilo: 'colonial' },
  {
    rect: [411, 10, 598, 96],
    pisos: 3,
    estilo: 'colonial',
    escalera: [404, 40, 411, 68],
  },
  { rect: [703, 50, 888, 102], pisos: 1, estilo: 'colonial' },

  // Bloques centrales
  { rect: [274, 124, 390, 212], pisos: 1, estilo: 'colonial' },
  { rect: [411, 117, 566, 212], pisos: 1, estilo: 'colonial' },
  { rect: [588, 106, 683, 248], pisos: 1, estilo: 'colonial' },
  { rect: [703, 106, 888, 186], pisos: 1, estilo: 'colonial' },
  // Caja (teja) + Seguridad (terraza plana tras el muro, foto dron)
  { rect: [768, 191, 852, 272], pisos: 1, estilo: 'colonial' },
  { rect: [852, 191, 888, 272], pisos: 1, estilo: 'terraza' },

  // Biblioteca, Rectorado, Uniradio e Idiomas (2 pisos en U con patio interno)
  {
    rect: [272, 232, 380, 361],
    pisos: 2,
    estilo: 'colonial',
    escalera: [265, 278, 272, 306],
  },
  { rect: [380, 232, 452, 272], pisos: 2, estilo: 'colonial' },
  { rect: [380, 318, 452, 361], pisos: 2, estilo: 'colonial' },

  // Copiado y Aula Abierta
  { rect: [475, 232, 566, 297], pisos: 1, estilo: 'colonial' },
  { rect: [526, 314, 632, 380], pisos: 1, estilo: 'colonial' },

  // Bloques sur-centro
  { rect: [404, 399, 508, 466], pisos: 1, estilo: 'colonial' },
  // Pabellón emblemático con doble techo a dos aguas (Sala de Juicios, A-15..17, Labs 1-2)
  { rect: [525, 400, 667, 466], pisos: 1, estilo: 'emblematico' },
  { rect: [264, 455, 386, 559], pisos: 1, estilo: 'colonial' },
  { rect: [404, 482, 508, 520], pisos: 1, estilo: 'colonial' },
  {
    rect: [404, 520, 508, 560],
    pisos: 2,
    estilo: 'colonial',
    escalera: [397, 526, 404, 552],
  },
  {
    rect: [525, 482, 667, 561],
    pisos: 2,
    estilo: 'colonial',
    escalera: [667, 504, 674, 532],
  },

  // Franja sur
  { rect: [307, 577, 380, 613], pisos: 1, estilo: 'colonial' },
  { rect: [307, 613, 400, 695], pisos: 1, estilo: 'colonial' },
  { rect: [404, 580, 483, 695], pisos: 1, estilo: 'colonial' },
  {
    rect: [511, 577, 617, 635],
    pisos: 3,
    estilo: 'colonial',
    escalera: [617, 592, 624, 620],
  },
  { rect: [452, 698, 567, 737], pisos: 2, estilo: 'colonial' },
  { rect: [872, 532, 920, 637], pisos: 1, estilo: 'colonial' },
  { rect: [782, 637, 920, 684], pisos: 1, estilo: 'colonial' },
];

function construirTechoColonial(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
  grupo: 'techo' | 'hito' = 'techo',
  alturaTecho = 2.15,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const menor = Math.min(x2 - x1, y2 - y1);
  const niveles: readonly [number, number, number, string][] = [
    [-1.6, hWall - 0.12, hWall + alturaTecho * 0.2, COLOR_TEJA_ALERO],
    [menor * 0.08, hWall + alturaTecho * 0.18, hWall + alturaTecho * 0.5, COLOR_TEJA_MEDIA],
    [menor * 0.21, hWall + alturaTecho * 0.48, hWall + alturaTecho * 0.78, COLOR_TEJA_ALTA],
    [menor * 0.34, hWall + alturaTecho * 0.76, hWall + alturaTecho, COLOR_TEJA_CUMBRERA],
  ];
  return niveles.map(([inset, base, altura, color]) =>
    polyFeature(insetRectPts(x1, y1, x2, y2, inset), { grupo, base, altura, color }),
  );
}

function construirTechoEmblematico(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas = construirTechoColonial(x1, y1, x2, y2, hWall, 'techo', 2.05);
  // Cuerpo superior elevado con hastial blanco y techo a dos aguas (fotos 3 y 5)
  const cx1 = x1 + 30;
  const cx2 = x2 - 30;
  const cy1 = y1 + 16;
  const cy2 = y2 - 16;
  piezas.push(
    polyFeature(rectPts(cx1, cy1, cx2, cy2), {
      grupo: 'techo',
      base: hWall + 1.15,
      altura: hWall + 2.85,
      color: COLOR_MURO_COLONIAL,
    }),
    // Ventanales gemelos oscuros en el frontón este (hacia el estacionamiento)
    polyFeature(rectPts(cx2 - 1, cy1 + 8, cx2 + 0.8, cy1 + 15), {
      grupo: 'techo',
      base: hWall + 1.55,
      altura: hWall + 2.55,
      color: '#1E293B',
    }),
    polyFeature(rectPts(cx2 - 1, cy2 - 15, cx2 + 0.8, cy2 - 8), {
      grupo: 'techo',
      base: hWall + 1.55,
      altura: hWall + 2.55,
      color: '#1E293B',
    }),
    ...construirTechoColonial(cx1, cy1, cx2, cy2, hWall + 2.8, 'techo', 1.55),
    // Pórtico techado de acceso hacia el estacionamiento
    ...construirTechoColonial(x2 - 8, y1 + 20, x2 + 9, y2 - 20, hWall - 0.25, 'techo', 1.45),
  );
  return piezas;
}

function construirTechoTerraza(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  return [
    polyFeature(rectPts(x1, y1, x2, y2), {
      grupo: 'techo',
      base: hWall - 0.1,
      altura: hWall + 0.45,
      color: '#EDEAE2',
    }),
    polyFeature(insetRectPts(x1, y1, x2, y2, 3), {
      grupo: 'techo',
      base: hWall + 0.1,
      altura: hWall + 0.35,
      color: '#CBD2DA',
    }),
  ];
}

function construirEntrepisos(p: Pabellon): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const [x1, y1, x2, y2] = p.rect;
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  for (let nivel = 1; nivel < p.pisos; nivel++) {
    const z = nivel * METROS_POR_PISO;
    // Alero de madera oscura + antepecho blanco del balcón (fotos 4 y 7)
    piezas.push(
      polyFeature(insetRectPts(x1, y1, x2, y2, -0.9), {
        grupo: 'entrepiso',
        base: z - 0.42,
        altura: z - 0.08,
        color: COLOR_ENTREPISO_MADERA,
      }),
      polyFeature(insetRectPts(x1, y1, x2, y2, -0.5), {
        grupo: 'entrepiso',
        base: z - 0.08,
        altura: z + 0.42,
        color: COLOR_BALCON_ESTUCO,
      }),
    );
  }
  if (p.escalera) {
    const [sx1, sy1, sx2, sy2] = p.escalera;
    const tramos = 3;
    const hMax = Math.min(2, p.pisos - 1) * METROS_POR_PISO;
    const dy = (sy2 - sy1) / tramos;
    for (let i = 0; i < tramos; i++) {
      piezas.push(
        polyFeature(rectPts(sx1, sy1 + i * dy, sx2, sy1 + (i + 1) * dy), {
          grupo: 'entrepiso',
          base: 0,
          altura: ((i + 1) / tramos) * hMax,
          color: '#A94D2C',
        }),
      );
    }
  }
  return piezas;
}

function construirMuroYPortalEntrada(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  const segmentos: readonly [number, number][] = [
    [52, 266],
    [296, 342],
    [412, 534],
  ];
  for (const [y1, y2] of segmentos) {
    piezas.push(
      polyFeature(rectPts(916, y1, 922, y2), {
        grupo: 'hito',
        base: 0,
        altura: 0.55,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(916, y1, 922, y2), {
        grupo: 'hito',
        base: 0.55,
        altura: 2.1,
        color: COLOR_MURO_COLONIAL,
      }),
      polyFeature(rectPts(915, y1, 923, y2), {
        grupo: 'hito',
        base: 2.1,
        altura: 2.6,
        color: COLOR_TEJA_MEDIA,
      }),
    );
  }

  // Pilares del portal y garita central de control (foto dron)
  const pilares: readonly [number, number][] = [
    [914, 344],
    [914, 404],
    [895, 344],
    [895, 404],
  ];
  for (const [px, py] of pilares) {
    piezas.push(
      polyFeature(rectPts(px, py, px + 6, py + 6), {
        grupo: 'hito',
        base: 0,
        altura: 0.65,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(px, py, px + 6, py + 6), {
        grupo: 'hito',
        base: 0.65,
        altura: 3.4,
        color: COLOR_MURO_COLONIAL,
      }),
    );
  }
  piezas.push(
    polyFeature(rectPts(901, 369, 914, 385), {
      grupo: 'hito',
      base: 0,
      altura: 0.6,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(901, 369, 914, 385), {
      grupo: 'hito',
      base: 0.6,
      altura: 2.75,
      color: COLOR_MURO_COLONIAL,
    }),
    ...construirTechoColonial(892, 344, 923, 410, 3.4, 'hito', 2.2),
  );
  return piezas;
}

function construirCanchaTechada(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  // Columnas estructurales laterales de la cancha techada (foto satelital)
  for (const y of [504, 545, 586, 626]) {
    piezas.push(
      polyFeature(rectPts(25, y, 29, y + 4), {
        grupo: 'hito',
        base: 0,
        altura: 5.3,
        color: '#64748B',
      }),
      polyFeature(rectPts(101, y, 105, y + 4), {
        grupo: 'hito',
        base: 0,
        altura: 5.3,
        color: '#64748B',
      }),
    );
  }
  // Cubierta abovedada metálica plateada/blanca en 5 bandas longitudinales
  const bandas: readonly [number, number, number, number, string][] = [
    [22, 108, 5.2, 6.0, '#CBD5E1'],
    [30, 100, 5.95, 6.85, '#D8E1EA'],
    [39, 91, 6.8, 7.65, '#E4ECF2'],
    [49, 81, 7.6, 8.3, '#EEF3F7'],
    [59, 71, 8.25, 8.65, '#F8FAFC'],
  ];
  for (const [bx1, bx2, base, altura, color] of bandas) {
    piezas.push(
      polyFeature(rectPts(bx1, 495, bx2, 637), {
        grupo: 'hito',
        base,
        altura,
        color,
      }),
    );
  }
  return piezas;
}

function construirMobiliarioYCarros(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  // Barandas del puente peatonal sobre el Río El Valle
  piezas.push(
    polyFeature(rectPts(156, 415, 204, 417.5), {
      grupo: 'hito',
      base: 0,
      altura: 1.05,
      color: COLOR_ENTREPISO_MADERA,
    }),
    polyFeature(rectPts(156, 434.5, 204, 437), {
      grupo: 'hito',
      base: 0,
      altura: 1.05,
      color: COLOR_ENTREPISO_MADERA,
    }),
  );

  // Mesas/bancas de madera en las plazas de gravilla (fotos 8 y 9)
  const bancas: readonly [number, number][] = [
    [400, 290],
    [422, 296],
    [486, 326],
    [504, 348],
    [486, 366],
    [294, 384],
    [320, 386],
    [348, 382],
    [306, 408],
    [338, 412],
  ];
  for (const [bx, by] of bancas) {
    piezas.push(
      polyFeature(rectPts(bx - 4.5, by - 2.4, bx + 4.5, by + 2.4), {
        grupo: 'hito',
        base: 0,
        altura: 0.85,
        color: '#5C4A3D',
      }),
    );
  }

  // Carros 3D (carrocería + cabina oscura) en ambos estacionamientos
  const carros: readonly [number, number, string][] = [
    // Estacionamiento Profesores y Personal
    [774, 366, '#E2E8F0'],
    [838, 366, '#475569'],
    [774, 402, '#9AD0C2'],
    [838, 438, '#6B82B8'],
    [774, 474, '#9E4B4B'],
    [838, 510, '#F1F5F9'],
    // Estacionamiento Estudiantes (norte y sur de la mediana de palmeras)
    [38, 208, '#64748B'],
    [74, 208, '#E2E8F0'],
    [102, 208, '#9E4B4B'],
    [52, 250, '#4E79A7'],
    [90, 250, '#CBD5E1'],
    [36, 340, '#D4A373'],
    [72, 340, '#475569'],
    [100, 380, '#F1F5F9'],
  ];
  for (const [cx, cy, color] of carros) {
    piezas.push(
      polyFeature(rectPts(cx - 11, cy - 5.5, cx + 11, cy + 5.5), {
        grupo: 'hito',
        base: 0.15,
        altura: 1.0,
        color,
      }),
      polyFeature(rectPts(cx - 6, cy - 4.4, cx + 5, cy + 4.4), {
        grupo: 'hito',
        base: 1.0,
        altura: 1.65,
        color: '#2B3746',
      }),
    );
  }
  return piezas;
}

export const GEOJSON_ARQUITECTURA: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: [
    ...PABELLONES.flatMap((p) => {
      const hWall = p.pisos * METROS_POR_PISO;
      const [x1, y1, x2, y2] = p.rect;
      const entrepisos = construirEntrepisos(p);
      const techo =
        p.estilo === 'emblematico'
          ? construirTechoEmblematico(x1, y1, x2, y2, hWall)
          : p.estilo === 'terraza'
            ? construirTechoTerraza(x1, y1, x2, y2, hWall)
            : construirTechoColonial(x1, y1, x2, y2, hWall);
      return [...entrepisos, ...techo];
    }),
    ...construirMuroYPortalEntrada(),
    ...construirCanchaTechada(),
    ...construirMobiliarioYCarros(),
  ],
};

// ── 3. Árboles tropicales y palmeras 3D ────────────────────────────────
type TipoArbol = 'frondoso' | 'palmera';

const ARBOLES_DATA: readonly [number, number, number, TipoArbol][] = [
  // Corredor boscoso del Río El Valle (lado oeste y este del cauce)
  [130, 32, 14, 'frondoso'],
  [144, 86, 13, 'frondoso'],
  [126, 142, 14, 'frondoso'],
  [184, 52, 13, 'frondoso'],
  [192, 128, 12, 'frondoso'],
  [142, 206, 13, 'frondoso'],
  [196, 208, 13, 'frondoso'],
  [136, 274, 14, 'frondoso'],
  [196, 294, 13, 'frondoso'],
  [142, 348, 13, 'frondoso'],
  [198, 366, 13, 'frondoso'],
  [138, 456, 13, 'frondoso'],
  [216, 464, 14, 'frondoso'],
  [222, 540, 14, 'frondoso'],
  [234, 614, 14, 'frondoso'],
  [264, 682, 15, 'frondoso'],
  [124, 682, 14, 'frondoso'],
  [172, 704, 13, 'frondoso'],
  [214, 692, 13, 'frondoso'],
  [54, 680, 14, 'frondoso'],
  // Mediana de palmeras en Estacionamiento Estudiantes (foto satelital)
  [28, 278, 10, 'palmera'],
  [48, 278, 10, 'palmera'],
  [68, 278, 10, 'palmera'],
  [88, 278, 10, 'palmera'],
  [106, 278, 10, 'palmera'],
  // Palmeras y sombra frente al pabellón emblemático y entrada (foto dron)
  [688, 336, 11, 'palmera'],
  [696, 364, 10, 'palmera'],
  [686, 404, 11, 'palmera'],
  [696, 444, 11, 'palmera'],
  [688, 492, 12, 'frondoso'],
  [696, 536, 11, 'palmera'],
  [896, 474, 10, 'palmera'],
  [850, 594, 12, 'frondoso'],
  // Árbol icónico en la isleta de la Entrada Principal (foto dron)
  [928, 378, 9, 'frondoso'],
  // Árboles de mango y palmeras en plazas y patios internos (fotos 8, 9 y 10)
  [318, 82, 12, 'frondoso'],
  [358, 80, 10, 'palmera'],
  [414, 294, 10, 'palmera'],
  [440, 292, 9, 'frondoso'],
  [490, 336, 11, 'frondoso'],
  [490, 372, 10, 'palmera'],
  [622, 28, 12, 'frondoso'],
  [664, 30, 12, 'frondoso'],
  [610, 274, 11, 'frondoso'],
  [654, 274, 10, 'palmera'],
  [352, 422, 12, 'frondoso'],
  [286, 428, 10, 'palmera'],
  [634, 654, 12, 'frondoso'],
  [735, 658, 12, 'frondoso'],
];

export const GEOJSON_ARBOLES: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: ARBOLES_DATA.map(([x, y, radio, tipo], idx) => ({
    type: 'Feature',
    id: `arbol-${idx}`,
    properties: { radio, tipo },
    geometry: {
      type: 'Point',
      coordinates: plantaAGeo(x, y),
    },
  })),
};

export const GEOJSON_ARBOLES_3D: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: ARBOLES_DATA.flatMap(([x, y, radio, tipo], idx) => {
    const fase = (idx * 0.87) % (Math.PI * 2);
    if (tipo === 'palmera') {
      return [
        // Tronco esbelto alto
        polyFeature(poligonoRegular(x, y, 1.5, 6), {
          base: 0,
          altura: 6.4,
          color: '#7E644E',
        }),
        // Corona de palmas inferior
        polyFeature(estrellaPalmera(x, y, radio * 0.95, radio * 0.42, 7, fase), {
          base: 5.9,
          altura: 7.0,
          color: '#3F8643',
        }),
        // Corona superior soleada
        polyFeature(
          estrellaPalmera(x - 0.8, y - 0.8, radio * 0.68, radio * 0.3, 7, fase + 0.45),
          {
            base: 6.9,
            altura: 7.8,
            color: '#65B254',
          },
        ),
      ];
    }
    // Árbol frondoso tropical (mango / samán)
    const tonoOscuro = idx % 2 === 0 ? '#2E6E3A' : '#357840';
    const tonoClaro = idx % 2 === 0 ? '#509B4B' : '#5EA853';
    return [
      polyFeature(poligonoRegular(x, y, 2.2, 6), {
        base: 0,
        altura: 2.7,
        color: '#6B4D3B',
      }),
      polyFeature(poligonoRegular(x, y, radio * 0.92, 8, fase), {
        base: 2.4,
        altura: 5.5,
        color: tonoOscuro,
      }),
      polyFeature(poligonoRegular(x - 1.2, y - 1.2, radio * 0.64, 8, fase + 0.35), {
        base: 5.3,
        altura: 7.4,
        color: tonoClaro,
      }),
    ];
  }),
};

// ── 4. Sombras proyectadas suaves en el suelo ──────────────────────────
export const GEOJSON_SOMBRAS: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: [
    ...PABELLONES.map((p) => {
      const [x1, y1, x2, y2] = p.rect;
      const desplazamiento = 4 + p.pisos * 3.2;
      return polyFeature(desplazarPts(rectPts(x1, y1, x2, y2), desplazamiento, desplazamiento * 0.8), {
        clase: 'sombra-edificio',
      });
    }),
    // Sombra de la cancha techada
    polyFeature(desplazarPts(rectPts(22, 495, 108, 637), 9, 7), { clase: 'sombra-edificio' }),
    // Sombras de árboles
    ...ARBOLES_DATA.map(([x, y, radio]) =>
      polyFeature(poligonoRegular(x + 5, y + 4, radio * 0.85, 8), { clase: 'sombra-arbol' }),
    ),
  ],
};

// ── 5. Zonas planas tocables (Canchas y ambos Estacionamientos) ────────
export const GEOJSON_ZONAS_PLANAS: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: LUGARES.filter((l) => l.pisos === 0).map((lugar) =>
    polyFeature(
      lugar.poligono,
      {
        id: lugar.id,
        nombre: lugar.nombre,
        tipo: lugar.tipo,
        color: COLOR_EDIFICIO_3D[lugar.tipo],
        colorReal: COLOR_SUPERFICIE_ZONA[lugar.id] ?? COLOR_EDIFICIO_3D[lugar.tipo],
      },
      lugar.id,
    ),
  ),
};

// ── 6. Edificios extruidos en 3D (muro tocable por espacio/aula) ───────
export const GEOJSON_EDIFICIOS: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: LUGARES.filter((l) => (l.pisos ?? 1) >= 1).map((lugar) =>
    polyFeature(
      lugar.poligono,
      {
        id: lugar.id,
        nombre: lugar.nombre,
        rotulo: lugar.rotulo ?? lugar.nombre,
        tipo: lugar.tipo,
        pisos: lugar.pisos ?? 1,
        altura: alturaMetros(lugar),
        base: 0,
        color: COLOR_EDIFICIO_3D[lugar.tipo],
      },
      lugar.id,
    ),
  ),
};

// ── 7. Etiquetas jerárquicas sin abreviaturas crípticas ────────────────
/** Tier 1 (≤ 10 referentes macro visibles desde vista general, incluye Entrada). */
const IDS_TIER_1 = new Set([
  'biblioteca',
  'aula-abierta',
  'a-30-39',
  'a-01-04',
  'cafetin-sur',
  'canchas',
  'estacionamiento',
  'estacionamiento-estudiantes',
  'administracion',
]);

const IDS_TIER_2 = new Set([
  'aula-extension',
  'sala-conferencias-2',
  'bienestar-estudiantil',
  'control-estudios',
  'postgrado',
  'contabilidad',
  'caja',
  'centro-copiado',
  'comedor',
  'rectorado',
  'centro-idiomas',
  'sala-juicios',
  'vicerrectorado-academico',
  'recursos-humanos',
  'secretaria-general',
  'decanato-derecho',
  'consejo-superior',
  'ceu',
  'servicios-generales',
  'lab-1',
  'lab-2',
  'lab-3',
  'lab-4',
  'lab-5-6',
  'salon-dibujo',
  'sala-conferencias-1',
]);

const ETIQUETA_CLARA: Readonly<Record<string, string>> = {
  'sala-conferencias-2': 'Sala Conf. 2',
  'bienestar-estudiantil': 'Bienestar\nEstudiantil',
  'control-estudios': 'Control de\nEstudios',
  'servicio-comunitario': 'Servicio\nComunitario',
  'centro-idiomas': 'Centro de\nIdiomas',
  'centro-copiado': 'Centro de\nCopiado',
  'sala-juicios': 'Sala de\nJuicios',
  'salon-dibujo': 'Salón de\nDibujo',
  'sala-conferencias-1': 'Sala Conf. 1',
  'vicerrectorado-academico': 'Vicerrectorado\nAcadémico',
  'decanato-estudios-generales': 'Decanato de\nEstudios Gen.',
  'decanato-ingenieria': 'Decanato de\nIngeniería',
  'vicerrectorado-extension': 'Vicerrectorado\nExtensión',
  'decanato-humanidades': 'Decanato de\nHumanidades',
  'recursos-humanos': 'Recursos\nHumanos',
  'secretaria-general': 'Secretaría\nGeneral',
  'decanato-derecho': 'Decanato de\nDerecho',
  'servicios-generales': 'Servicios\nGenerales',
  estacionamiento: 'Estac.\nProfesores',
  'estacionamiento-estudiantes': 'Estac.\nEstudiantes',
  'a-21': 'A-21',
};

export function etiquetaMapaDe(lugar: Lugar): string {
  return ETIQUETA_CLARA[lugar.id] ?? lugar.nombre;
}

export function tierDeLugar(lugar: Lugar): 1 | 2 | 3 {
  if (IDS_TIER_1.has(lugar.id)) return 1;
  if (IDS_TIER_2.has(lugar.id)) return 2;
  return 3;
}

export const GEOJSON_ETIQUETAS: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      id: '__entrada__',
      properties: {
        id: '__entrada__',
        tipo: 'ENTRADA',
        tier: 1,
        etiqueta: 'Entrada\nprincipal',
        referente: true,
      },
      geometry: {
        type: 'Point',
        coordinates: plantaAGeo(908, 377),
      },
    },
    ...LUGARES.map((lugar) => ({
      type: 'Feature' as const,
      id: lugar.id,
      properties: {
        id: lugar.id,
        tipo: lugar.tipo,
        tier: tierDeLugar(lugar),
        etiqueta: etiquetaMapaDe(lugar),
        referente: Boolean(lugar.referente),
      },
      geometry: {
        type: 'Point' as const,
        coordinates: centroGeoDe(lugar),
      },
    })),
  ],
};
