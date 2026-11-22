import { memo, useCallback, useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { Image, StyleSheet, Text, View, type LayoutChangeEvent } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Polygon, Rect } from 'react-native-svg';
import { MapPinIcon } from 'phosphor-react-native';

import { elevation, fontFamily, radius } from '@/shared/ui';

import MapaCampusIso from '../../../../assets/images/mapa-campus-iso.png';
import {
  camaraCompleta,
  camaraInicial,
  camaraParaCaja,
  escalaBase,
  limitarCamara,
  pantallaAPlano,
  planoAPantalla,
  viewBoxDeCamara,
  zoomAnclado,
  type Camara,
  type Viewport,
} from '../camara';
import { lugarPorId } from '../catalogo';
import { LUGARES } from '../datos/campus';
import { aPuntosSvg } from '../geometria';
import {
  ALTO_ISO,
  ANCHO_ISO,
  cajaIsoDe,
  centroTechoIso,
  lugarEnPuntoIso,
  techoIso,
} from '../isometrica';
import { COLORES_PLANO, PALETA_LUGAR } from '../paleta';
import { rotulosVisiblesIso, type RotuloIso } from '../rotulos';
import type { Lugar, TipoLugar } from '../types';

export interface MapaCampusHandle {
  /** Centra y acerca la cámara sobre el lugar. */
  enfocar: (lugar: Lugar) => void;
  acercar: () => void;
  alejar: () => void;
  /** Vuelve a la vista completa del campus. */
  recentrar: () => void;
}

const DURACION = 320;

/**
 * Mapa isométrico interactivo del campus (fase 2), en 3 capas para
 * eliminar la pixelación en Android y mantener fluidez de 60 fps:
 * 1. PNG isométrico de alta resolución (2400×1300) sin downsampleo (`scale`).
 * 2. `<Svg>` de selección y filtro con `viewBox` re-horneado al soltar
 *    cada gesto (y transform delta en hilo UI durante el movimiento).
 * 3. Rótulos y marcador como vistas nativas a escala 1× siempre nítidas.
 */
