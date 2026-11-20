import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { CaretLeftIcon, CaretRightIcon, InfoIcon } from 'phosphor-react-native';

import { colors, elevation, highlight, radius, spacing, touchTarget } from '@/shared/ui';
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
  DIAS_SEMANA_HORARIO,
  alturaFilasHorario,
  calcularPosicionEnGrid,
  construirHorarioSemanal,
  formatearHora12,
  formatearRango12,
  obtenerVentanaHorarioDia,
  type ClaseEnHorario,
} from '../horario-bloques';
import type { MateriaActualDTO } from '../types';

const ANCHO_COLUMNA_HORA = 74;
const ALTO_HEADER_DIAS = 40;
const ALTO_BLOQUE = 56;
const ALTO_RECESO = 24;
const FONDO_COLUMNA_HOY = `${colors.brand.surfaceBlue}59`;

export interface SeccionHorarioProps {
  actuales: MateriaActualDTO[];
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRefetch: () => void;
  paddingBottom: number;
}

/**
 * Sección "Horario" de la tab Clases: una jornada por pantalla, elegida desde
 * el navegador de día. La grilla conserva los bloques oficiales y el tratamiento
 * cromático por materia, pero recorta las horas vacías anteriores a la primera
 * clase y posteriores a la última para evitar una jornada de scroll en blanco.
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
  const [anchoDia, setAnchoDia] = useState(0);

  const hoyIso = diaIsoHoy();
  const horario = useMemo(() => construirHorarioSemanal(actuales), [actuales]);
  const diaActivo = diaSeleccionado ?? hoyIso;
  const sesionesDia = horario.porDia[diaActivo] ?? [];
  const ventanaDia = obtenerVentanaHorarioDia(sesionesDia);
  const alturaVisible = alturaFilasHorario(ventanaDia.filas, ALTO_BLOQUE, ALTO_RECESO);

  const esHoy = diaActivo === hoyIso;
  const indiceDiaActivo = DIAS_SEMANA_HORARIO.findIndex((dia) => dia.iso === diaActivo);
  const diaAnterior =
    indiceDiaActivo > 0 ? DIAS_SEMANA_HORARIO[indiceDiaActivo - 1] : undefined;
  const diaSiguiente =
    indiceDiaActivo >= 0 && indiceDiaActivo < DIAS_SEMANA_HORARIO.length - 1
      ? DIAS_SEMANA_HORARIO[indiceDiaActivo + 1]
      : undefined;

  function irADetalle(materiaId: string) {
    router.push(`/academico/materias/${materiaId}` as Parameters<typeof router.push>[0]);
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
      stickyHeaderIndices={[0]}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefetch}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }>
      {/* La selección de día permanece disponible incluso en jornadas largas. */}
      <View style={estilos.navegacionDias}>
        <View style={estilos.barraDia}>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={
              diaAnterior ? `Día anterior: ${diaAnterior.nombre}` : 'Día anterior no disponible'
            }
            accessibilityState={{ disabled: !diaAnterior }}
            disabled={!diaAnterior}
            hitSlop={8}
            onPress={() => {
              if (diaAnterior) setDiaSeleccionado(diaAnterior.iso);
            }}
            style={estilos.botonNavegacionDia}>
            <CaretLeftIcon
              size={22}
              color={diaAnterior ? colors.brand.primary : colors.border.strong}
            />
          </PressableScale>

          <View style={estilos.identidadDia} accessibilityLiveRegion="polite">
            <View style={estilos.filaNombreDia}>
              <ThemedText
                variant="subtitle"
                weight="semibold"
                accessibilityRole="header"
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
                style={estilos.nombreDiaActivo}>
                {nombreDia(diaActivo)}
              </ThemedText>
              {esHoy ? (
                <View style={estilos.pillHoy}>
                  <ThemedText
                    variant="caption"
                    weight="semibold"
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.15}
                    style={estilos.pillHoyTexto}>
                    Hoy
                  </ThemedText>
                </View>
              ) : null}
            </View>
            {!esHoy ? (
              <View style={estilos.metaDia}>
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel="Volver a hoy"
                  hitSlop={8}
                  onPress={() => setDiaSeleccionado(null)}>
                  <ThemedText
                    variant="caption"
                    weight="semibold"
                    numberOfLines={1}
                    maxFontSizeMultiplier={1.15}
                    style={estilos.enlaceHoy}>
                    Volver a hoy
                  </ThemedText>
                </PressableScale>
              </View>
            ) : null}
          </View>

          <PressableScale
            accessibilityRole="button"
            accessibilityLabel={
              diaSiguiente ? `Día siguiente: ${diaSiguiente.nombre}` : 'Día siguiente no disponible'
            }
            accessibilityState={{ disabled: !diaSiguiente }}
            disabled={!diaSiguiente}
            hitSlop={8}
            onPress={() => {
              if (diaSiguiente) setDiaSeleccionado(diaSiguiente.iso);
            }}
            style={estilos.botonNavegacionDia}>
            <CaretRightIcon
              size={22}
              color={diaSiguiente ? colors.brand.primary : colors.border.strong}
            />
          </PressableScale>
        </View>
      </View>

      {sesionesDia.length === 0 ? (
        <EmptyState
          title={esHoy ? 'Sin clases hoy' : 'Sin clases este día'}
          message={`No tienes sesiones registradas para el ${nombreDia(diaActivo).toLowerCase()}.`}
          style={estilos.vacioDia}
        />
      ) : (
        <Card padding="zero">
          <View style={estilos.recorteGrilla}>
            {/* El eje conserva solo las horas necesarias para la jornada activa. */}
            <View style={estilos.ejeHoras}>
              <View style={estilos.cabeceraHora}>
                <ThemedText variant="caption" weight="semibold" tone="secondary">
                  Hora
                </ThemedText>
              </View>
              {ventanaDia.filas.map((fila) =>
                fila.tipo === 'bloque' ? (
                  <View key={fila.id} style={estilos.celdaHoraBloque}>
                    <ThemedText
                      variant="caption"
                      weight="medium"
                      maxFontSizeMultiplier={1.1}
                      numberOfLines={1}>
                      {formatearHora12(fila.inicio)}
                    </ThemedText>
                    <ThemedText
                      variant="caption"
                      tone="secondary"
                      maxFontSizeMultiplier={1.1}
                      numberOfLines={1}>
                      {formatearHora12(fila.fin)}
                    </ThemedText>
                  </View>
                ) : (
                  <View key={fila.id} style={estilos.celdaHoraReceso}>
                    <ThemedText
                      variant="caption"
                      tone="secondary"
                      maxFontSizeMultiplier={1.1}
                      numberOfLines={1}>
                      {fila.etiqueta}
                    </ThemedText>
                  </View>
                ),
              )}
            </View>

            {/* Una columna ancha evita el scroll horizontal y los nombres cortados. */}
            <View style={estilos.diaUnico}>
              <View style={[estilos.cabeceraDia, esHoy && estilos.cabeceraDiaHoy]}>
                <ThemedText variant="caption" weight="semibold" tone="secondary">
                  Día
                </ThemedText>
              </View>

              <View
                style={[estilos.cuerpoDia, { height: alturaVisible }]}
                onLayout={(evento) => {
                  const ancho = evento.nativeEvent.layout.width;
                  if (ancho > 0 && Math.abs(ancho - anchoDia) > 1) {
                    setAnchoDia(ancho);
                  }
                }}>
                {ventanaDia.filas.map((fila) => (
                  <View
                    key={fila.id}
                    style={[
                      fila.tipo === 'bloque' ? estilos.celdaFondoBloque : estilos.celdaFondoReceso,
                      fila.tipo === 'bloque' && esHoy && estilos.celdaFondoHoy,
                    ]}
                  />
                ))}

                {anchoDia > 0
                  ? sesionesDia.map((clase) => (
                      <BloqueClaseCard
                        key={clase.id}
                        clase={clase}
                        nombreDelDia={nombreDia(diaActivo)}
                        anchoColumna={anchoDia}
                        filaOrigen={ventanaDia.filaOrigen}
                        onPress={() => irADetalle(clase.materia.id)}
                      />
                    ))
                  : null}
              </View>
            </View>
          </View>
        </Card>
      )}
    </ScrollView>
  );
}

