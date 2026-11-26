import { useCallback, useImperativeHandle, useMemo, useRef, type Ref } from 'react';
import { StyleSheet, Text, View, type NativeSyntheticEvent } from 'react-native';
import {
  Camera,
  GeoJSONSource,
  Layer,
  Map,
  Marker,
  type CameraRef,
  type PressEventWithFeatures,
} from '@maplibre/maplibre-react-native';
import type {
  DataDrivenPropertyValueSpecification,
  ExpressionSpecification,
} from '@maplibre/maplibre-gl-style-spec';
import { MapPinIcon } from 'phosphor-react-native';

import { colors, elevation, fontFamily, radius } from '@/shared/ui';

import { lugarPorId } from '../catalogo';
import { cajaDe } from '../geometria';
import {
  BEARING_INICIAL,
  BOUNDS_CAMPUS,
  CENTRO_CAMPUS,
  COLOR_ATENUADO_3D,
  COLOR_MURO_COLONIAL,
  COLOR_SELECCION_3D,
  COLOR_TERRENO_CAMPUS,
  COLOR_ZOCALO_UNIMAR,
  ESTILO_MAPA_OFFLINE,
  GEOJSON_ARBOLES_3D,
  GEOJSON_ARQUITECTURA,
  GEOJSON_EDIFICIOS,
  GEOJSON_ENTORNO,
  GEOJSON_ETIQUETAS,
  GEOJSON_SOMBRAS,
  GEOJSON_ZONAS_PLANAS,
  PITCH_3D,
  ZOOM_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
  alturaMetros,
  centroGeoDe,
  etiquetaMapaDe,
  poligonoAGeo,
} from '../geojson';
import type { Lugar, TipoLugar } from '../types';

export interface MapaCampusHandle {
  /** Vuela suavemente hacia el lugar y lo encuadra por encima de la tarjeta. */
  enfocar: (lugar: Lugar) => void;
  acercar: () => void;
  alejar: () => void;
  /** Vuelve a la vista general 3D del campus. */
  recentrar: () => void;
  /** Alterna entre perspectiva 3D inclinada y planta cenital 2D. */
  alternarVista3D: () => boolean;
}

const PADDING_GENERAL = { top: 108, right: 16, bottom: 24, left: 16 } as const;
const PADDING_SELECCION = { top: 116, right: 24, bottom: 164, left: 24 } as const;

const GEOJSON_VACIO: GeoJSON.FeatureCollection<GeoJSON.Polygon> = {
  type: 'FeatureCollection',
  features: [],
};

function zoomParaLugar(lugar: Lugar): number {
  const caja = cajaDe(lugar.poligono);
  const span = Math.max(24, caja.maxX - caja.minX, caja.maxY - caja.minY);
  const z = 17.5 + Math.log2(140 / (span * 0.663));
  return Math.min(19.6, Math.max(18.0, z));
}

/**
 * Mapa 3D vectorial offline del campus UNIMAR sobre MapLibre Native v11.
 * Renderiza en GPU la arquitectura colonial (zócalo azul, muros blancos,
 * balcones/entrepisos, techos de teja terracota en capas, portal de
 * entrada, cancha techada y árboles/palmeras 3D) y cambia automáticamente
 * a codificación por categoría al aplicar un filtro.
 */
