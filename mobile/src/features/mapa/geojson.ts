import type { StyleSpecification } from '@maplibre/maplibre-gl-style-spec';

import { LUGARES } from './datos/campus';
import { centroDe } from './geometria';
import type { Lugar, Punto, TipoLugar } from './types';

/**
 * Modelo GeoJSON 3D offline del campus UNIMAR, derivado directamente de
 * las plantas de `datos/campus.ts`.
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

export const ZOOM_INICIAL = 17.5;
export const ZOOM_MIN = 16.4;
export const ZOOM_MAX = 20.5;
export const PITCH_3D = 48;
export const BEARING_INICIAL = -28;

/** Paleta arquitectónica calmada para edificios 3D en MapLibre. */
export const COLOR_EDIFICIO_3D: Record<TipoLugar, string> = {
  AULA: '#6A9BE0',
  LABORATORIO: '#9680DC',
  SALA: '#49B0A4',
  ADMINISTRATIVO: '#788CA6',
  SERVICIOS: '#54B089',
  COMIDA: '#DDA94B',
  BANOS: '#5CAEC9',
  DEPORTES: '#5B9F55',
  ESTACIONAMIENTO: '#7D8896',
};

export const COLOR_SELECCION_3D = '#0D4D98';
export const COLOR_ATENUADO_3D = '#D6DDE5';

