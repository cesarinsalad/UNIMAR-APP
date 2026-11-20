import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { InfoIcon } from 'phosphor-react-native';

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
  DIAS_SEMANA_HORARIO,
  alturaFilasHorario,
  calcularPosicionEnGrid,
  construirHorarioSemanal,
  estaEnCurso,
  formatearHora12,
  formatearRango12,
  obtenerVentanaHorarioDia,
  type ClaseEnHorario,
} from '../horario-bloques';
import type { MateriaActualDTO } from '../types';

const ANCHO_COLUMNA_HORA = 76;
const ALTO_BLOQUE = 58;
const ALTO_RECESO = 24;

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
 * indicadores de días con clases para saltar en un toque, y grilla diaria
 * recortada al rango real de clases de esa jornada.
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
  const ahora = new Date();
  const horario = useMemo(() => construirHorarioSemanal(actuales), [actuales]);
  const diaActivo = diaSeleccionado ?? hoyIso;
  const sesionesDia = horario.porDia[diaActivo] ?? [];
  const ventanaDia = obtenerVentanaHorarioDia(sesionesDia);
  const alturaVisible = alturaFilasHorario(ventanaDia.filas, ALTO_BLOQUE, ALTO_RECESO);
  const esHoy = diaActivo === hoyIso;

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

            <View accessibilityRole="tablist" style={estilos.tiraDias}>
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
                    onPress={() => setDiaSeleccionado(dia.iso)}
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

          {sesionesDia.length === 0 ? (
            <EmptyState
              title={esHoy ? 'Sin clases hoy' : 'Sin clases este día'}
              message={`No tienes sesiones registradas para el ${nombreDia(diaActivo).toLowerCase()}.`}
              style={estilos.vacioEnTarjeta}
            />
          ) : (
            <View style={estilos.cuerpoGrilla}>
              {/* Eje de horas recortado a la ventana de clases del día */}
              <View style={estilos.ejeHoras}>
                {ventanaDia.filas.map((fila, indice) => {
                  const esUltima = indice === ventanaDia.filas.length - 1;
                  if (fila.tipo === 'bloque') {
                    return (
                      <View
                        key={fila.id}
                        style={[estilos.celdaHoraBloque, !esUltima && estilos.bordeInferior]}>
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
                    );
                  }
                  return (
                    <View
                      key={fila.id}
                      style={[estilos.celdaHoraReceso, !esUltima && estilos.bordeInferior]}>
                      <ThemedText
                        variant="caption"
                        tone="secondary"
                        maxFontSizeMultiplier={1.1}
                        numberOfLines={1}>
                        {fila.etiqueta}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>

              {/* Columna única del día seleccionado */}
              <View style={estilos.diaUnico}>
                <View
                  style={[estilos.cuerpoDia, { height: alturaVisible }]}
                  onLayout={(evento) => {
                    const ancho = evento.nativeEvent.layout.width;
                    if (ancho > 0 && Math.abs(ancho - anchoDia) > 1) {
                      setAnchoDia(ancho);
                    }
                  }}>
                  {ventanaDia.filas.map((fila, indice) => {
                    const esUltima = indice === ventanaDia.filas.length - 1;
                    return (
                      <View
                        key={fila.id}
                        style={[
                          fila.tipo === 'bloque'
                            ? estilos.celdaFondoBloque
                            : estilos.celdaFondoReceso,
                          !esUltima && estilos.bordeInferior,
                        ]}
                      />
                    );
                  })}

                  {anchoDia > 0
                    ? sesionesDia.map((clase) => (
                        <BloqueClaseCard
                          key={clase.id}
                          clase={clase}
                          nombreDelDia={nombreDia(diaActivo)}
                          anchoColumna={anchoDia}
                          filaOrigen={ventanaDia.filaOrigen}
                          enCurso={esHoy && estaEnCurso(clase, ahora)}
                          onPress={() => irADetalle(clase.materia.id)}
                        />
                      ))
                    : null}
                </View>
              </View>
            </View>
          )}
        </View>
      </Card>
    </ScrollView>
  );
}

function BloqueClaseCard({
  clase,
  nombreDelDia,
  anchoColumna,
  filaOrigen,
  enCurso,
  onPress,
}: {
  clase: ClaseEnHorario;
  nombreDelDia: string;
  anchoColumna: number;
  filaOrigen: number;
  enCurso: boolean;
  onPress: () => void;
}) {
  const pos = calcularPosicionEnGrid(
    clase.filaInicio,
    clase.filaFin,
    ALTO_BLOQUE,
    ALTO_RECESO,
    filaOrigen,
  );
  const margenH = 6;
  const margenV = 4;
  const anchoDisponible = anchoColumna - margenH * 2;
  const anchoCarril = anchoDisponible / clase.totalCarriles;
  const left = margenH + clase.carril * anchoCarril;
  const width = Math.max(24, anchoCarril - (clase.totalCarriles > 1 ? 4 : 0));
  const rango = formatearRango12(clase.horaInicio, clase.horaFin);

  const metaLinea =
    clase.totalCarriles > 1
      ? clase.aula
        ? `Aula ${clase.aula}`
        : undefined
      : [clase.aula ? `Aula ${clase.aula}` : null, clase.materia.profesor]
          .filter(Boolean)
          .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${clase.materia.nombre}, ${nombreDelDia}, ${rango}${clase.aula ? `, aula ${clase.aula}` : ''}${enCurso ? ', en curso' : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.bloqueClase,
        {
          top: pos.top + margenV,
          left,
          width,
          height: Math.max(24, pos.height - margenV * 2),
          backgroundColor: clase.paleta.fondo,
          borderColor: clase.paleta.borde,
        },
        pressed && { opacity: 0.85 },
      ]}>
      <View style={[estilos.espinaClase, { backgroundColor: clase.paleta.acento }]} />
      <View
        style={[
          estilos.contenidoClase,
          { paddingVertical: clase.cantidadBloques >= 2 ? spacing.sm : spacing.xs + 2 },
        ]}>
        <View style={estilos.filaTituloClase}>
          <ThemedText
            variant="bodySm"
            weight="semibold"
            numberOfLines={clase.cantidadBloques >= 2 ? 2 : 1}
            maxFontSizeMultiplier={1.15}
            style={[estilos.tituloClase, { color: clase.paleta.texto }]}>
            {clase.materia.nombre}
          </ThemedText>
          {enCurso ? (
            <View style={estilos.pillAhora}>
              <ThemedText
                variant="caption"
                weight="semibold"
                maxFontSizeMultiplier={1.1}
                style={{ color: clase.paleta.texto }}>
                Ahora
              </ThemedText>
            </View>
          ) : null}
        </View>
        {metaLinea ? (
          <ThemedText
            variant="caption"
            weight="medium"
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={estilos.metaClase}>
            {metaLinea}
          </ThemedText>
        ) : null}
        {clase.cantidadBloques >= 2 && clase.totalCarriles === 1 ? (
          <ThemedText
            variant="caption"
            tone="secondary"
            numberOfLines={1}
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
  cuerpoGrilla: {
    flexDirection: 'row',
  },
  ejeHoras: {
    width: ANCHO_COLUMNA_HORA,
    backgroundColor: colors.bg.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border.subtle,
  },
  bordeInferior: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaHoraBloque: {
    height: ALTO_BLOQUE,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celdaHoraReceso: {
    height: ALTO_RECESO,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg.sunken,
  },
  diaUnico: {
    flex: 1,
    minWidth: 0,
  },
  cuerpoDia: {
    position: 'relative',
  },
  celdaFondoBloque: {
    height: ALTO_BLOQUE,
    backgroundColor: colors.bg.surface,
  },
  celdaFondoReceso: {
    height: ALTO_RECESO,
    backgroundColor: colors.bg.sunken,
  },
  bloqueClase: {
    position: 'absolute',
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  espinaClase: {
    width: 3,
    alignSelf: 'stretch',
  },
  contenidoClase: {
    flex: 1,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  filaTituloClase: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  tituloClase: {
    flex: 1,
  },
  pillAhora: {
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  metaClase: {
    color: colors.text.primary,
  },
  vacioEnTarjeta: {
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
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