function BloqueClaseCard({
  clase,
  nombreDelDia,
  anchoColumna,
  filaOrigen,
  onPress,
}: {
  clase: ClaseEnHorario;
  nombreDelDia: string;
  anchoColumna: number;
  filaOrigen: number;
  onPress: () => void;
}) {
  const pos = calcularPosicionEnGrid(
    clase.filaInicio,
    clase.filaFin,
    ALTO_BLOQUE,
    ALTO_RECESO,
    filaOrigen,
  );
  const margenH = 3;
  const anchoDisponible = anchoColumna - margenH * 2;
  const anchoCarril = anchoDisponible / clase.totalCarriles;
  const left = margenH + clase.carril * anchoCarril;
  const width = Math.max(24, anchoCarril - (clase.totalCarriles > 1 ? 2 : 0));
  const rango = formatearRango12(clase.horaInicio, clase.horaFin);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${clase.materia.nombre}, ${nombreDelDia}, ${rango}${clase.aula ? `, aula ${clase.aula}` : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.bloqueClase,
        {
          top: pos.top + 2,
          left,
          width,
          height: Math.max(20, pos.height - 4),
          backgroundColor: clase.paleta.fondo,
          borderColor: clase.paleta.borde,
        },
        pressed && { opacity: 0.85 },
      ]}>
      <View style={[estilos.espinaClase, { backgroundColor: clase.paleta.acento }]} />
      <View style={estilos.contenidoClase}>
        <ThemedText
          variant="caption"
          weight="semibold"
          numberOfLines={clase.cantidadBloques >= 2 ? 2 : 1}
          maxFontSizeMultiplier={1.15}
          style={{ color: clase.paleta.texto }}>
          {clase.materia.nombre}
        </ThemedText>
        {clase.aula ? (
          <ThemedText
            variant="caption"
            weight="medium"
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={estilos.aulaClase}>
            {clase.aula}
          </ThemedText>
        ) : null}
        {clase.cantidadBloques >= 2 && clase.totalCarriles === 1 ? (
          <ThemedText
            variant="caption"
            tone="secondary"
            numberOfLines={2}
            maxFontSizeMultiplier={1.1}>
            {rango}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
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
  navegacionDias: {
    backgroundColor: colors.bg.canvas,
    paddingBottom: spacing.xs,
  },
  barraDia: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    padding: spacing.xs,
    ...elevation.sm,
    ...highlight.sm,
  },
  botonNavegacionDia: {
    width: touchTarget.min,
    height: touchTarget.min,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  identidadDia: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    paddingHorizontal: spacing.xs,
  },
  filaNombreDia: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    maxWidth: '100%',
  },
  nombreDiaActivo: {
    flexShrink: 1,
    color: colors.brand.primary,
  },
  pillHoy: {
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  pillHoyTexto: {
    color: colors.brand.primary,
  },
  metaDia: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 16,
  },
  enlaceHoy: {
    color: colors.brand.primary,
  },
  recorteGrilla: {
    borderRadius: radius.card,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  ejeHoras: {
    width: ANCHO_COLUMNA_HORA,
    backgroundColor: colors.bg.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border.subtle,
  },
  cabeceraHora: {
    height: ALTO_HEADER_DIAS,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg.sunken,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaHoraBloque: {
    height: ALTO_BLOQUE,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaHoraReceso: {
    height: ALTO_RECESO,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg.sunken,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  diaUnico: {
    flex: 1,
    minWidth: 0,
  },
  cabeceraDia: {
    height: ALTO_HEADER_DIAS,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.bg.sunken,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  cabeceraDiaHoy: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  cuerpoDia: {
    position: 'relative',
  },
  celdaFondoBloque: {
    height: ALTO_BLOQUE,
    backgroundColor: colors.bg.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaFondoReceso: {
    height: ALTO_RECESO,
    backgroundColor: colors.bg.sunken,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaFondoHoy: {
    backgroundColor: FONDO_COLUMNA_HOY,
  },
  bloqueClase: {
    position: 'absolute',
    flexDirection: 'row',
    borderRadius: radius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  espinaClase: {
    width: 3,
    alignSelf: 'stretch',
  },
  contenidoClase: {
    flex: 1,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: spacing.xs,
    gap: 2,
  },
  aulaClase: {
    color: colors.text.primary,
  },
  vacioDia: {
    paddingTop: spacing.xxl,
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