export function MapaCampus({
  ref,
  seleccionadoId,
  tiposVisibles,
  onTocarLugar,
}: {
  ref?: Ref<MapaCampusHandle>;
  seleccionadoId: string | null;
  /** null = todos. Los demás tipos quedan tras el velo del filtro. */
  tiposVisibles: ReadonlySet<TipoLugar> | null;
  onTocarLugar: (lugar: Lugar | null) => void;
}) {
  const [viewport, setViewport] = useState<Viewport | null>(null);
  const [camBase, setCamBase] = useState<Camara | null>(null);
  const reducido = useReducedMotion();

  const escala = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const inicio = useSharedValue<Camara>({ escala: 1, tx: 0, ty: 0 });
  const focoX = useSharedValue(0);
  const focoY = useSharedValue(0);
  const pellizcando = useSharedValue(false);

  // Enfoque pedido antes de conocer el tamaño (deep-link en frío).
  const enfoquePendiente = useRef<Lugar | null>(null);

  const asentarVista = useCallback((cam: Camara, v: Viewport) => {
    setCamBase(limitarCamara(cam, v));
  }, []);

  const aplicar = useCallback(
    (cam: Camara, v: Viewport, animar: boolean) => {
      const c = limitarCamara(cam, v);
      if (!animar || reducido) {
        escala.value = c.escala;
        tx.value = c.tx;
        ty.value = c.ty;
        setCamBase(c);
        return;
      }

      const dE = Math.abs(c.escala - escala.value) * 100;
      const dX = Math.abs(c.tx - tx.value);
      const dY = Math.abs(c.ty - ty.value);
      if (dE < 1e-4 && dX < 0.05 && dY < 0.05) {
        escala.value = c.escala;
        tx.value = c.tx;
        ty.value = c.ty;
        setCamBase(c);
        return;
      }

      const alTerminar = (terminado?: boolean) => {
        'worklet';
        if (terminado) {
          runOnJS(asentarVista)({ escala: escala.value, tx: tx.value, ty: ty.value }, v);
        }
      };

      escala.value = withTiming(
        c.escala,
        { duration: DURACION },
        dE >= dX && dE >= dY ? alTerminar : undefined,
      );
      tx.value = withTiming(
        c.tx,
        { duration: DURACION },
        dX > dE && dX >= dY ? alTerminar : undefined,
      );
      ty.value = withTiming(
        c.ty,
        { duration: DURACION },
        dY > dE && dY > dX ? alTerminar : undefined,
      );
    },
    [escala, tx, ty, reducido, asentarVista],
  );

  const enfocarEn = useCallback(
    (lugar: Lugar, v: Viewport, animar: boolean) =>
      aplicar(camaraParaCaja(cajaIsoDe(lugar), v), v, animar),
    [aplicar],
  );

  function alMedir(e: LayoutChangeEvent) {
    const { width, height } = e.nativeEvent.layout;
    if (width === 0 || height === 0) return;
    if (viewport && viewport.ancho === width && viewport.alto === height) return;
    const v: Viewport = {
      ancho: width,
      alto: height,
      anchoPlano: ANCHO_ISO,
      altoPlano: ALTO_ISO,
    };
    setViewport(v);
    const pendiente = enfoquePendiente.current;
    if (pendiente) {
      enfoquePendiente.current = null;
      enfocarEn(pendiente, v, false);
    } else {
      aplicar(camaraInicial(v), v, false);
    }
  }

  useImperativeHandle(
    ref,
    () => {
      const camActual = (): Camara => ({ escala: escala.value, tx: tx.value, ty: ty.value });
      const zoomCentro = (factor: number) => {
        if (!viewport) return;
        const cx = viewport.ancho / 2;
        const cy = viewport.alto / 2;
        const cam = camActual();
        aplicar(zoomAnclado(cam, cam.escala * factor, cx, cy, cx, cy, viewport), viewport, true);
      };
      return {
        enfocar: (lugar) => {
          if (viewport) enfocarEn(lugar, viewport, true);
          else enfoquePendiente.current = lugar;
        },
        acercar: () => zoomCentro(1.6),
        alejar: () => zoomCentro(1 / 1.6),
        recentrar: () => {
          if (viewport) aplicar(camaraCompleta(), viewport, true);
        },
      };
    },
    [viewport, aplicar, enfocarEn, escala, tx, ty],
  );

  const tocables = useMemo(
    () => (tiposVisibles ? LUGARES.filter((l) => tiposVisibles.has(l.tipo)) : LUGARES),
    [tiposVisibles],
  );

  const gesto = useMemo(() => {
    if (!viewport) return Gesture.Tap().enabled(false);
    const v = viewport;

    const asentar = () => {
      'worklet';
      const c = limitarCamara({ escala: escala.value, tx: tx.value, ty: ty.value }, v);
      const dE = Math.abs(c.escala - escala.value) * 100;
      const dX = Math.abs(c.tx - tx.value);
      const dY = Math.abs(c.ty - ty.value);
      if (reducido || (dE < 1e-4 && dX < 0.05 && dY < 0.05)) {
        escala.value = c.escala;
        tx.value = c.tx;
        ty.value = c.ty;
        runOnJS(asentarVista)(c, v);
        return;
      }
      const alTerminar = (terminado?: boolean) => {
        'worklet';
        if (terminado) {
          runOnJS(asentarVista)({ escala: escala.value, tx: tx.value, ty: ty.value }, v);
        }
      };
      escala.value = withTiming(
        c.escala,
        { duration: 180 },
        dE >= dX && dE >= dY ? alTerminar : undefined,
      );
      tx.value = withTiming(
        c.tx,
        { duration: 180 },
        dX > dE && dX >= dY ? alTerminar : undefined,
      );
      ty.value = withTiming(
        c.ty,
        { duration: 180 },
        dY > dE && dY > dX ? alTerminar : undefined,
      );
    };

    const pellizco = Gesture.Pinch()
      .onStart((e) => {
        pellizcando.value = true;
        inicio.value = { escala: escala.value, tx: tx.value, ty: ty.value };
        focoX.value = e.focalX;
        focoY.value = e.focalY;
      })
      .onUpdate((e) => {
        const c = zoomAnclado(
          inicio.value,
          inicio.value.escala * e.scale,
          focoX.value,
          focoY.value,
          e.focalX,
          e.focalY,
          v,
        );
        escala.value = c.escala;
        tx.value = c.tx;
        ty.value = c.ty;
      })
      .onEnd(() => {
        pellizcando.value = false;
        asentar();
      });

    const arrastre = Gesture.Pan()
      .maxPointers(1)
      .onStart(() => {
        inicio.value = { escala: escala.value, tx: tx.value, ty: ty.value };
      })
      .onUpdate((e) => {
        if (pellizcando.value) return;
        tx.value = inicio.value.tx + e.translationX;
        ty.value = inicio.value.ty + e.translationY;
      })
      .onEnd(() => {
        if (!pellizcando.value) asentar();
      });

    const dobleToque = Gesture.Tap()
      .numberOfTaps(2)
      .onEnd((e, exito) => {
        if (!exito) return;
        const cam = { escala: escala.value, tx: tx.value, ty: ty.value };
        const c = limitarCamara(zoomAnclado(cam, cam.escala * 2, e.x, e.y, e.x, e.y, v), v);
        if (reducido) {
          escala.value = c.escala;
          tx.value = c.tx;
          ty.value = c.ty;
          runOnJS(asentarVista)(c, v);
          return;
        }
        const alTerminar = (terminado?: boolean) => {
          'worklet';
          if (terminado) {
            runOnJS(asentarVista)({ escala: escala.value, tx: tx.value, ty: ty.value }, v);
          }
        };
        escala.value = withTiming(c.escala, { duration: DURACION }, alTerminar);
        tx.value = withTiming(c.tx, { duration: DURACION });
        ty.value = withTiming(c.ty, { duration: DURACION });
      });

    const toque = Gesture.Tap()
      .runOnJS(true)
      .onEnd((e, exito) => {
        if (!exito) return;
        const puntoIso = pantallaAPlano(
          e.x,
          e.y,
          { escala: escala.value, tx: tx.value, ty: ty.value },
          v,
        );
        onTocarLugar(lugarEnPuntoIso(puntoIso, tocables));
      });

    return Gesture.Simultaneous(
      Gesture.Simultaneous(pellizco, arrastre),
      Gesture.Exclusive(dobleToque, toque),
    );
  }, [
    viewport,
    tocables,
    onTocarLugar,
    asentarVista,
    reducido,
    escala,
    tx,
    ty,
    inicio,
    focoX,
    focoY,
    pellizcando,
  ]);

  const estiloCamara = useAnimatedStyle(() => ({
    transform: [{ translateX: tx.value }, { translateY: ty.value }, { scale: escala.value }],
  }));

  const estiloDelta = useAnimatedStyle(() => {
    if (!camBase) return { transform: [] };
    const sRel = escala.value / camBase.escala;
    const dtx = tx.value - sRel * camBase.tx;
    const dty = ty.value - sRel * camBase.ty;
    return {
      transform: [{ translateX: dtx }, { translateY: dty }, { scale: sRel }],
    };
  }, [camBase]);

  const mostrarOverlay = seleccionadoId !== null || tiposVisibles !== null;
  const baseImagen = viewport ? escalaBase(viewport) : 1;

  return (
    <View style={estilos.contenedor} onLayout={alMedir}>
      {viewport && camBase ? (
        <GestureDetector gesture={gesto}>
          <View
            style={estilos.escena}
            accessible
            accessibilityRole="image"
            accessibilityLabel="Mapa isométrico del campus. Usa el buscador para ubicar un lugar.">
            {/* Capa 1: imagen isométrica de alta resolución */}
            <Animated.View style={[estilos.lienzo, estiloCamara]}>
              <Image
                source={MapaCampusIso}
                resizeMode="stretch"
                resizeMethod="scale"
                fadeDuration={0}
                style={{ width: ANCHO_ISO * baseImagen, height: ALTO_ISO * baseImagen }}
              />
            </Animated.View>

            {/* Capa 2: resaltado vectorial nítido (viewBox asentado + delta) */}
            {mostrarOverlay ? (
              <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, estiloDelta]}>
                <CapaOverlaySvg
                  viewport={viewport}
                  camBase={camBase}
                  seleccionadoId={seleccionadoId}
                  tiposVisibles={tiposVisibles}
                />
              </Animated.View>
            ) : null}

            {/* Capa 3: etiquetas y pin nativos a escala 1× */}
            <CapaEtiquetas
              viewport={viewport}
              camBase={camBase}
              seleccionadoId={seleccionadoId}
              tiposVisibles={tiposVisibles}
              escala={escala}
              tx={tx}
              ty={ty}
            />
          </View>
        </GestureDetector>
      ) : null}
    </View>
  );
}