export const ESTILO_MAPA_OFFLINE: StyleSpecification = {
  version: 8,
  name: 'UNIMAR Campus Offline 3D',
  glyphs: 'asset://map-glyphs/{fontstack}/{range}.pbf',
  light: {
    anchor: 'viewport',
    color: '#FFFFFF',
    intensity: 0.45,
    position: [1.5, 210, 45],
  },
  sources: {},
  layers: [
    {
      id: 'fondo',
      type: 'background',
      paint: { 'background-color': '#EDF1F5' },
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

/** Altura real de extrusión 3D en metros. */
export function alturaMetros(lugar: Lugar): number {
  if (lugar.pisos === 0) return 0;
  return (lugar.pisos ?? 1) * METROS_POR_PISO;
}

/** Centro geográfico de un lugar. */
export function centroGeoDe(lugar: Lugar): [number, number] {
  const [cx, cy] = centroDe(lugar.poligono);
  return plantaAGeo(cx, cy);
}

// ── Helpers de geometría en planta para el entorno ──────────────────────
function rectPts(x1: number, y1: number, x2: number, y2: number): Punto[] {
  return [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ];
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

// ── 1. Entorno del campus (terreno, caminerías, quebrada, vías, marcas) ─
const QUEBRADA: readonly Punto[] = [
  [155, -8],
  [162, 65],
  [150, 145],
  [168, 225],
  [156, 315],
  [168, 395],
  [202, 470],
  [218, 550],
  [252, 635],
  [294, 754],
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
  // Corredores este-oeste y puente sobre la quebrada
  [92, 418, 258, 434],
  [250, 97, 702, 115],
  [250, 214, 586, 231],
  [380, 274, 586, 313],
  [250, 364, 725, 388],
  [684, 274, 902, 294],
  [391, 467, 684, 481],
  [250, 561, 684, 576],
  [486, 640, 782, 680],
  [496, 636, 524, 697],
];

function construirCirculoCancha(): Punto[] {
  const pts: Punto[] = [];
  for (let i = 0; i <= 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    pts.push([154 + Math.cos(a) * 14, 567 + Math.sin(a) * 14]);
  }
  return pts;
}

function construirCarros(): GeoJSON.Feature<GeoJSON.Polygon>[] {
  const carros: readonly [number, number, string][] = [
    [762, 366, '#7C93C3'],
    [830, 402, '#9AD0C2'],
    [762, 438, '#6B82B8'],
    [830, 474, '#9E7657'],
    [762, 510, '#E2E8F0'],
  ];
  return carros.map(([cx, cy, color]) =>
    polyFeature(rectPts(cx - 14, cy - 7, cx + 14, cy + 7), {
      clase: 'carro',
      color,
    }),
  );
}

export const GEOJSON_ENTORNO: GeoJSON.FeatureCollection = {
  type: 'FeatureCollection',
  features: [
    polyFeature(rectPts(92, -8, 926, 754), { clase: 'terreno' }),
    polyFeature(rectPts(102, 14, 240, 470), { clase: 'cesped' }),
    polyFeature(rectPts(686, 286, 910, 624), { clase: 'cesped' }),
    // Vialidades
    polyFeature(rectPts(55, -8, 92, 754), { clase: 'avenida' }),
    polyFeature(rectPts(922, -8, 930, 754), { clase: 'acera' }),
    polyFeature(rectPts(930, -8, 996, 754), { clase: 'avenida' }),
    polyFeature(rectPts(878, 336, 930, 424), { clase: 'avenida' }),
    polyFeature(rectPts(894, 344, 920, 410), { clase: 'isleta' }),
    polyFeature(rectPts(901, 353, 913, 401), { clase: 'garita' }),
    // La Quebrada
    polyFeature(ribbonPts(QUEBRADA, 12), { clase: 'quebrada-orilla' }),
    polyFeature(ribbonPts(QUEBRADA, 7.5), { clase: 'quebrada' }),
    // Caminerías peatonales y parqueo auxiliar
    ...CAMINERIAS.map(([x1, y1, x2, y2]) =>
      polyFeature(rectPts(x1, y1, x2, y2), { clase: 'camineria' }),
    ),
    polyFeature(rectPts(200, 390, 384, 428), { clase: 'parqueo-aux' }),
    // Líneas viales
    lineFeature(
      [
        [73, 0],
        [73, 746],
      ],
      { clase: 'linea-vial' },
    ),
    lineFeature(
      [
        [963, 0],
        [963, 746],
      ],
      { clase: 'linea-vial' },
    ),
    // Marcas de cancha deportiva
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
    // Puestos del estacionamiento y parqueo auxiliar
    ...[348, 384, 420, 456, 492, 528].map((y) =>
      lineFeature(
        [
          [730, y],
          [864, y],
        ],
        { clase: 'marca-suave' },
      ),
    ),
    lineFeature(
      [
        [797, 344],
        [797, 536],
      ],
      { clase: 'marca-blanca' },
    ),
    ...[212, 234, 256, 278, 300, 322, 344, 366].map((x) =>
      lineFeature(
        [
          [x, 394],
          [x, 424],
        ],
        { clase: 'marca-suave' },
      ),
    ),
    ...construirCarros(),
  ],
};

// ── 2. Árboles en zonas verdes ─────────────────────────────────────────
const ARBOLES: readonly [number, number, number][] = [
  [126, 48, 12],
  [140, 108, 10],
  [124, 175, 11],
  [136, 250, 12],
  [124, 322, 10],
  [142, 375, 11],
  [184, 152, 10],
  [192, 238, 11],
  [190, 318, 10],
  [215, 456, 11],
  [225, 598, 11],
  [258, 675, 12],
  [318, 78, 10],
  [355, 78, 9],
  [400, 286, 8],
  [425, 286, 8],
  [622, 28, 11],
  [664, 28, 11],
  [608, 272, 10],
  [652, 272, 10],
  [488, 336, 9],
  [488, 370, 9],
  [688, 342, 10],
  [688, 460, 10],
  [690, 540, 10],
  [634, 654, 10],
  [735, 658, 10],
  [850, 598, 10],
  [896, 512, 9],
  [122, 682, 11],
  [164, 704, 10],
  [208, 690, 11],
];

export const GEOJSON_ARBOLES: GeoJSON.FeatureCollection<GeoJSON.Point> = {
  type: 'FeatureCollection',
  features: ARBOLES.map(([x, y, radio], idx) => ({
    type: 'Feature',
    id: `arbol-${idx}`,
    properties: { radio },
    geometry: {
      type: 'Point',
      coordinates: plantaAGeo(x, y),
    },
  })),
};

// ── 3. Zonas planas tocables (Canchas, Estacionamiento) ─────────────────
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
      },
      lugar.id,
    ),
  ),
};

// ── 4. Edificios extruidos en 3D ───────────────────────────────────────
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

// ── 5. Etiquetas jerárquicas sin abreviaturas crípticas ────────────────
/** Tier 1 (≤ 10 referentes macro visibles desde vista general). */
const IDS_TIER_1 = new Set([
  'biblioteca',
  'aula-abierta',
  'a-30-39',
  'a-01-04',
  'cafetin-sur',
  'canchas',
  'estacionamiento',
  'administracion',
  'aula-extension',
]);

const IDS_TIER_2 = new Set([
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
