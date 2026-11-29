import type * as GeoJSON from 'geojson';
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
export const COLOR_TEJA_ALERO = '#B24B28';
export const COLOR_TEJA_MEDIA = '#C55B35';
export const COLOR_TEJA_ALTA = '#D26B44';
export const COLOR_TEJA_CUMBRERA = '#963B1D';

/** Jerarquía tonal: teja más calma para bloques comunes y más viva para hitos. */
const PALETA_TEJA_SEC: readonly [string, string, string, string] = [
  '#A6583B',
  '#B66748',
  '#C17556',
  '#8F482F',
];
const PALETA_TEJA_HITO: readonly [string, string, string, string] = [
  COLOR_TEJA_ALERO,
  COLOR_TEJA_MEDIA,
  COLOR_TEJA_ALTA,
  COLOR_TEJA_CUMBRERA,
];

/** Materiales arquitectónicos y urbanos específicos del campus. */
export const COLOR_GRAVILLA = '#DCD9CF';
export const COLOR_LOSA_ROJA = '#BD5445';
export const COLOR_LOSA_OSCURA = '#4B525A';
export const COLOR_PARAPETO = '#F4F1E8';
export const COLOR_EQUIPO_AC = '#D7DCE2';
export const COLOR_MADERA_OSCURA = '#2B2420';
export const COLOR_VIDRIO_OSCURO = '#1E293B';
export const COLOR_CAICO = '#B35840';
export const COLOR_PUNTO_ENCUENTRO = '#A8443C';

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
  estacionamiento: COLOR_GRAVILLA,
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
  [315, 820],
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
  for (let y = 356; y <= 406; y += 10) {
    franjas.push(polyFeature(rectPts(942, y, 962, y + 5), { clase: 'paso-peatonal' }));
  }
  return franjas;
}

/** Franjas transversales rojas de dilatación en la caminería de Caja. */
function construirJuntasCamineriaCaja(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const juntas: GeoJSON.Feature<GeoJSON.Polygon>[] = [
    polyFeature(rectPts(712, 292.5, 890, 294), { clase: 'junta-roja' }),
  ];
  for (let x = 720; x <= 884; x += 26) {
    juntas.push(polyFeature(rectPts(x, 276, x + 1.6, 293.5), { clase: 'junta-roja' }));
  }
  return juntas;
}