const CapaOverlaySvg = memo(function CapaOverlaySvg({
  viewport,
  camBase,
  seleccionadoId,
  tiposVisibles,
}: {
  viewport: Viewport;
  camBase: Camara;
  seleccionadoId: string | null;
  tiposVisibles: ReadonlySet<TipoLugar> | null;
}) {
  const b = escalaBase(viewport);
  const strokeBase = 2.5 / (b * camBase.escala);
  const vb = useMemo(() => viewBoxDeCamara(camBase, viewport), [camBase, viewport]);
  const filtrados = useMemo(
    () => (tiposVisibles ? LUGARES.filter((l) => tiposVisibles.has(l.tipo)) : []),
    [tiposVisibles],
  );
  const seleccionado = seleccionadoId ? lugarPorId(seleccionadoId) : undefined;
  const puntosSeleccionado = useMemo(
    () => (seleccionado ? aPuntosSvg(techoIso(seleccionado)) : null),
    [seleccionado],
  );

  return (
    <Svg
      width={viewport.ancho}
      height={viewport.alto}
      viewBox={vb}
      preserveAspectRatio="none">
      {tiposVisibles ? (
        <>
          <Rect
            x={-ANCHO_ISO}
            y={-ALTO_ISO}
            width={ANCHO_ISO * 3}
            height={ALTO_ISO * 3}
            fill="rgba(241, 244, 247, 0.56)"
          />
          {filtrados.map((lugar) => {
            const pal = PALETA_LUGAR[lugar.tipo];
            const esPlano = (lugar.pisos ?? 1) === 0;
            return (
              <Polygon
                key={lugar.id}
                points={aPuntosSvg(techoIso(lugar))}
                fill={pal.techo}
                fillOpacity={esPlano ? 0.35 : 0.78}
                stroke={pal.tinta}
                strokeWidth={strokeBase * 0.85}
                strokeLinejoin="round"
              />
            );
          })}
        </>
      ) : null}

      {puntosSeleccionado ? (
        <>
          <Polygon
            points={puntosSeleccionado}
            fill="none"
            stroke={COLORES_PLANO.borde}
            strokeWidth={strokeBase * 2.2}
            strokeLinejoin="round"
          />
          <Polygon
            points={puntosSeleccionado}
            fill="rgba(13, 77, 152, 0.34)"
            stroke={COLORES_PLANO.seleccion}
            strokeWidth={strokeBase}
            strokeLinejoin="round"
          />
        </>
      ) : null}
    </Svg>
  );
});