export function MapaCampus({
  ref,
  seleccionadoId,
  tiposVisibles,
  onTocarLugar,
}: {
  ref?: Ref<MapaCampusHandle>;
  seleccionadoId: string | null;
  /** null = vista colonial completa; con filtro resalta por color de tipo. */
  tiposVisibles: ReadonlySet<TipoLugar> | null;
  onTocarLugar: (lugar: Lugar | null) => void;
}) {
  const cameraRef = useRef<CameraRef>(null);
  const mapaListo = useRef(false);
  const enfoquePendiente = useRef<Lugar | null>(null);
  const vista3DRef = useRef(true);

  const seleccionado = useMemo(
    () => (seleccionadoId ? lugarPorId(seleccionadoId) : undefined),
    [seleccionadoId],
  );

  const enfocarEn = useCallback((lugar: Lugar, animar: boolean) => {
    if (!mapaListo.current || !cameraRef.current) {
      enfoquePendiente.current = lugar;
      return;
    }
    const vista3D = vista3DRef.current;
    cameraRef.current.flyTo({
      center: centroGeoDe(lugar),
      zoom: zoomParaLugar(lugar),
      pitch: vista3D ? PITCH_3D : 0,
      bearing: vista3D ? BEARING_INICIAL : 0,
      padding: PADDING_SELECCION,
      duration: animar ? 520 : 0,
    });
  }, []);

  const alCargarMapa = useCallback(() => {
    mapaListo.current = true;
    const pendiente = enfoquePendiente.current;
    if (pendiente) {
      enfoquePendiente.current = null;
      enfocarEn(pendiente, false);
    }
  }, [enfocarEn]);

  useImperativeHandle(
    ref,
    () => ({
      enfocar: (lugar) => enfocarEn(lugar, true),
      acercar: () => {
        if (!mapaListo.current) return;
        void cameraRef.current?.setStop({ zoom: ZOOM_INICIAL + 1.2, duration: 300, easing: 'ease' });
      },
      alejar: () => {
        if (!mapaListo.current) return;
        void cameraRef.current?.setStop({ zoom: ZOOM_MIN, duration: 300, easing: 'ease' });
      },
      recentrar: () => {
        vista3DRef.current = true;
        if (!mapaListo.current) {
          enfoquePendiente.current = null;
          return;
        }
        cameraRef.current?.flyTo({
          center: CENTRO_CAMPUS,
          zoom: ZOOM_INICIAL,
          pitch: PITCH_3D,
          bearing: BEARING_INICIAL,
          padding: PADDING_GENERAL,
          duration: 550,
        });
      },
      alternarVista3D: () => {
        const proximo = !vista3DRef.current;
        vista3DRef.current = proximo;
        if (mapaListo.current) {
          void cameraRef.current?.setStop({
            pitch: proximo ? PITCH_3D : 0,
            bearing: proximo ? BEARING_INICIAL : 0,
            duration: 380,
            easing: 'ease',
          });
        }
        return proximo;
      },
    }),
    [enfocarEn],
  );

  const manejarToqueFuente = useCallback(
    (e: NativeSyntheticEvent<PressEventWithFeatures>) => {
      const feature = e.nativeEvent.features[0];
      const id = typeof feature?.properties?.id === 'string' ? feature.properties.id : null;
      if (!id) return;
      const lugar = lugarPorId(id);
      if (!lugar) return;
      e.stopPropagation();
      if (tiposVisibles && !tiposVisibles.has(lugar.tipo)) {
        onTocarLugar(null);
        return;
      }
      onTocarLugar(lugar);
      enfocarEn(lugar, true);
    },
    [tiposVisibles, onTocarLugar, enfocarEn],
  );

  const filtroTipos = useMemo<ExpressionSpecification | null>(() => {
    if (!tiposVisibles || tiposVisibles.size === 0) return null;
    const clausulas: ExpressionSpecification[] = Array.from(tiposVisibles).map((tipo) => [
      '==',
      ['get', 'tipo'],
      tipo,
    ]);
    return ['any', ...clausulas];
  }, [tiposVisibles]);

  const colorMuroEdificio = useMemo<DataDrivenPropertyValueSpecification<string>>(() => {
    if (filtroTipos) {
      if (seleccionadoId) {
        return [
          'case',
          ['==', ['get', 'id'], seleccionadoId],
          COLOR_SELECCION_3D,
          filtroTipos,
          ['get', 'color'],
          COLOR_ATENUADO_3D,
        ];
      }
      return ['case', filtroTipos, ['get', 'color'], COLOR_ATENUADO_3D];
    }
    return COLOR_MURO_COLONIAL;
  }, [seleccionadoId, filtroTipos]);

  const colorZonaPlana = useMemo<DataDrivenPropertyValueSpecification<string>>(() => {
    if (seleccionadoId && filtroTipos) {
      return [
        'case',
        ['==', ['get', 'id'], seleccionadoId],
        COLOR_SELECCION_3D,
        filtroTipos,
        ['get', 'color'],
        COLOR_ATENUADO_3D,
      ];
    }
    if (seleccionadoId) {
      return [
        'case',
        ['==', ['get', 'id'], seleccionadoId],
        COLOR_SELECCION_3D,
        ['get', 'colorReal'],
      ];
    }
    if (filtroTipos) {
      return ['case', filtroTipos, ['get', 'color'], COLOR_ATENUADO_3D];
    }
    return ['get', 'colorReal'];
  }, [seleccionadoId, filtroTipos]);

  /** Resalte 3D del edificio/aula seleccionada por encima de la teja del pabellón. */
  const geojsonSeleccion = useMemo<GeoJSON.FeatureCollection<GeoJSON.Polygon>>(() => {
    if (!seleccionado || seleccionado.pisos === 0) return GEOJSON_VACIO;
    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          id: `sel-${seleccionado.id}`,
          properties: {
            altura: alturaMetros(seleccionado) + 2.45,
          },
          geometry: {
            type: 'Polygon',
            coordinates: [poligonoAGeo(seleccionado.poligono)],
          },
        },
      ],
    };
  }, [seleccionado]);

  const idOculto = seleccionadoId ?? '';
  const modoColonial = !filtroTipos;

  return (
    <View style={estilos.contenedor}>
      <Map
        style={estilos.mapa}
        mapStyle={ESTILO_MAPA_OFFLINE}
        attribution={false}
        logo={false}
        scaleBar={false}
        compass
        compassHiddenFacingNorth
        compassPosition={{ top: 152, right: 16 }}
        onDidFinishLoadingMap={alCargarMapa}
        onDidFinishLoadingStyle={alCargarMapa}
        onPress={() => onTocarLugar(null)}>
        <Camera
          ref={cameraRef}
          initialViewState={{
            center: CENTRO_CAMPUS,
            zoom: ZOOM_INICIAL,
            pitch: PITCH_3D,
            bearing: BEARING_INICIAL,
            padding: PADDING_GENERAL,
          }}
          minZoom={ZOOM_MIN}
          maxZoom={ZOOM_MAX}
          maxBounds={BOUNDS_CAMPUS}
        />

        {/* 1. Terreno natural, corredor del Río El Valle, plazas y vialidad */}
        <GeoJSONSource id="entorno-source" data={GEOJSON_ENTORNO}>
          <Layer
            id="terreno"
            type="fill"
            filter={['==', ['get', 'clase'], 'terreno']}
            paint={{ 'fill-color': COLOR_TERRENO_CAMPUS }}
          />
          <Layer
            id="bosque"
            type="fill"
            filter={['==', ['get', 'clase'], 'bosque']}
            paint={{ 'fill-color': '#B7D2A8' }}
          />
          <Layer
            id="cesped"
            type="fill"
            filter={['==', ['get', 'clase'], 'cesped']}
            paint={{ 'fill-color': '#C3DBB6' }}
          />
          <Layer
            id="acceso-tierra"
            type="fill"
            filter={['==', ['get', 'clase'], 'acceso-tierra']}
            paint={{ 'fill-color': '#DDD4C0' }}
          />
          <Layer
            id="avenidas"
            type="fill"
            filter={['==', ['get', 'clase'], 'avenida']}
            paint={{ 'fill-color': '#8E98A3' }}
          />
          <Layer
            id="aceras"
            type="fill"
            filter={['==', ['get', 'clase'], 'acera']}
            paint={{ 'fill-color': '#EAE6DC' }}
          />
          <Layer
            id="paso-peatonal"
            type="fill"
            filter={['==', ['get', 'clase'], 'paso-peatonal']}
            paint={{ 'fill-color': 'rgba(255, 255, 255, 0.88)' }}
          />
          <Layer
            id="isleta-amarilla"
            type="fill"
            filter={['==', ['get', 'clase'], 'isleta-amarilla']}
            paint={{ 'fill-color': '#E5BE4B', 'fill-outline-color': '#FFFDF7' }}
          />
          <Layer
            id="quebrada-orilla"
            type="fill"
            filter={['==', ['get', 'clase'], 'quebrada-orilla']}
            paint={{ 'fill-color': '#9BD0E6' }}
          />
          <Layer
            id="quebrada-agua"
            type="fill"
            filter={['==', ['get', 'clase'], 'quebrada']}
            paint={{ 'fill-color': '#4FA9D4' }}
          />
          <Layer
            id="camineria"
            type="fill"
            filter={['==', ['get', 'clase'], 'camineria']}
            paint={{ 'fill-color': '#EAE6DC', 'fill-outline-color': '#D2CBBF' }}
          />
          <Layer
            id="plazas-gravilla"
            type="fill"
            filter={['==', ['get', 'clase'], 'plaza']}
            paint={{ 'fill-color': '#E4DFD3', 'fill-outline-color': '#D2CBBF' }}
          />
          <Layer
            id="puente-rio"
            type="fill"
            filter={['==', ['get', 'clase'], 'puente']}
            paint={{ 'fill-color': '#D6CBB8', 'fill-outline-color': '#8C7B65' }}
          />
          <Layer
            id="cancha-techada-suelo"
            type="fill"
            filter={['==', ['get', 'clase'], 'cancha-techada-suelo']}
            paint={{ 'fill-color': '#607B89' }}
          />
          <Layer
            id="lineas-viales"
            type="line"
            filter={['==', ['get', 'clase'], 'linea-vial']}
            paint={{
              'line-color': 'rgba(255, 255, 255, 0.88)',
              'line-width': 2,
              'line-dasharray': [4, 4],
            }}
          />
        </GeoJSONSource>

        {/* 2. Zonas abiertas tocables (Canchas y ambos Estacionamientos) */}
        <GeoJSONSource
          id="zonas-planas-source"
          data={GEOJSON_ZONAS_PLANAS}
          onPress={manejarToqueFuente}>
          <Layer
            id="zonas-planas-fill"
            type="fill"
            paint={{
              'fill-color': colorZonaPlana,
              'fill-opacity': 0.96,
              'fill-outline-color': '#FFFFFF',
            }}
          />
          <Layer
            id="zonas-planas-borde-seleccion"
            type="line"
            filter={['==', ['get', 'id'], idOculto]}
            paint={{ 'line-color': '#FFFFFF', 'line-width': 2.5 }}
          />
        </GeoJSONSource>

        {/* 3. Demarcaciones sobre canchas y estacionamientos (puestos azules, mediana, líneas) */}
        <GeoJSONSource id="entorno-marcas-source" data={GEOJSON_ENTORNO}>
          <Layer
            id="mediana-verde"
            type="fill"
            filter={['==', ['get', 'clase'], 'mediana-verde']}
            paint={{ 'fill-color': '#B7D2A8', 'fill-outline-color': '#9AB88A' }}
          />
          <Layer
            id="puestos-movilidad-reducida"
            type="fill"
            filter={['==', ['get', 'clase'], 'puesto-azul']}
            paint={{ 'fill-color': '#2D74C4', 'fill-outline-color': '#FFFFFF' }}
          />
          <Layer
            id="marcas-blancas"
            type="line"
            filter={['==', ['get', 'clase'], 'marca-blanca']}
            paint={{ 'line-color': 'rgba(255, 255, 255, 0.92)', 'line-width': 1.6 }}
          />
          <Layer
            id="marcas-suaves"
            type="line"
            filter={['==', ['get', 'clase'], 'marca-suave']}
            paint={{ 'line-color': 'rgba(82, 74, 60, 0.24)', 'line-width': 1.1 }}
          />
        </GeoJSONSource>

        {/* 4. Sombras proyectadas suaves en el suelo */}
        <GeoJSONSource id="sombras-source" data={GEOJSON_SOMBRAS}>
          <Layer
            id="sombras-edificios"
            type="fill"
            filter={['==', ['get', 'clase'], 'sombra-edificio']}
            paint={{ 'fill-color': 'rgba(20, 36, 26, 0.14)' }}
          />
          <Layer
            id="sombras-arboles"
            type="fill"
            filter={['==', ['get', 'clase'], 'sombra-arbol']}
            paint={{ 'fill-color': 'rgba(20, 36, 26, 0.12)' }}
          />
        </GeoJSONSource>

        {/* 5. Cuerpos de edificios 3D tocables (zócalo azul UNIMAR + muros blancos estuco) */}
        <GeoJSONSource
          id="edificios-source"
          data={GEOJSON_EDIFICIOS}
          hitbox={{ top: 6, right: 6, bottom: 6, left: 6 }}
          onPress={manejarToqueFuente}>
          <Layer
            id="edificios-zocalo"
            type="fill-extrusion"
            layout={{ visibility: modoColonial ? 'visible' : 'none' }}
            paint={{
              'fill-extrusion-color': COLOR_ZOCALO_UNIMAR,
              'fill-extrusion-base': 0,
              'fill-extrusion-height': 0.72,
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.98,
            }}
          />
          <Layer
            id="edificios-3d"
            type="fill-extrusion"
            paint={{
              'fill-extrusion-color': colorMuroEdificio,
              'fill-extrusion-base': modoColonial ? 0.7 : 0,
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.98,
            }}
          />
          <Layer
            id="edificios-division-aulas"
            type="line"
            minzoom={17.8}
            paint={{
              'line-color': 'rgba(20, 69, 137, 0.24)',
              'line-width': 1,
            }}
          />
        </GeoJSONSource>

        {/* 6. Arquitectura colonial 3D: entrepisos, escaleras, techos de teja e hitos */}
        <GeoJSONSource id="arquitectura-source" data={GEOJSON_ARQUITECTURA}>
          <Layer
            id="entrepisos-3d"
            type="fill-extrusion"
            filter={['==', ['get', 'grupo'], 'entrepiso']}
            layout={{ visibility: modoColonial ? 'visible' : 'none' }}
            paint={{
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.98,
            }}
          />
          <Layer
            id="techos-coloniales-3d"
            type="fill-extrusion"
            filter={['==', ['get', 'grupo'], 'techo']}
            layout={{ visibility: modoColonial ? 'visible' : 'none' }}
            paint={{
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.99,
            }}
          />
          <Layer
            id="hitos-3d"
            type="fill-extrusion"
            filter={['==', ['get', 'grupo'], 'hito']}
            paint={{
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.98,
            }}
          />
        </GeoJSONSource>

        {/* 7. Realce azul UNIMAR para el aula/oficina seleccionada por encima del techo */}
        <GeoJSONSource id="seleccion-source" data={geojsonSeleccion}>
          <Layer
            id="edificio-seleccionado-3d"
            type="fill-extrusion"
            paint={{
              'fill-extrusion-color': COLOR_SELECCION_3D,
              'fill-extrusion-base': 0,
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.92,
            }}
          />
        </GeoJSONSource>

        {/* 8. Árboles tropicales y palmeras 3D en una sola capa GPU */}
        <GeoJSONSource id="arboles-3d-source" data={GEOJSON_ARBOLES_3D}>
          <Layer
            id="arboles-3d"
            type="fill-extrusion"
            paint={{
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-base': ['get', 'base'],
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.96,
            }}
          />
        </GeoJSONSource>

        {/* 9. Etiquetas vectoriales en GPU con anticolisión y halo blanco limpio */}
        <GeoJSONSource id="etiquetas-source" data={GEOJSON_ETIQUETAS}>
          <Layer
            id="etiquetas-filtradas"
            type="symbol"
            minzoom={16}
            filter={
              filtroTipos
                ? ['all', filtroTipos, ['!=', ['get', 'id'], idOculto]]
                : ['==', ['get', 'id'], '__none__']
            }
            layout={{
              visibility: filtroTipos ? 'visible' : 'none',
              'text-field': ['get', 'etiqueta'],
              'text-font': ['NotoSans-Bold'],
              'text-size': 11.5,
              'text-max-width': 9,
              'text-anchor': 'center',
              'text-justify': 'center',
              'text-padding': 6,
              'text-allow-overlap': false,
              'symbol-sort-key': ['get', 'tier'],
            }}
            paint={{
              'text-color': '#0F172A',
              'text-halo-color': 'rgba(255, 255, 255, 0.96)',
              'text-halo-width': 2.2,
            }}
          />
          <Layer
            id="etiquetas-tier-1"
            type="symbol"
            minzoom={16}
            filter={['all', ['==', ['get', 'tier'], 1], ['!=', ['get', 'id'], idOculto]]}
            layout={{
              visibility: filtroTipos ? 'none' : 'visible',
              'text-field': ['get', 'etiqueta'],
              'text-font': ['NotoSans-Bold'],
              'text-size': 12,
              'text-max-width': 9,
              'text-anchor': 'center',
              'text-justify': 'center',
              'text-padding': 8,
              'text-allow-overlap': false,
              'symbol-sort-key': 1,
            }}
            paint={{
              'text-color': '#0F172A',
              'text-halo-color': 'rgba(255, 255, 255, 0.96)',
              'text-halo-width': 2.2,
            }}
          />
          <Layer
            id="etiquetas-tier-2"
            type="symbol"
            minzoom={17.9}
            filter={['all', ['==', ['get', 'tier'], 2], ['!=', ['get', 'id'], idOculto]]}
            layout={{
              visibility: filtroTipos ? 'none' : 'visible',
              'text-field': ['get', 'etiqueta'],
              'text-font': ['NotoSans-Regular'],
              'text-size': 11,
              'text-max-width': 9,
              'text-anchor': 'center',
              'text-justify': 'center',
              'text-padding': 6,
              'text-allow-overlap': false,
              'symbol-sort-key': 2,
            }}
            paint={{
              'text-color': '#1E293B',
              'text-halo-color': 'rgba(255, 255, 255, 0.94)',
              'text-halo-width': 2,
            }}
          />
          <Layer
            id="etiquetas-tier-3"
            type="symbol"
            minzoom={18.8}
            filter={['all', ['==', ['get', 'tier'], 3], ['!=', ['get', 'id'], idOculto]]}
            layout={{
              visibility: filtroTipos ? 'none' : 'visible',
              'text-field': ['get', 'etiqueta'],
              'text-font': ['NotoSans-Regular'],
              'text-size': 10.5,
              'text-max-width': 9,
              'text-anchor': 'center',
              'text-justify': 'center',
              'text-padding': 5,
              'text-allow-overlap': false,
              'symbol-sort-key': 3,
            }}
            paint={{
              'text-color': '#1E293B',
              'text-halo-color': 'rgba(255, 255, 255, 0.94)',
              'text-halo-width': 1.8,
            }}
          />
        </GeoJSONSource>

        {/* Único marcador destacado para el lugar seleccionado */}
        {seleccionado ? (
          <Marker lngLat={centroGeoDe(seleccionado)} anchor="bottom" offset={[0, -6]}>
            <View collapsable={false} style={estilos.marcador}>
              <View style={estilos.pildoraSeleccion}>
                <MapPinIcon size={14} color={colors.white} weight="fill" />
                <Text numberOfLines={1} style={estilos.textoSeleccion}>
                  {etiquetaMapaDe(seleccionado).replace(/\n/g, ' ')}
                </Text>
              </View>
              <View style={estilos.puntaSeleccion} />
            </View>
          </Marker>
        ) : null}
      </Map>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: '#E4ECE1' },
  mapa: { flex: 1 },
  marcador: { alignItems: 'center' },
  pildoraSeleccion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    backgroundColor: COLOR_SELECCION_3D,
    borderWidth: 2,
    borderColor: colors.white,
    ...elevation.md,
  },
  textoSeleccion: {
    fontFamily: fontFamily.semibold,
    fontSize: 12,
    lineHeight: 15,
    color: colors.white,
    maxWidth: 160,
  },
  puntaSeleccion: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 7,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: COLOR_SELECCION_3D,
  },
});
