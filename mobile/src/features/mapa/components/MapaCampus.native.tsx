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
  COLOR_SELECCION_3D,
  ESTILO_MAPA_OFFLINE,
  GEOJSON_ARBOLES,
  GEOJSON_EDIFICIOS,
  GEOJSON_ENTORNO,
  GEOJSON_ETIQUETAS,
  GEOJSON_ZONAS_PLANAS,
  PITCH_3D,
  ZOOM_INICIAL,
  ZOOM_MAX,
  ZOOM_MIN,
  centroGeoDe,
  etiquetaMapaDe,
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

function zoomParaLugar(lugar: Lugar): number {
  const caja = cajaDe(lugar.poligono);
  const span = Math.max(24, caja.maxX - caja.minX, caja.maxY - caja.minY);
  const z = 17.5 + Math.log2(140 / (span * 0.663));
  return Math.min(19.6, Math.max(18.0, z));
}

/**
 * Mapa 3D vectorial offline del campus sobre MapLibre Native v11.
 * Renderiza en GPU (extrusión 3D por altura real de pisos, rotación,
 * inclinación, física nativa con inercia y etiquetas SDF anti-solape).
 */
export function MapaCampus({
  ref,
  seleccionadoId,
  tiposVisibles,
  onTocarLugar,
}: {
  ref?: Ref<MapaCampusHandle>;
  seleccionadoId: string | null;
  /** null = todos. Los demás tipos se atenúan manteniendo su volumen 3D. */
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

  const colorEdificio = useMemo<DataDrivenPropertyValueSpecification<string>>(() => {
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
        ['get', 'color'],
      ];
    }
    if (filtroTipos) {
      return ['case', filtroTipos, ['get', 'color'], COLOR_ATENUADO_3D];
    }
    return ['get', 'color'];
  }, [seleccionadoId, filtroTipos]);

  const colorZonaPlana = colorEdificio;

  const idOculto = seleccionadoId ?? '';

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

        {/* Capa base del campus: terreno, quebrada, caminerías, vialidades */}
        <GeoJSONSource id="entorno-source" data={GEOJSON_ENTORNO}>
          <Layer
            id="terreno"
            type="fill"
            filter={['==', ['get', 'clase'], 'terreno']}
            paint={{ 'fill-color': '#DCEAD7' }}
          />
          <Layer
            id="cesped"
            type="fill"
            filter={['==', ['get', 'clase'], 'cesped']}
            paint={{ 'fill-color': '#D0E2CB' }}
          />
          <Layer
            id="avenidas"
            type="fill"
            filter={['==', ['get', 'clase'], 'avenida']}
            paint={{ 'fill-color': '#C8D0D8' }}
          />
          <Layer
            id="aceras"
            type="fill"
            filter={['==', ['get', 'clase'], 'acera']}
            paint={{ 'fill-color': '#ECEAE2' }}
          />
          <Layer
            id="camineria"
            type="fill"
            filter={['==', ['get', 'clase'], 'camineria']}
            paint={{ 'fill-color': '#ECEAE2', 'fill-outline-color': '#D3CEC2' }}
          />
          <Layer
            id="parqueo-aux"
            type="fill"
            filter={['==', ['get', 'clase'], 'parqueo-aux']}
            paint={{ 'fill-color': '#D2D8E0' }}
          />
          <Layer
            id="quebrada-orilla"
            type="fill"
            filter={['==', ['get', 'clase'], 'quebrada-orilla']}
            paint={{ 'fill-color': '#AEDBF0' }}
          />
          <Layer
            id="quebrada-agua"
            type="fill"
            filter={['==', ['get', 'clase'], 'quebrada']}
            paint={{ 'fill-color': '#5BB5E0' }}
          />
          <Layer
            id="isleta"
            type="fill"
            filter={['==', ['get', 'clase'], 'isleta']}
            paint={{ 'fill-color': '#E2E8F0', 'fill-outline-color': '#FFFFFF' }}
          />
          <Layer
            id="garita"
            type="fill"
            filter={['==', ['get', 'clase'], 'garita']}
            paint={{ 'fill-color': '#64748B' }}
          />
          <Layer
            id="lineas-viales"
            type="line"
            filter={['==', ['get', 'clase'], 'linea-vial']}
            paint={{
              'line-color': 'rgba(255,255,255,0.85)',
              'line-width': 2,
              'line-dasharray': [4, 4],
            }}
          />
        </GeoJSONSource>

        {/* Zonas abiertas tocables en el suelo (Canchas, Estacionamiento) */}
        <GeoJSONSource
          id="zonas-planas-source"
          data={GEOJSON_ZONAS_PLANAS}
          onPress={manejarToqueFuente}>
          <Layer
            id="zonas-planas-fill"
            type="fill"
            paint={{
              'fill-color': colorZonaPlana,
              'fill-opacity': 0.92,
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

        {/* Demarcación de canchas, puestos y carros sobre las zonas planas */}
        <GeoJSONSource id="entorno-marcas-source" data={GEOJSON_ENTORNO}>
          <Layer
            id="marcas-blancas"
            type="line"
            filter={['==', ['get', 'clase'], 'marca-blanca']}
            paint={{ 'line-color': 'rgba(255,255,255,0.9)', 'line-width': 1.6 }}
          />
          <Layer
            id="marcas-suaves"
            type="line"
            filter={['==', ['get', 'clase'], 'marca-suave']}
            paint={{ 'line-color': 'rgba(255,255,255,0.58)', 'line-width': 1.1 }}
          />
          <Layer
            id="carros-3d"
            type="fill-extrusion"
            filter={['==', ['get', 'clase'], 'carro']}
            paint={{
              'fill-extrusion-color': ['get', 'color'],
              'fill-extrusion-height': 1.6,
              'fill-extrusion-base': 0,
              'fill-extrusion-opacity': 0.95,
            }}
          />
        </GeoJSONSource>

        {/* Vegetación en zonas verdes */}
        <GeoJSONSource id="arboles-source" data={GEOJSON_ARBOLES}>
          <Layer
            id="arboles-sombra"
            type="circle"
            paint={{
              'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 16, 4, 19, 13],
              'circle-color': 'rgba(20, 40, 28, 0.16)',
              'circle-translate': [4, 3],
              'circle-pitch-alignment': 'map',
            }}
          />
          <Layer
            id="arboles-copa"
            type="circle"
            paint={{
              'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 16, 3.5, 19, 11],
              'circle-color': '#3D844A',
              'circle-stroke-color': 'rgba(255,255,255,0.45)',
              'circle-stroke-width': 1,
              'circle-pitch-alignment': 'map',
            }}
          />
          <Layer
            id="arboles-brillo"
            type="circle"
            paint={{
              'circle-radius': ['interpolate', ['exponential', 2], ['zoom'], 16, 1.8, 19, 6.5],
              'circle-color': '#6DB85C',
              'circle-translate': [-2, -2],
              'circle-pitch-alignment': 'map',
            }}
          />
        </GeoJSONSource>

        {/* Edificios 3D extruidos por pisos */}
        <GeoJSONSource
          id="edificios-source"
          data={GEOJSON_EDIFICIOS}
          hitbox={{ top: 6, right: 6, bottom: 6, left: 6 }}
          onPress={manejarToqueFuente}>
          <Layer
            id="edificios-3d"
            type="fill-extrusion"
            paint={{
              'fill-extrusion-color': colorEdificio,
              'fill-extrusion-height': ['get', 'altura'],
              'fill-extrusion-base': 0,
              'fill-extrusion-vertical-gradient': true,
              'fill-extrusion-opacity': 0.96,
            }}
          />
        </GeoJSONSource>

        {/* Etiquetas vectoriales en GPU con anticolisión y halo blanco limpio */}
        <GeoJSONSource id="etiquetas-source" data={GEOJSON_ETIQUETAS}>
          {filtroTipos ? (
            <Layer
              id="etiquetas-filtradas"
              type="symbol"
              minzoom={16}
              filter={['all', filtroTipos, ['!=', ['get', 'id'], idOculto]]}
              layout={{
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
          ) : (
            <>
              <Layer
                id="etiquetas-tier-1"
                type="symbol"
                minzoom={16}
                filter={['all', ['==', ['get', 'tier'], 1], ['!=', ['get', 'id'], idOculto]]}
                layout={{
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
            </>
          )}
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
  contenedor: { flex: 1, backgroundColor: '#EDF1F5' },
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