const CapaEtiquetas = memo(function CapaEtiquetas({
  viewport,
  camBase,
  seleccionadoId,
  tiposVisibles,
  escala,
  tx,
  ty,
}: {
  viewport: Viewport;
  camBase: Camara;
  seleccionadoId: string | null;
  tiposVisibles: ReadonlySet<TipoLugar> | null;
  escala: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
}) {
  const rotulos = useMemo(
    () => rotulosVisiblesIso(LUGARES, camBase, viewport, { seleccionadoId, tiposVisibles }),
    [camBase, viewport, seleccionadoId, tiposVisibles],
  );
  const seleccionado = seleccionadoId ? lugarPorId(seleccionadoId) : undefined;
  const conFiltro = tiposVisibles !== null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {rotulos.map((rotulo) => (
        <EtiquetaIso
          key={rotulo.id}
          rotulo={rotulo}
          conFiltro={conFiltro}
          escala={escala}
          tx={tx}
          ty={ty}
          viewport={viewport}
        />
      ))}
      {seleccionado ? (
        <PinSeleccion
          lugar={seleccionado}
          escala={escala}
          tx={tx}
          ty={ty}
          viewport={viewport}
        />
      ) : null}
    </View>
  );
});

const EtiquetaIso = memo(function EtiquetaIso({
  rotulo,
  conFiltro,
  escala,
  tx,
  ty,
  viewport,
}: {
  rotulo: RotuloIso;
  conFiltro: boolean;
  escala: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  viewport: Viewport;
}) {
  const [px, py] = rotulo.posicionIso;
  const estiloPos = useAnimatedStyle(() => {
    const [sx, sy] = planoAPantalla(
      px,
      py,
      { escala: escala.value, tx: tx.value, ty: ty.value },
      viewport,
    );
    return { transform: [{ translateX: sx }, { translateY: sy }] };
  }, [px, py, viewport]);

  const atenuada = conFiltro && !rotulo.destacado;

  return (
    <Animated.View pointerEvents="none" style={[estilos.anclaEtiqueta, estiloPos]}>
      <View
        style={[
          estilos.pildora,
          rotulo.seleccionado && estilos.pildoraSeleccionada,
          atenuada && estilos.pildoraAtenuada,
        ]}>
        <Text
          numberOfLines={1}
          style={[
            estilos.textoPildora,
            rotulo.seleccionado && estilos.textoPildoraSeleccionada,
          ]}>
          {rotulo.texto}
        </Text>
      </View>
    </Animated.View>
  );
});

