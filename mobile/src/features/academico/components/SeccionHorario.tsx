import { useEffect, useMemo, useRef, useState } from 'react';import {
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { router } from 'expo-router';
import { InfoIcon } from 'phosphor-react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { colors, radius, spacing, touchTarget } from '@/shared/ui';
import {
  Card,
  CargandoSeccion,
  EmptyState,
  PressableScale,
  ThemedButton,
  ThemedText,
  ThemedView,
} from '@/shared/ui';
import { diaIsoHoy, nombreDia } from '../helpers';
import {
  ALTO_BLOQUE_HORARIO,
  ALTO_HOJA_SIN_CLASES,
  ALTO_RECESO_HORARIO,
  DIAS_SEMANA_HORARIO,
  alturaFilasHorario,
  construirHorarioSemanal,
  obtenerVentanaHorarioDia,
} from '../horario-bloques';
import { GrillaDia } from './GrillaDia';
import type { MateriaActualDTO } from '../types';

export interface SeccionHorarioProps {
  actuales: MateriaActualDTO[];
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRefetch: () => void;
  paddingBottom: number;
}

/**
 * Sección "Horario" de la tab Clases: tira fija semanal (LUN–DOM) con
 * indicadores de días con clases y un pager horizontal de 7 hojas — una por
 * día, cada una con su eje de horas recortado al rango real de clases. La
 * tira hace de indicador de página: al deslizar, el chip activo sigue al
 * gesto; al tocar un chip, la hoja viaja hasta ese día.
 */
export function SeccionHorario({
  actuales,
  isPending,
  isError,
  isRefetching,
  onRefetch,
  paddingBottom,
}: SeccionHorarioProps) {
  const [diaSeleccionado, setDiaSeleccionado] = useState<number | null>(null);
  const [anchoPagina, setAnchoPagina] = useState(0);
  const scrollRef = useRef<ScrollView>(null);
  /** Último día activo para posicionar el pager sin depender del closure. */
  const diaActivoRef = useRef(1);
  const posicionado = useRef(false);
  const anchoPrevio = useRef(0);
  /** Destino de un salto por chip: los días intermedios del scroll se ignoran. */
  const destinoScroll = useRef<number | null>(null);
  const reducido = useReducedMotion();

  const hoyIso = diaIsoHoy();
  const ahora = new Date();
  const horario = useMemo(() => construirHorarioSemanal(actuales), [actuales]);
  const diaActivo = diaSeleccionado ?? hoyIso;
  const esHoy = diaActivo === hoyIso;
  diaActivoRef.current = diaActivo;

  // Una hoja por día: cada una trae su propia ventana recortada y su alto.
  const hojas = useMemo(
    () =>
      DIAS_SEMANA_HORARIO.map((dia) => {
        const sesiones = horario.porDia[dia.iso] ?? [];
        const ventana = obtenerVentanaHorarioDia(sesiones);
        const alto =
          sesiones.length === 0
            ? ALTO_HOJA_SIN_CLASES
            : alturaFilasHorario(ventana.filas, ALTO_BLOQUE_HORARIO, ALTO_RECESO_HORARIO);
        return { dia, sesiones, ventana, alto };
      }),
    [horario],
  );
  const alturaActiva = (hojas.find((hoja) => hoja.dia.iso === diaActivo) ?? hojas[0]!).alto;

  // El alto de la tarjeta sigue al de la hoja activa: al asentarse el gesto,
  // la tarjeta "respira" hasta el recorte del nuevo día. Con motion reducido
  // el cambio es instantáneo.
  const altoHoja = useSharedValue(alturaActiva);
  useEffect(() => {
    if (reducido) {
      altoHoja.value = alturaActiva;
      return;
    }
    altoHoja.value = withTiming(alturaActiva, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [alturaActiva, reducido, altoHoja]);
  const estiloAlto = useAnimatedStyle(() => ({ height: altoHoja.value }));

  // Al cambiar el ancho (rotación/desktop) el pager vuelve a posicionarse en
  // la hoja activa sin animar: los offsets de página dependen del ancho.
  useEffect(() => {
    if (anchoPagina <= 0) return;
    const previo = anchoPrevio.current;
    anchoPrevio.current = anchoPagina;
    posicionado.current = false;
    if (previo <= 0 || previo === anchoPagina) return;
    scrollRef.current?.scrollTo({
      x: (diaActivoRef.current - 1) * anchoPagina,
      animated: false,
    });
  }, [anchoPagina]);

  function irADetalle(materiaId: string) {
    router.push(`/academico/materias/${materiaId}` as Parameters<typeof router.push>[0]);
  }

  function medirPagina(evento: LayoutChangeEvent) {
    const ancho = evento.nativeEvent.layout.width;
    if (ancho > 0 && Math.abs(ancho - anchoPagina) > 1) {
      setAnchoPagina(ancho);
    }
  }

  /** Chip de la tira: selecciona y anima la hoja hasta ese día. */
  function irADia(iso: number) {
    setDiaSeleccionado(iso);
    destinoScroll.current = iso;
    scrollRef.current?.scrollTo({ x: (iso - 1) * anchoPagina, animated: true });
  }

  /**
   * Gesto de swipe: el día activo se deriva del offset redondeado. Se usa
   * `onScroll` (y no `onMomentumScrollEnd`) porque react-native-web no emite
   * eventos de momentum: la web también tiene que seguir el gesto. Durante un
   * salto por chip se descartan los días intermedios del recorrido.
   */
  function alDesplazar(evento: NativeSyntheticEvent<NativeScrollEvent>) {
    if (anchoPagina <= 0) return;
    const indice = Math.round(evento.nativeEvent.contentOffset.x / anchoPagina);
    const iso = Math.max(1, Math.min(DIAS_SEMANA_HORARIO.length, indice + 1));
    if (destinoScroll.current !== null) {
      if (iso !== destinoScroll.current) return;
      destinoScroll.current = null;
    }
    if (iso !== diaActivo) setDiaSeleccionado(iso);
  }

  /** Primer posicionamiento del pager (el contenido ya tiene ancho medido). */
  function posicionarPager() {
    if (posicionado.current || anchoPagina <= 0) return;
    posicionado.current = true;
    scrollRef.current?.scrollTo({
      x: (diaActivoRef.current - 1) * anchoPagina,
      animated: false,
    });
  }

  if (isPending) {
    return (
      <EstadoLocal>
        <CargandoSeccion />
      </EstadoLocal>
    );
  }

  if (isError) {
    return (
      <EstadoLocal gap>
        <ThemedText tone="secondary">No se pudo cargar tu horario.</ThemedText>
        <ThemedButton title="Reintentar" variant="tonal" size="sm" onPress={onRefetch} />
      </EstadoLocal>
    );
  }

  if (actuales.length === 0) {
    return (
      <ScrollView
        contentContainerStyle={[estilos.scroll, { paddingTop: spacing.md, paddingBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefetch}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <EmptyState
          title="Sin horario disponible"
          message="Cuando UNIMAR publique tus materias en curso, tu horario semanal aparecerá aquí."
        />
      </ScrollView>
    );
  }

  if (!horario.tieneBloquesEstructurados) {
    return (
      <ScrollView
        contentContainerStyle={[estilos.scroll, { paddingTop: spacing.md, paddingBottom }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={onRefetch}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <Card style={estilos.avisoFallback}>
          <InfoIcon size={18} color={colors.brand.primary} />
          <ThemedText variant="bodySm" tone="secondary" style={estilos.avisoFallbackTexto}>
            Tu sede aún no envía bloques estructurados para la grilla; aquí tienes el resumen por
            materia.
          </ThemedText>
        </Card>
        <View style={estilos.listaFallback}>
          {actuales.map((materia) => (
            <PressableScale
              key={materia.id}
              accessibilityRole="button"
              accessibilityLabel={`Detalle de ${materia.nombre}`}
              onPress={() => irADetalle(materia.id)}>
              <Card style={estilos.tarjetaFallback}>
                <ThemedText variant="subtitle" weight="semibold" numberOfLines={2}>
                  {materia.nombre}
                </ThemedText>
                <ThemedText variant="bodySm" tone="secondary" numberOfLines={1}>
                  {materia.profesor} · Aula {materia.aula}
                </ThemedText>
                <ThemedText variant="caption" tone="secondary">
                  {materia.horario}
                </ThemedText>
              </Card>
            </PressableScale>
          ))}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={[estilos.scroll, { paddingTop: spacing.md, paddingBottom }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefetch}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }>
      <Card padding="zero">
        <View style={estilos.recorteTarjeta}>
          {/* Cabecera unificada del documento: título del día + tira de 7 días sobre blanco puro */}
          <View style={estilos.cabeceraTarjeta}>
            <View style={estilos.encabezadoDia}>
              <ThemedText variant="subtitle" weight="semibold" accessibilityRole="header">
                {nombreDia(diaActivo)}
              </ThemedText>
              {esHoy ? (
                <View style={estilos.pillHoy}>
                  <ThemedText variant="caption" weight="semibold" style={estilos.pillHoyTexto}>
                    HOY
                  </ThemedText>
                </View>
              ) : null}
            </View>

            <View
              accessibilityRole="tablist"
              accessibilityLabel="Días de la semana"
              style={estilos.tiraDias}>
              {DIAS_SEMANA_HORARIO.map((dia) => {
                const esSeleccionado = dia.iso === diaActivo;
                const esHoyDia = dia.iso === hoyIso;
                const sesionesDelDia = horario.porDia[dia.iso] ?? [];
                const tieneClases = sesionesDelDia.length > 0;
                const conteoTexto =
                  sesionesDelDia.length === 0
                    ? 'sin clases'
                    : sesionesDelDia.length === 1
                      ? '1 clase'
                      : `${sesionesDelDia.length} clases`;

                return (
                  <Pressable
                    key={dia.iso}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: esSeleccionado }}
                    accessibilityLabel={`${dia.nombre}${esHoyDia ? ', hoy' : ''}, ${conteoTexto}`}
                    onPress={() => irADia(dia.iso)}
                    style={estilos.chipDia}>
                    <View
                      style={[
                        estilos.circuloDia,
                        esSeleccionado
                          ? estilos.circuloSeleccionado
                          : esHoyDia
                            ? estilos.circuloHoy
                            : null,
                      ]}>
                      <ThemedText
                        variant="caption"
                        weight="semibold"
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.15}
                        style={{
                          color: esSeleccionado
                            ? colors.text.onPrimary
                            : esHoyDia
                              ? colors.brand.primary
                              : colors.text.primary,
                        }}>
                        {dia.corto}
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        estilos.puntoDia,
                        {
                          backgroundColor: tieneClases ? colors.brand.primary : 'transparent',
                        },
                      ]}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={estilos.divisorCabecera} />

          {/*
           * Ala del pager: el alto sigue al de la hoja activa (cada jornada
           * se recorta distinto) con una transición corta — la tarjeta
           * "asienta" al terminar de pasar la página. La hoja entrante más
           * alta se recorta contra el borde hasta que el gesto se asienta.
           */}
          <View style={estilos.paginador} onLayout={medirPagina}>
            <Animated.View style={[estilos.hoja, estiloAlto]}>
              {anchoPagina > 0 ? (
                <ScrollView
                  ref={scrollRef}
                  horizontal
                  pagingEnabled
                  snapToInterval={anchoPagina}
                  decelerationRate="fast"
                  directionalLockEnabled
                  showsHorizontalScrollIndicator={false}
                  onScroll={alDesplazar}
                  onScrollBeginDrag={() => {
                    destinoScroll.current = null;
                  }}
                  onContentSizeChange={posicionarPager}
                  scrollEventThrottle={16}
                  contentContainerStyle={estilos.tiraHojas}>
                  {hojas.map((hoja) => {
                    const activa = hoja.dia.iso === diaActivo;
                    return (
                      <View
                        key={hoja.dia.iso}
                        testID={`hoja-dia-${hoja.dia.iso}`}
                        style={[estilos.hojaDia, { width: anchoPagina }]}
                        accessibilityElementsHidden={!activa}
                        importantForAccessibility={
                          activa ? 'auto' : 'no-hide-descendants'
                        }>
                        <GrillaDia
                          sesiones={hoja.sesiones}
                          filas={hoja.ventana.filas}
                          filaOrigen={hoja.ventana.filaOrigen}
                          ancho={anchoPagina}
                          nombreDelDia={hoja.dia.nombre}
                          esHoy={hoja.dia.iso === hoyIso}
                          ahora={ahora}
                          onPressMateria={irADetalle}
                        />
                      </View>
                    );
                  })}
                </ScrollView>
              ) : null}
            </Animated.View>
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

function EstadoLocal({
  children,
  gap = false,
}: {
  children: React.ReactNode;
  gap?: boolean;
}) {
  return (
    <ThemedView variant="base" style={[estilos.estado, gap && estilos.estadoConGap]}>
      {children}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  estado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.bg.canvas,
  },
  estadoConGap: {
    gap: spacing.lg,
  },
  recorteTarjeta: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  cabeceraTarjeta: {
    backgroundColor: colors.bg.surface,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  encabezadoDia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  tiraDias: {
    flexDirection: 'row',
    paddingHorizontal: spacing.sm,
    gap: 2,
  },
  chipDia: {
    flex: 1,
    minHeight: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  circuloDia: {
    width: 38,
    height: 38,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg.surface,
  },
  circuloSeleccionado: {
    backgroundColor: colors.brand.primary,
  },
  circuloHoy: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  puntoDia: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  pillHoy: {
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillHoyTexto: {
    color: colors.brand.primary,
    letterSpacing: 0.8,
  },
  divisorCabecera: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
  },
  paginador: {
    width: '100%',
  },
  hoja: {
    width: '100%',
    overflow: 'hidden',
  },
  tiraHojas: {
    alignItems: 'flex-start',
  },
  hojaDia: {
    alignSelf: 'flex-start',
  },
  avisoFallback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  avisoFallbackTexto: {
    flex: 1,
  },
  listaFallback: {
    gap: spacing.md,
  },
  tarjetaFallback: {
    gap: spacing.xs,
  },
});