export const GEOJSON_ENTORNO: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    // Terreno general del campus (abarca estacionamiento oeste → avenida este)
    polyFeature(rectPts(-8, -10, 926, 820), { clase: 'terreno' }),
    // Corredor boscoso del Río El Valle y jardines frondosos
    polyFeature(ribbonPts(QUEBRADA, 42), { clase: 'bosque' }),
    polyFeature(rectPts(126, 14, 244, 468), { clase: 'cesped' }),
    polyFeature(rectPts(672, 294, 914, 628), { clase: 'cesped' }),
    // Gravilla continua del Estacionamiento Profesores hasta caminería de Caja y portal
    polyFeature(rectPts(712, 294, 896, 560), { clase: 'gravilla-estacionamiento' }),
    polyFeature(rectPts(12, 436, 248, 796), { clase: 'bosque' }),
    // Vialidad principal (Av. Concepción Mariño al este) y acceso oeste
    polyFeature(rectPts(-26, 254, 12, 302), { clase: 'acceso-tierra' }),
    polyFeature(rectPts(922, -10, 932, 820), { clase: 'acera' }),
    polyFeature(rectPts(932, -10, 998, 820), { clase: 'avenida' }),
    polyFeature(rectPts(878, 338, 932, 416), { clase: 'avenida' }),
    // Bahías de parada de autobús en la Av. Concepción Mariño (foto dron)
    polyFeature(rectPts(924, 266, 944, 326), { clase: 'bahia-bus' }),
    polyFeature(rectPts(920, 424, 934, 514), { clase: 'bahia-bus' }),
    // Isleta triangular amarilla al norte del acceso e isleta del árbol al sur (foto dron)
    polyFeature(
      [
        [934, 336],
        [954, 350],
        [934, 362],
      ],
      { clase: 'isleta-triangulo' },
    ),
    polyFeature(rectPts(926, 396, 944, 418), { clase: 'isleta-amarilla' }),
    ...construirRayadoPeatonal(),
    // Río El Valle (orilla vegetal, cauce y agua)
    polyFeature(ribbonPts(QUEBRADA, 14), { clase: 'quebrada-orilla' }),
    polyFeature(ribbonPts(QUEBRADA, 7.5), { clase: 'quebrada' }),
    // Caminerías peatonales, corredor de caico en Caja, puente y plazas
    ...CAMINERIAS.map(([x1, y1, x2, y2]) =>
      polyFeature(rectPts(x1, y1, x2, y2), { clase: 'camineria' }),
    ),
    polyFeature(rectPts(768, 262, 852, 275), { clase: 'porche-caico' }),
    ...construirJuntasCamineriaCaja(),
    polyFeature(rectPts(156, 416, 204, 436), { clase: 'puente' }),
    ...PLAZAS_GRAVILLA.map(([x1, y1, x2, y2]) =>
      polyFeature(rectPts(x1, y1, x2, y2), { clase: 'plaza' }),
    ),
    // Mediana verde con palmeras dentro del Estacionamiento Estudiantes
    polyFeature(rectPts(18, 270, 112, 286), { clase: 'mediana-verde' }),
    // Suelo interior de la Cancha Techada (junto a la cancha abierta)
    polyFeature(rectPts(26, 500, 104, 632), { clase: 'cancha-techada-suelo' }),
    // Puestos azules de movilidad reducida y paso peatonal central frente al acceso (foto dron)
    polyFeature(rectPts(716, 356, 742, 376), { clase: 'puesto-azul' }),
    polyFeature(rectPts(716, 392, 742, 412), { clase: 'puesto-azul' }),
    polyFeature(rectPts(704, 378, 744, 390), { clase: 'escalera-acceso' }),
    // Punto de encuentro (cuadro rojo + cruz blanca, fotos 2, 3 y 4)
    polyFeature(rectPts(852, 298, 876, 320), { clase: 'punto-encuentro' }),
    polyFeature(rectPts(862, 303, 866, 315), { clase: 'cruz-blanca' }),
    polyFeature(rectPts(858, 307, 870, 311), { clase: 'cruz-blanca' }),
    // Línea vial central de la Av. Concepción Mariño y demarcaciones de entrada/parada
    lineFeature(
      [
        [965, -4],
        [965, 750],
      ],
      { clase: 'linea-vial' },
    ),
    lineFeature(
      [
        [925, 268],
        [925, 324],
      ],
      { clase: 'marca-amarilla' },
    ),
    lineFeature(
      [
        [921, 426],
        [921, 512],
      ],
      { clase: 'marca-amarilla' },
    ),
    lineFeature(
      [
        [894, 377],
        [940, 377],
      ],
      { clase: 'marca-blanca' },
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
type EstiloTecho =
  | 'colonial'
  | 'colonial-hito'
  | 'administracion'
  | 'caja'
  | 'seguridad'
  | 'ceu'
  | 'servicios-generales'
  | 'emblematico'
  | 'terraza';

interface Pabellon {
  rect: readonly [number, number, number, number];
  pisos: 1 | 2 | 3;
  estilo: EstiloTecho;
  /** Lado opcional donde se adosa una escalera exterior de ladrillo. */
  escalera?: readonly [number, number, number, number];
  alero?: AlerosTecho;
}

interface AlerosTecho {
  n?: number;
  s?: number;
  e?: number;
  o?: number;
}

const PABELLONES: readonly Pabellon[] = [
  // Franja norte
  { rect: [250, 11, 366, 60], pisos: 2, estilo: 'colonial' },
  { rect: [209, 70, 248, 106], pisos: 1, estilo: 'colonial' },
  { rect: [411, 10, 530, 96], pisos: 3, estilo: 'colonial' },
  { rect: [530, 72, 598, 96], pisos: 1, estilo: 'colonial' },
  { rect: [703, 50, 888, 102], pisos: 1, estilo: 'colonial-hito' },

  // Bloques centrales
  { rect: [274, 124, 390, 212], pisos: 1, estilo: 'colonial' },
  { rect: [310, 168, 352, 212], pisos: 2, estilo: 'colonial' },
  { rect: [411, 117, 458, 212], pisos: 1, estilo: 'colonial' },
  { rect: [458, 117, 519, 167], pisos: 1, estilo: 'colonial' },
  { rect: [519, 117, 566, 212], pisos: 1, estilo: 'colonial' },
  { rect: [588, 106, 683, 175], pisos: 1, estilo: 'colonial' },
  { rect: [588, 175, 626, 248], pisos: 1, estilo: 'colonial' },
  { rect: [642, 175, 683, 248], pisos: 1, estilo: 'colonial' },
  // Contabilidad (teja dos aguas) + Administración (techo plano gris con parapeto y A/C, foto 4)
  { rect: [703, 106, 805, 186], pisos: 1, estilo: 'colonial-hito', alero: { e: 0 } },
  { rect: [805, 106, 888, 186], pisos: 1, estilo: 'administracion' },
  // Caja (galería colonial + extensión roja) + Seguridad (terraza roja + dos aguas sur, foto 4)
  { rect: [768, 191, 852, 272], pisos: 1, estilo: 'caja' },
  { rect: [852, 191, 888, 272], pisos: 1, estilo: 'seguridad' },

  // Biblioteca, Idiomas y Servicio Comunitario (1 piso) + Rectorado/Uniradio (2 pisos)
  {
    rect: [272, 232, 380, 361],
    pisos: 1,
    estilo: 'colonial',
  },
  {
    rect: [412, 232, 452, 272],
    pisos: 2,
    estilo: 'colonial',
    escalera: [452, 234, 459, 266],
  },
  { rect: [380, 318, 452, 361], pisos: 1, estilo: 'colonial' },

  // Copiado y Aula Abierta
  { rect: [475, 232, 566, 297], pisos: 1, estilo: 'colonial' },
  { rect: [526, 314, 632, 380], pisos: 1, estilo: 'colonial' },

  // Bloques sur-centro
  { rect: [404, 399, 508, 466], pisos: 1, estilo: 'colonial' },
  // Pabellón emblemático con doble techo a dos aguas (Sala de Juicios, A-15..17, Labs 1-2)
  { rect: [525, 400, 667, 466], pisos: 1, estilo: 'emblematico' },
  { rect: [264, 455, 386, 559], pisos: 1, estilo: 'colonial' },
  { rect: [404, 482, 508, 560], pisos: 1, estilo: 'colonial' },
  { rect: [525, 482, 625, 536], pisos: 2, estilo: 'colonial' },
  { rect: [525, 536, 553, 561], pisos: 1, estilo: 'colonial' },
  { rect: [625, 482, 667, 561], pisos: 1, estilo: 'colonial' },

  // Franja sur
  { rect: [343, 627, 416, 663], pisos: 2, estilo: 'colonial' },
  { rect: [343, 663, 436, 700], pisos: 1, estilo: 'colonial' },
  { rect: [440, 630, 484, 700], pisos: 1, estilo: 'colonial' },
  {
    rect: [511, 589, 617, 647],
    pisos: 3,
    estilo: 'colonial',
    escalera: [617, 604, 624, 632],
  },
  { rect: [394, 740, 509, 779], pisos: 2, estilo: 'colonial' },
  { rect: [872, 532, 920, 637], pisos: 1, estilo: 'ceu' },
  { rect: [782, 637, 920, 684], pisos: 1, estilo: 'servicios-generales' },
];

function construirTechoDosAguas(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
  opciones: {
    eje?: 'x' | 'y';
    alero?: AlerosTecho;
    alturaTecho?: number;
    grupo?: 'techo' | 'hito';
    paleta?: readonly [string, string, string, string];
    hastiales?: boolean;
  } = {},
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const eje = opciones.eje ?? (x2 - x1 >= y2 - y1 ? 'x' : 'y');
  const alero = {
    n: opciones.alero?.n ?? 1.2,
    s: opciones.alero?.s ?? 1.2,
    e: opciones.alero?.e ?? 1.2,
    o: opciones.alero?.o ?? 1.2,
  };
  const rx1 = x1 - alero.o;
  const rx2 = x2 + alero.e;
  const ry1 = y1 - alero.n;
  const ry2 = y2 + alero.s;
  const alturaTecho = opciones.alturaTecho ?? 2.1;
  const grupo = opciones.grupo ?? 'techo';
  const paleta = opciones.paleta ?? PALETA_TEJA_SEC;
  const half = (eje === 'x' ? ry2 - ry1 : rx2 - rx1) / 2;

  const bandas: readonly [number, number, number, string][] = [
    [0, -0.12, 0.18, paleta[0]],
    [0.18, 0.16, 0.42, paleta[1]],
    [0.38, 0.4, 0.68, paleta[1]],
    [0.58, 0.66, 0.88, paleta[2]],
    [0.78, 0.86, 1.0, paleta[3]],
  ];

  const piezas = bandas.map(([frac, bFrac, aFrac, color]) => {
    const inset = Math.min(frac * half, half - 0.8);
    const pts =
      eje === 'x'
        ? rectPts(rx1, ry1 + inset, rx2, ry2 - inset)
        : rectPts(rx1 + inset, ry1, rx2 - inset, ry2);
    const base = bFrac < 0 ? hWall + bFrac : hWall + alturaTecho * bFrac;
    const altura = hWall + alturaTecho * aFrac;
    return polyFeature(pts, { grupo, base, altura, color });
  });

  if (opciones.hastiales) {
    const pasosHastial: readonly [number, number, number][] = [
      [0.22, -0.05, 0.44],
      [0.52, 0.4, 0.78],
    ];
    for (const [frac, bFrac, aFrac] of pasosHastial) {
      const inset = Math.min(frac * half, half - 1.0);
      const base = bFrac < 0 ? hWall + bFrac : hWall + alturaTecho * bFrac;
      const altura = hWall + alturaTecho * aFrac;
      if (eje === 'x') {
        if (alero.o > 0) {
          piezas.push(
            polyFeature(rectPts(x1 - 0.3, ry1 + inset, x1 + 1.2, ry2 - inset), {
              grupo,
              base,
              altura,
              color: COLOR_MURO_COLONIAL,
            }),
          );
        }
        if (alero.e > 0) {
          piezas.push(
            polyFeature(rectPts(x2 - 1.2, ry1 + inset, x2 + 0.3, ry2 - inset), {
              grupo,
              base,
              altura,
              color: COLOR_MURO_COLONIAL,
            }),
          );
        }
      } else {
        if (alero.n > 0) {
          piezas.push(
            polyFeature(rectPts(rx1 + inset, y1 - 0.3, rx2 - inset, y1 + 1.2), {
              grupo,
              base,
              altura,
              color: COLOR_MURO_COLONIAL,
            }),
          );
        }
        if (alero.s > 0) {
          piezas.push(
            polyFeature(rectPts(rx1 + inset, y2 - 1.2, rx2 - inset, y2 + 0.3), {
              grupo,
              base,
              altura,
              color: COLOR_MURO_COLONIAL,
            }),
          );
        }
      }
    }
  }

  return piezas;
}

function construirTechoUnAgua(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
  hacia: 'N' | 'S' | 'E' | 'O',
  opciones: {
    alero?: AlerosTecho;
    alturaTecho?: number;
    grupo?: 'techo' | 'hito';
    paleta?: readonly [string, string, string, string];
  } = {},
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const alero = {
    n: opciones.alero?.n ?? 1.0,
    s: opciones.alero?.s ?? 1.0,
    e: opciones.alero?.e ?? 1.0,
    o: opciones.alero?.o ?? 1.0,
  };
  const rx1 = x1 - alero.o;
  const rx2 = x2 + alero.e;
  const ry1 = y1 - alero.n;
  const ry2 = y2 + alero.s;
  const w = rx2 - rx1;
  const h = ry2 - ry1;
  const alturaTecho = opciones.alturaTecho ?? 1.5;
  const grupo = opciones.grupo ?? 'techo';
  const paleta = opciones.paleta ?? PALETA_TEJA_HITO;

  const franjas: readonly [number, number, number, string][] = [
    [0, -0.08, 0.28, paleta[0]],
    [0.25, 0.25, 0.54, paleta[1]],
    [0.5, 0.5, 0.78, paleta[2]],
    [0.75, 0.75, 1.0, paleta[3]],
  ];

  return franjas.map(([frac, bFrac, aFrac, color]) => {
    const pts =
      hacia === 'O'
        ? rectPts(rx1 + frac * w, ry1, rx2, ry2)
        : hacia === 'E'
          ? rectPts(rx1, ry1, rx2 - frac * w, ry2)
          : hacia === 'N'
            ? rectPts(rx1, ry1 + frac * h, rx2, ry2)
            : rectPts(rx1, ry1, rx2, ry2 - frac * h);
    const base = bFrac < 0 ? hWall + bFrac : hWall + alturaTecho * bFrac;
    const altura = hWall + alturaTecho * aFrac;
    return polyFeature(pts, { grupo, base, altura, color });
  });
}

function construirTechoPlano(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
  opciones: {
    colorLosa?: string;
    equiposAC?: readonly [number, number, number, number, number][];
    grupo?: 'techo' | 'hito';
  } = {},
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const grupo = opciones.grupo ?? 'techo';
  const colorLosa = opciones.colorLosa ?? COLOR_LOSA_OSCURA;
  const grosor = 2.2;
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [
    polyFeature(rectPts(x1 + 0.5, y1 + 0.5, x2 - 0.5, y2 - 0.5), {
      grupo,
      base: hWall - 0.05,
      altura: hWall + 0.18,
      color: colorLosa,
    }),
    polyFeature(rectPts(x1, y1, x2, y1 + grosor), {
      grupo,
      base: hWall - 0.05,
      altura: hWall + 0.72,
      color: COLOR_PARAPETO,
    }),
    polyFeature(rectPts(x1, y2 - grosor, x2, y2), {
      grupo,
      base: hWall - 0.05,
      altura: hWall + 0.72,
      color: COLOR_PARAPETO,
    }),
    polyFeature(rectPts(x1, y1 + grosor, x1 + grosor, y2 - grosor), {
      grupo,
      base: hWall - 0.05,
      altura: hWall + 0.72,
      color: COLOR_PARAPETO,
    }),
    polyFeature(rectPts(x2 - grosor, y1 + grosor, x2, y2 - grosor), {
      grupo,
      base: hWall - 0.05,
      altura: hWall + 0.72,
      color: COLOR_PARAPETO,
    }),
  ];

  for (const [cx, cy, w, d, h] of opciones.equiposAC ?? []) {
    piezas.push(
      polyFeature(rectPts(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2), {
        grupo,
        base: hWall + 0.16,
        altura: hWall + 0.16 + h,
        color: COLOR_EQUIPO_AC,
      }),
      polyFeature(rectPts(cx - w * 0.35, cy - d * 0.35, cx + w * 0.35, cy + d * 0.35), {
        grupo,
        base: hWall + 0.16 + h,
        altura: hWall + 0.22 + h,
        color: '#B8C1CC',
      }),
    );
  }
  return piezas;
}

function construirTechoColonial(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
  grupo: 'techo' | 'hito' = 'techo',
  alturaTecho = 2.1,
  paleta: readonly [string, string, string, string] = PALETA_TEJA_SEC,
  alero?: AlerosTecho,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  return construirTechoDosAguas(x1, y1, x2, y2, hWall, {
    grupo,
    alturaTecho,
    paleta,
    alero,
  });
}

function construirAdministracion(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  return [
    ...construirTechoPlano(x1, y1, x2, y2, hWall, {
      colorLosa: COLOR_LOSA_OSCURA,
      equiposAC: [
        [828, 128, 8, 7, 0.85],
        [860, 128, 6, 6, 0.75],
        [834, 160, 7, 6, 0.75],
        [866, 162, 5, 5, 0.7],
      ],
    }),
    // Ventanales oscuros modernos en fachadas este y sur
    polyFeature(rectPts(x2 - 0.2, 116, x2 + 1.1, 144), {
      grupo: 'entrepiso',
      base: 1.4,
      altura: 3.1,
      color: COLOR_VIDRIO_OSCURO,
    }),
    polyFeature(rectPts(x2 - 0.2, 152, x2 + 1.1, 176), {
      grupo: 'entrepiso',
      base: 1.4,
      altura: 3.1,
      color: COLOR_VIDRIO_OSCURO,
    }),
    polyFeature(rectPts(816, y2 - 0.2, 844, y2 + 1.1), {
      grupo: 'entrepiso',
      base: 1.4,
      altura: 3.1,
      color: COLOR_VIDRIO_OSCURO,
    }),
    polyFeature(rectPts(852, y2 - 0.2, 878, y2 + 1.1), {
      grupo: 'entrepiso',
      base: 1.4,
      altura: 3.1,
      color: COLOR_VIDRIO_OSCURO,
    }),
  ];
}

function construirCaja(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [
    ...construirTechoDosAguas(x1, y1, 834, y2, hWall, {
      eje: 'x',
      alero: { n: 1.2, s: 3.0, e: 0, o: 1.2 },
      alturaTecho: 2.2,
      paleta: PALETA_TEJA_HITO,
      hastiales: true,
    }),
    ...construirTechoPlano(834, y1, x2, y2 - 2, hWall, {
      colorLosa: COLOR_LOSA_ROJA,
      equiposAC: [
        [843, 212, 5, 5, 0.75],
        [843, 244, 5, 5, 0.75],
      ],
    }),
    // Murete bajo azul UNIMAR de la galería frontal sur (fotos 2 y 3)
    polyFeature(rectPts(770, y2 + 0.2, 850, y2 + 2.5), {
      grupo: 'entrepiso',
      base: 0,
      altura: 0.9,
      color: COLOR_ZOCALO_UNIMAR,
    }),
  ];

  // Columnas oscuras con pedestal azul del corredor de Caja
  for (const cx of [774, 792, 810, 828, 846]) {
    piezas.push(
      polyFeature(rectPts(cx - 1.4, y2 + 0.1, cx + 1.4, y2 + 2.7), {
        grupo: 'entrepiso',
        base: 0,
        altura: 0.95,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(cx - 1.1, y2 + 0.2, cx + 1.1, y2 + 2.4), {
        grupo: 'entrepiso',
        base: 0.95,
        altura: 3.9,
        color: COLOR_MADERA_OSCURA,
      }),
    );
  }

  // Ventanillas y puertas oscuras en la fachada sur de Caja
  for (const wx of [778, 796, 816, 836]) {
    piezas.push(
      polyFeature(rectPts(wx, y2 - 0.2, wx + 8, y2 + 0.7), {
        grupo: 'entrepiso',
        base: 1.3,
        altura: 3.1,
        color: COLOR_VIDRIO_OSCURO,
      }),
    );
  }
  return piezas;
}

function construirSeguridad(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  return [
    ...construirTechoPlano(x1, y1, x2, 224, hWall, {
      colorLosa: COLOR_LOSA_ROJA,
      equiposAC: [[870, 207, 6, 5, 0.8]],
    }),
    ...construirTechoDosAguas(x1, 224, x2, y2, hWall, {
      eje: 'y',
      alero: { n: 0, s: 1.4, e: 1.2, o: 0 },
      alturaTecho: 1.9,
      paleta: PALETA_TEJA_HITO,
      hastiales: true,
    }),
    // Viga de madera oscura bajo el alero sur y este
    polyFeature(rectPts(x1, y2 - 0.2, x2 + 1.2, y2 + 1.4), {
      grupo: 'techo',
      base: hWall - 0.35,
      altura: hWall - 0.05,
      color: COLOR_MADERA_OSCURA,
    }),
  ];
}

function construirCeu(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas = construirTechoUnAgua(x1, y1, x2, y2, hWall, 'O', {
    alero: { n: 1.0, s: 1.0, e: 0.6, o: 2.2 },
    alturaTecho: 1.55,
    paleta: PALETA_TEJA_HITO,
  });
  for (const cy of [540, 562, 584, 606, 628]) {
    piezas.push(
      polyFeature(rectPts(x1 - 2.0, cy - 1.2, x1 + 0.2, cy + 1.2), {
        grupo: 'entrepiso',
        base: 0,
        altura: 0.9,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(x1 - 1.7, cy - 0.9, x1, cy + 0.9), {
        grupo: 'entrepiso',
        base: 0.9,
        altura: 3.9,
        color: COLOR_MADERA_OSCURA,
      }),
    );
  }
  for (const wy of [546, 574, 604]) {
    piezas.push(
      polyFeature(rectPts(x1 - 0.6, wy, x1 + 0.2, wy + 12), {
        grupo: 'entrepiso',
        base: 1.2,
        altura: 2.9,
        color: COLOR_VIDRIO_OSCURO,
      }),
    );
  }
  return piezas;
}

function construirServiciosGenerales(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  hWall: number,
): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const piezas = construirTechoUnAgua(x1, y1, x2, y2, hWall, 'S', {
    alero: { n: 1.2, s: 0.8, e: 0.8, o: 0.8 },
    alturaTecho: 0.75,
    paleta: PALETA_TEJA_SEC,
  });
  for (const dx of [798, 834, 872]) {
    piezas.push(
      polyFeature(rectPts(dx, y1 - 0.8, dx + 14, y1 + 0.2), {
        grupo: 'entrepiso',
        base: 0.1,
        altura: 2.8,
        color: COLOR_VIDRIO_OSCURO,
      }),
    );
  }
  return piezas;
}

function construirFachadaSector1(p: Pabellon): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const [x1, y1, x2, y2] = p.rect;
  const piezas: GeoJSON.Feature<GeoJSON.Polygon>[] = [];
  if (x1 === 703 && y1 === 50) {
    // Postgrado y Simarca: ventanas en fachadas este y sur
    piezas.push(
      polyFeature(rectPts(x2 - 0.2, 62, x2 + 0.8, 90), {
        grupo: 'entrepiso',
        base: 1.3,
        altura: 2.8,
        color: COLOR_VIDRIO_OSCURO,
      }),
      polyFeature(rectPts(722, y2 - 0.2, 774, y2 + 0.8), {
        grupo: 'entrepiso',
        base: 1.3,
        altura: 2.8,
        color: COLOR_VIDRIO_OSCURO,
      }),
      polyFeature(rectPts(814, y2 - 0.2, 868, y2 + 0.8), {
        grupo: 'entrepiso',
        base: 1.3,
        altura: 2.8,
        color: COLOR_VIDRIO_OSCURO,
      }),
    );
  } else if (x1 === 703 && y1 === 106) {
    // Contabilidad: puertas/ventanas sur
    piezas.push(
      polyFeature(rectPts(724, y2 - 0.2, 782, y2 + 0.8), {
        grupo: 'entrepiso',
        base: 1.3,
        altura: 2.8,
        color: COLOR_VIDRIO_OSCURO,
      }),
    );
  }
  return piezas;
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

  // 1. Muro perimetral norte (y: 52..334, zócalo azul + muro blanco + remate azul + postes)
  piezas.push(
    polyFeature(rectPts(916, 52, 921, 334), {
      grupo: 'hito',
      base: 0,
      altura: 0.55,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(916, 52, 921, 334), {
      grupo: 'hito',
      base: 0.55,
      altura: 1.85,
      color: COLOR_MURO_COLONIAL,
    }),
    polyFeature(rectPts(915.5, 52, 921.5, 334), {
      grupo: 'hito',
      base: 1.85,
      altura: 2.08,
      color: COLOR_ZOCALO_UNIMAR,
    }),
  );
  for (let py = 64; py <= 324; py += 20) {
    piezas.push(
      polyFeature(rectPts(917.2, py, 919.8, py + 2.4), {
        grupo: 'hito',
        base: 2.08,
        altura: 2.75,
        color: '#1E2E4A',
      }),
    );
  }
  // Garita/kiosko de esquina en el muro norte (frente a Administración/Seguridad)
  piezas.push(
    polyFeature(rectPts(909, 186, 922, 200), {
      grupo: 'hito',
      base: 0,
      altura: 0.6,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(909, 186, 922, 200), {
      grupo: 'hito',
      base: 0.6,
      altura: 2.65,
      color: COLOR_MURO_COLONIAL,
    }),
    ...construirTechoDosAguas(909, 186, 922, 200, 2.65, {
      eje: 'y',
      alturaTecho: 1.2,
      grupo: 'hito',
      paleta: PALETA_TEJA_HITO,
    }),
  );

  // 2. Muro perimetral sur: tramo junto al portal + muro "Alma Mater del Caribe" + portón con escudo + tramo CEU
  piezas.push(
    polyFeature(rectPts(916, 418, 921, 464), {
      grupo: 'hito',
      base: 0,
      altura: 0.55,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(916, 418, 921, 464), {
      grupo: 'hito',
      base: 0.55,
      altura: 2.05,
      color: COLOR_MURO_COLONIAL,
    }),
    polyFeature(rectPts(915, 418, 922, 464), {
      grupo: 'hito',
      base: 2.05,
      altura: 2.55,
      color: COLOR_TEJA_MEDIA,
    }),
    // Muro institucional remetido "Alma Mater del Caribe"
    polyFeature(rectPts(913, 464, 918, 510), {
      grupo: 'hito',
      base: 0,
      altura: 0.7,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(913, 464, 918, 510), {
      grupo: 'hito',
      base: 0.7,
      altura: 2.3,
      color: COLOR_MURO_COLONIAL,
    }),
    polyFeature(rectPts(912.5, 464, 918.5, 510), {
      grupo: 'hito',
      base: 2.3,
      altura: 2.55,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    // Portón oscuro con escudo circular UNIMAR (foto 4)
    polyFeature(rectPts(913, 510, 918, 534), {
      grupo: 'hito',
      base: 0,
      altura: 2.55,
      color: '#2A323D',
    }),
    polyFeature(rectPts(917.5, 520, 919.2, 524), {
      grupo: 'hito',
      base: 1.0,
      altura: 1.9,
      color: '#F8FAFC',
    }),
    // Tramo frente a CEU
    polyFeature(rectPts(918, 534, 922, 637), {
      grupo: 'hito',
      base: 0,
      altura: 0.55,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(918, 534, 922, 637), {
      grupo: 'hito',
      base: 0.55,
      altura: 1.85,
      color: COLOR_MURO_COLONIAL,
    }),
    polyFeature(rectPts(917.5, 534, 922.5, 637), {
      grupo: 'hito',
      base: 1.85,
      altura: 2.08,
      color: COLOR_ZOCALO_UNIMAR,
    }),
  );
  for (let py = 544; py <= 628; py += 20) {
    piezas.push(
      polyFeature(rectPts(918.8, py, 921.2, py + 2.4), {
        grupo: 'hito',
        base: 2.08,
        altura: 2.75,
        color: '#1E2E4A',
      }),
    );
  }

  // 3. Portal monumental de Entrada Principal (columnas altas + gran techo a dos aguas + alas)
  const pilaresPortal: readonly [number, number][] = [
    [888, 350],
    [888, 400],
    [919, 350],
    [919, 400],
  ];
  for (const [px, py] of pilaresPortal) {
    piezas.push(
      polyFeature(rectPts(px, py, px + 5, py + 5), {
        grupo: 'hito',
        base: 0,
        altura: 0.95,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(px + 0.5, py + 0.5, px + 4.5, py + 4.5), {
        grupo: 'hito',
        base: 0.95,
        altura: 4.6,
        color: COLOR_MADERA_OSCURA,
      }),
    );
  }
  // Viga perimetral oscura del pórtico
  piezas.push(
    polyFeature(rectPts(887, 349, 925, 352), {
      grupo: 'hito',
      base: 4.4,
      altura: 4.8,
      color: COLOR_MADERA_OSCURA,
    }),
    polyFeature(rectPts(887, 402, 925, 405), {
      grupo: 'hito',
      base: 4.4,
      altura: 4.8,
      color: COLOR_MADERA_OSCURA,
    }),
    ...construirTechoDosAguas(885, 348, 927, 406, 4.75, {
      eje: 'x',
      alero: { n: 1.5, s: 1.5, e: 1.5, o: 1.5 },
      alturaTecho: 2.95,
      grupo: 'hito',
      paleta: PALETA_TEJA_HITO,
      hastiales: true,
    }),
  );

  // Ala norte del portal: garita de vigilancia
  piezas.push(
    polyFeature(rectPts(892, 334, 918, 351), {
      grupo: 'hito',
      base: 0,
      altura: 1.05,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(892, 334, 918, 351), {
      grupo: 'hito',
      base: 1.05,
      altura: 2.95,
      color: COLOR_MURO_COLONIAL,
    }),
    polyFeature(rectPts(896, 333.2, 912, 334.4), {
      grupo: 'hito',
      base: 1.35,
      altura: 2.45,
      color: COLOR_VIDRIO_OSCURO,
    }),
    ...construirTechoUnAgua(892, 334, 918, 351, 2.9, 'N', {
      alero: { n: 1.2, s: 0, e: 1.0, o: 1.0 },
      alturaTecho: 1.05,
      grupo: 'hito',
      paleta: PALETA_TEJA_HITO,
    }),
  );

  // Ala sur del portal: paso peatonal techado
  for (const px of [896, 915]) {
    piezas.push(
      polyFeature(rectPts(px, 412, px + 3.5, 416), {
        grupo: 'hito',
        base: 0,
        altura: 0.9,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(px + 0.4, 412.4, px + 3.1, 415.6), {
        grupo: 'hito',
        base: 0.9,
        altura: 2.9,
        color: COLOR_MADERA_OSCURA,
      }),
    );
  }
  piezas.push(
    ...construirTechoUnAgua(895, 403, 920, 418, 2.9, 'S', {
      alero: { n: 0, s: 1.2, e: 1.0, o: 1.0 },
      alturaTecho: 1.0,
      grupo: 'hito',
      paleta: PALETA_TEJA_HITO,
    }),
    // Isleta divisoria amarilla bajo el portal + 2 talanqueras
    polyFeature(rectPts(893, 375, 919, 379), {
      grupo: 'hito',
      base: 0,
      altura: 0.38,
      color: '#E5BE4B',
    }),
    polyFeature(rectPts(904, 355, 906, 375), {
      grupo: 'hito',
      base: 0.95,
      altura: 1.12,
      color: '#F8FAFC',
    }),
    polyFeature(rectPts(904, 379, 906, 399), {
      grupo: 'hito',
      base: 0.95,
      altura: 1.12,
      color: '#F8FAFC',
    }),
  );

  // 4. Isleta del árbol en la entrada (bordillo amarillo 3D + tierra)
  piezas.push(
    polyFeature(rectPts(926, 396, 944, 418), {
      grupo: 'hito',
      base: 0,
      altura: 0.42,
      color: '#E5BE4B',
    }),
    polyFeature(rectPts(928.5, 398.5, 941.5, 415.5), {
      grupo: 'hito',
      base: 0.38,
      altura: 0.48,
      color: '#5C4A3D',
    }),
  );

  // 5. Parada de autobús + minibús blanco universitario (foto 4)
  for (const py of [280, 294, 308]) {
    piezas.push(
      polyFeature(rectPts(924, py, 925.5, py + 1.5), {
        grupo: 'hito',
        base: 0,
        altura: 2.7,
        color: '#334155',
      }),
    );
  }
  piezas.push(
    polyFeature(rectPts(925.5, 282, 928, 306), {
      grupo: 'hito',
      base: 0,
      altura: 0.55,
      color: '#64748B',
    }),
    polyFeature(rectPts(923, 278, 930, 310), {
      grupo: 'hito',
      base: 2.65,
      altura: 3.05,
      color: '#E2E8F0',
    }),
    // Minibús blanco en la bahía
    polyFeature(rectPts(936, 278, 948, 312), {
      grupo: 'hito',
      base: 0.25,
      altura: 2.15,
      color: '#F8FAFC',
    }),
    polyFeature(rectPts(935.7, 279, 948.3, 311), {
      grupo: 'hito',
      base: 1.0,
      altura: 1.3,
      color: COLOR_ZOCALO_UNIMAR,
    }),
    polyFeature(rectPts(935.7, 280, 948.3, 310), {
      grupo: 'hito',
      base: 1.3,
      altura: 1.95,
      color: '#253244',
    }),
  );

  // 6. Cuatro astas de bandera con pedestal azul UNIMAR (fotos 2 y 3)
  for (const ax of [836, 848, 860, 872]) {
    piezas.push(
      polyFeature(rectPts(ax - 1.6, 273.4, ax + 1.6, 276.6), {
        grupo: 'hito',
        base: 0,
        altura: 0.75,
        color: COLOR_ZOCALO_UNIMAR,
      }),
      polyFeature(rectPts(ax - 0.45, 274.55, ax + 0.45, 275.45), {
        grupo: 'hito',
        base: 0.75,
        altura: 6.8,
        color: '#E2E8F0',
      }),
    );
  }

  // 7. Torre de iluminación en el borde sur del Estacionamiento Profesores (fotos 1 y 4)
  piezas.push(
    polyFeature(rectPts(783.5, 555.5, 788.5, 560.5), {
      grupo: 'hito',
      base: 0,
      altura: 0.6,
      color: '#94A3B8',
    }),
    polyFeature(rectPts(785, 557, 787, 559), {
      grupo: 'hito',
      base: 0.6,
      altura: 8.4,
      color: '#475569',
    }),
    polyFeature(rectPts(781.5, 556.5, 790.5, 559.5), {
      grupo: 'hito',
      base: 8.2,
      altura: 8.7,
      color: '#E2E8F0',
    }),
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
    // Estacionamiento Profesores y Personal (fila oeste junto a palmeras + fila central, foto 4)
    [762, 344, '#1E293B'],
    [762, 376, '#F59E0B'],
    [762, 412, '#64748B'],
    [762, 444, '#3B82F6'],
    [762, 478, '#9E4B4B'],
    [826, 360, '#F8FAFC'],
    [826, 400, '#475569'],
    [826, 444, '#E2E8F0'],
    [826, 488, '#334155'],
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
      const fachada = construirFachadaSector1(p);
      let techo: GeoJSON.Feature<GeoJSON.Polygon>[];
      switch (p.estilo) {
        case 'emblematico':
          techo = construirTechoEmblematico(x1, y1, x2, y2, hWall);
          break;
        case 'terraza':
          techo = construirTechoTerraza(x1, y1, x2, y2, hWall);
          break;
        case 'colonial-hito':
          techo = construirTechoDosAguas(x1, y1, x2, y2, hWall, {
            alero: p.alero,
            paleta: PALETA_TEJA_HITO,
            hastiales: true,
          });
          break;
        case 'administracion':
          techo = construirAdministracion(x1, y1, x2, y2, hWall);
          break;
        case 'caja':
          techo = construirCaja(x1, y1, x2, y2, hWall);
          break;
        case 'seguridad':
          techo = construirSeguridad(x1, y1, x2, y2, hWall);
          break;
        case 'ceu':
          techo = construirCeu(x1, y1, x2, y2, hWall);
          break;
        case 'servicios-generales':
          techo = construirServiciosGenerales(x1, y1, x2, y2, hWall);
          break;
        default:
          techo = construirTechoColonial(x1, y1, x2, y2, hWall, 'techo', 2.1, PALETA_TEJA_SEC, p.alero);
      }
      return [...entrepisos, ...fachada, ...techo];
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
  // Palmeras y sombra frente al pabellón emblemático y Sector 1 (fotos 2, 3 y 4)
  [688, 332, 11, 'palmera'],
  [696, 356, 10, 'palmera'],
  [686, 412, 11, 'palmera'],
  [696, 448, 11, 'palmera'],
  [688, 492, 12, 'frondoso'],
  [696, 536, 11, 'palmera'],
  [754, 286, 11, 'frondoso'],
  [822, 282, 8.5, 'frondoso'],
  [864, 280, 6.5, 'palmera'],
  [896, 434, 8.5, 'frondoso'],
  [862, 524, 8.5, 'frondoso'],
  [898, 694, 13, 'frondoso'],
  // Árbol icónico en la isleta de la Entrada Principal (foto 4)
  [935, 407, 9.5, 'frondoso'],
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
    // Sombra de la cancha techada, portal principal, parada de bus y muro perimetral
    polyFeature(desplazarPts(rectPts(22, 495, 108, 637), 9, 7), { clase: 'sombra-edificio' }),
    polyFeature(desplazarPts(rectPts(885, 348, 927, 406), 9, 7), { clase: 'sombra-edificio' }),
    polyFeature(desplazarPts(rectPts(923, 278, 930, 310), 5, 4), { clase: 'sombra-edificio' }),
    polyFeature(desplazarPts(rectPts(916, 52, 921, 334), 4, 3), { clase: 'sombra-edificio' }),
    polyFeature(desplazarPts(rectPts(913, 418, 922, 637), 4, 3), { clase: 'sombra-edificio' }),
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
        prioridad: 0,
        etiqueta: 'Entrada\nprincipal',
        referente: true,
      },
      geometry: {
        type: 'Point',
        coordinates: plantaAGeo(942, 382),
      },
    },
    ...LUGARES.map((lugar) => {
      const tier = tierDeLugar(lugar);
      return {
        type: 'Feature' as const,
        id: lugar.id,
        properties: {
          id: lugar.id,
          tipo: lugar.tipo,
          tier,
          prioridad: tier,
          etiqueta: etiquetaMapaDe(lugar),
          referente: Boolean(lugar.referente),
        },
        geometry: {
          type: 'Point' as const,
          coordinates: centroGeoDe(lugar),
        },
      };
    }),
  ],
};