const PinSeleccion = memo(function PinSeleccion({
  lugar,
  escala,
  tx,
  ty,
  viewport,
}: {
  lugar: Lugar;
  escala: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  viewport: Viewport;
}) {
  const [cx] = centroTechoIso(lugar);
  const cy = cajaIsoDe(lugar).minY;

  const estiloPos = useAnimatedStyle(() => {
    const [sx, sy] = planoAPantalla(
      cx,
      cy,
      { escala: escala.value, tx: tx.value, ty: ty.value },
      viewport,
    );
    return { transform: [{ translateX: sx }, { translateY: sy }] };
  }, [cx, cy, viewport]);

  return (
    <Animated.View pointerEvents="none" style={[estilos.anclaPin, estiloPos]}>
      <View style={estilos.pin}>
        <MapPinIcon size={16} color={COLORES_PLANO.seleccionTinta} weight="fill" />
      </View>
    </Animated.View>
  );
});

const estilos = StyleSheet.create({
  contenedor: { flex: 1, overflow: 'hidden', backgroundColor: COLORES_PLANO.fondo },
  escena: { flex: 1 },
  lienzo: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  anclaEtiqueta: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 240,
    height: 28,
    marginLeft: -120,
    marginTop: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pildora: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.12)',
    ...elevation.sm,
  },
  pildoraSeleccionada: {
    backgroundColor: COLORES_PLANO.seleccion,
    borderColor: COLORES_PLANO.borde,
  },
  pildoraAtenuada: {
    opacity: 0.45,
  },
  textoPildora: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    lineHeight: 14,
    color: '#1E293B',
  },
  textoPildoraSeleccionada: {
    color: COLORES_PLANO.seleccionTinta,
  },
  anclaPin: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 32,
    height: 32,
    marginLeft: -16,
    marginTop: -28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    width: 28,
    height: 28,
    borderRadius: radius.pill,
    backgroundColor: COLORES_PLANO.seleccion,
    borderWidth: 2,
    borderColor: COLORES_PLANO.borde,
    alignItems: 'center',
    justifyContent: 'center',
    ...elevation.sm,
  },
});
