import { LUGARES } from './datos/campus';
import {
  BOUNDS_CAMPUS,
  COLOR_LOSA_OSCURA,
  COLOR_LOSA_ROJA,
  ESTILO_MAPA_OFFLINE,
  GEOJSON_ARBOLES_3D,
  GEOJSON_ARQUITECTURA,
  GEOJSON_EDIFICIOS,
  GEOJSON_ENTORNO,
  GEOJSON_ETIQUETAS,
  GEOJSON_SOMBRAS,
  GEOJSON_ZONAS_PLANAS,
  METROS_POR_PISO,
  alturaMetros,
  plantaAGeo,
} from './geojson';

describe('modelo GeoJSON 3D offline', () => {
  it('plantaAGeo centra en [0, 0] y orienta norte y este en positivo', () => {
    const [cx, cy] = plantaAGeo(512, 368.5);
    expect(cx).toBeCloseTo(0);
    expect(cy).toBeCloseTo(0);

    const [lngEste, latNorte] = plantaAGeo(700, 100);
    expect(lngEste).toBeGreaterThan(0);
    expect(latNorte).toBeGreaterThan(0);

    const [lngOeste, latSur] = plantaAGeo(200, 600);
    expect(lngOeste).toBeLessThan(0);
    expect(latSur).toBeLessThan(0);
  });

  it('cubre todos los lugares con anillos cerrados dentro de BOUNDS_CAMPUS y alturas exactas', () => {
    const todas = [...GEOJSON_EDIFICIOS.features, ...GEOJSON_ZONAS_PLANAS.features];
    expect(todas).toHaveLength(LUGARES.length);

    const ids = new Set(todas.map((f) => String(f.properties?.id)));
    expect(ids.size).toBe(LUGARES.length);

    const [west, south, east, north] = BOUNDS_CAMPUS;
    for (const feat of todas) {
      const anillo = feat.geometry.coordinates[0]!;
      expect(anillo.length).toBeGreaterThanOrEqual(4);
      expect(anillo[0]).toEqual(anillo[anillo.length - 1]);
      for (const [lng, lat] of anillo) {
        expect(lng).toBeGreaterThanOrEqual(west);
        expect(lng).toBeLessThanOrEqual(east);
        expect(lat).toBeGreaterThanOrEqual(south);
        expect(lat).toBeLessThanOrEqual(north);
      }
    }

    const alturasPorId = new Map(
      GEOJSON_EDIFICIOS.features.map((f) => [String(f.properties?.id), f.properties?.altura]),
    );
    expect(alturasPorId.get('a-30-39')).toBeCloseTo(3 * METROS_POR_PISO);
    expect(alturasPorId.get('a-01-04')).toBeCloseTo(3 * METROS_POR_PISO);
    expect(alturasPorId.get('biblioteca')).toBeCloseTo(METROS_POR_PISO);
    expect(alturasPorId.get('rectorado')).toBeCloseTo(2 * METROS_POR_PISO);
    expect(alturasPorId.get('uniradio')).toBeCloseTo(2 * METROS_POR_PISO);
    expect(alturasPorId.get('a-21')).toBeCloseTo(2 * METROS_POR_PISO);
    expect(alturasPorId.get('aula-abierta')).toBeCloseTo(METROS_POR_PISO);

    for (const lugar of LUGARES) {
      if (lugar.pisos === 0) expect(alturaMetros(lugar)).toBe(0);
    }

    const idsZonas = new Set(GEOJSON_ZONAS_PLANAS.features.map((f) => String(f.properties?.id)));
    expect(idsZonas.has('estacionamiento')).toBe(true);
    expect(idsZonas.has('estacionamiento-estudiantes')).toBe(true);
    expect(idsZonas.has('canchas')).toBe(true);
  });

  it('GEOJSON_ARQUITECTURA, GEOJSON_ARBOLES_3D y GEOJSON_SOMBRAS tienen geometrías válidas dentro de BOUNDS_CAMPUS', () => {
    const [west, south, east, north] = BOUNDS_CAMPUS;

    const grupos = new Set(GEOJSON_ARQUITECTURA.features.map((f) => f.properties?.grupo));
    expect(grupos).toEqual(new Set(['entrepiso', 'techo', 'hito']));

    for (const feat of [...GEOJSON_ARQUITECTURA.features, ...GEOJSON_ARBOLES_3D.features]) {
      const anillo = feat.geometry.coordinates[0]!;
      expect(anillo.length).toBeGreaterThanOrEqual(4);
      expect(anillo[0]).toEqual(anillo[anillo.length - 1]);
      expect(Number(feat.properties?.altura)).toBeGreaterThan(Number(feat.properties?.base));
      for (const [lng, lat] of anillo) {
        expect(lng).toBeGreaterThanOrEqual(west);
        expect(lng).toBeLessThanOrEqual(east);
        expect(lat).toBeGreaterThanOrEqual(south);
        expect(lat).toBeLessThanOrEqual(north);
      }
    }

    expect(GEOJSON_SOMBRAS.features.length).toBeGreaterThan(0);
    for (const feat of GEOJSON_SOMBRAS.features) {
      const anillo = feat.geometry.coordinates[0]!;
      expect(anillo[0]).toEqual(anillo[anillo.length - 1]);
    }
  });

  it('GEOJSON_ETIQUETAS incluye Entrada principal, limita tier 1 a ≤ 10 y cubre todo el campus', () => {
    const tier1 = GEOJSON_ETIQUETAS.features.filter((f) => f.properties?.tier === 1);
    expect(tier1.length).toBeLessThanOrEqual(10);

    const entrada = tier1.find((f) => f.properties?.id === '__entrada__');
    expect(entrada).toBeDefined();
    expect(String(entrada?.properties?.etiqueta)).toContain('Entrada');
    expect(entrada?.properties?.prioridad).toBe(0);

    const idsEtiquetas = new Set(GEOJSON_ETIQUETAS.features.map((f) => String(f.properties?.id)));
    for (const lugar of LUGARES) {
      expect(idsEtiquetas.has(lugar.id)).toBe(true);
    }
  });

  it('Sector 1 incluye entorno vial/punto de encuentro, techos diferenciados y portal prominente', () => {
    const clasesEntorno = new Set(GEOJSON_ENTORNO.features.map((f) => String(f.properties?.clase)));
    expect(clasesEntorno.has('punto-encuentro')).toBe(true);
    expect(clasesEntorno.has('cruz-blanca')).toBe(true);
    expect(clasesEntorno.has('bahia-bus')).toBe(true);

    const coloresTecho = new Set(
      GEOJSON_ARQUITECTURA.features
        .filter((f) => f.properties?.grupo === 'techo')
        .map((f) => String(f.properties?.color)),
    );
    expect(coloresTecho.has(COLOR_LOSA_OSCURA)).toBe(true);
    expect(coloresTecho.has(COLOR_LOSA_ROJA)).toBe(true);

    const maxAlturaHitos = Math.max(
      ...GEOJSON_ARQUITECTURA.features
        .filter((f) => f.properties?.grupo === 'hito')
        .map((f) => Number(f.properties?.altura)),
    );
    expect(maxAlturaHitos).toBeGreaterThan(7);
  });

  it('ESTILO_MAPA_OFFLINE es 100 % offline sin URLs remotas', () => {
    expect(ESTILO_MAPA_OFFLINE.version).toBe(8);
    expect(ESTILO_MAPA_OFFLINE.glyphs).toMatch(/^asset:\/\//);
    const serializado = JSON.stringify(ESTILO_MAPA_OFFLINE);
    expect(serializado).not.toMatch(/https?:\/\//i);
  });
});
