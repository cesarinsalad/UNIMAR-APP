import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Pressable, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import {
  ArrowUpRightIcon,
  CalendarBlankIcon,
  CaretRightIcon,
  ClockIcon,
  MapPinIcon,
  UserIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import IsotipoUnimar from '../../../../assets/images/unimar/isotipo-blanco.png';

import { hrefMapa } from '@/shared/lib/mapa';
import { colors, elevation, radius, spacing } from '@/shared/ui';
import { Card, PressableScale, ThemedButton, ThemedText } from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import { formatearHora12, formatearRango12 } from '../horario-bloques';
import {
  etiquetaCuenta,
  etiquetaDiaClase,
  progresoClase,
  type ProximaClase,
} from '../proxima-clase';

function hhmm24(d: Date): string {
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function PuntoEnCurso() {
  const reducido = useMovimientoReducido();
  const pulso = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (reducido) {
      pulso.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulso, {
          toValue: 0.45,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(pulso, {
          toValue: 1,
          duration: 900,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulso, reducido]);

  return <Animated.View style={[estilos.puntoLive, { opacity: pulso }]} />;
}

export interface ProximaClaseCardProps {
  clase: ProximaClase | null;
  /** Referencia de reloj para día relativo y barra de progreso (inyectable). */
  ahora?: Date;
  /** Texto del estado vacío / error (roles sin horario o fallo de carga). */
  mensajeVacio?: string;
  /** Descripción secundaria opcional para el estado vacío o error. */
  descripcionVacio?: string;
  /** Marca la variante vacía como error recuperable. */
  esError?: boolean;
  /** Acción opcional del estado vacío (ej. ir a la Agenda o Reintentar). */
  accionVacio?: { etiqueta: string; onPress: () => void };
}

/**
 * Tarjeta hero del Home ("Pase Académico Institucional"): muestra la clase
 * en curso con progreso en vivo o la próxima ocurrencia con día relativo,
 * rango horario 12h y atajo táctil al aula en el mapa.
 */
export function ProximaClaseCard({
  clase,
  ahora,
  mensajeVacio = 'Sin clases próximas',
  descripcionVacio,
  esError = false,
  accionVacio,
}: ProximaClaseCardProps) {
  if (!clase) {
    return (
      <Card
        elevationKey="sm"
        fileRule={esError ? colors.status.danger : colors.brand.primary}
        paddingH="lg"
        paddingV="md">
        <View style={estilos.vaciaFila}>
          <View
            style={[
              estilos.vaciaIcono,
              esError ? estilos.vaciaIconoError : estilos.vaciaIconoNormal,
            ]}>
            {esError ? (
              <WarningCircleIcon size={22} color={colors.status.danger} weight="duotone" />
            ) : (
              <CalendarBlankIcon size={22} color={colors.brand.primary} weight="duotone" />
            )}
          </View>
          <View style={estilos.vaciaTexto}>
            <ThemedText variant="subtitle" weight="semibold">
              {mensajeVacio}
            </ThemedText>
            <ThemedText variant="bodySm" tone="secondary">
              {descripcionVacio ?? 'Tu horario no registra clases en los próximos días.'}
            </ThemedText>
          </View>
        </View>
        {accionVacio ? (
          <View style={estilos.vaciaAccion}>
            <ThemedButton
              title={accionVacio.etiqueta}
              variant="tonal"
              size="sm"
              onPress={accionVacio.onPress}
            />
          </View>
        ) : null}
      </Card>
    );
  }

  const fechaAhora = ahora ?? new Date();
  const { materia, minutosRestantes, enCurso } = clase;
  const aula = (clase.aula ?? materia.aula)?.trim();
  const inicio24 = hhmm24(clase.inicio);
  const fin24 = hhmm24(clase.fin);
  const tieneRango = clase.fin.getTime() > clase.inicio.getTime();
  const progreso = progresoClase(clase, fechaAhora);

  const diaRelativo = etiquetaDiaClase(clase.inicio, fechaAhora);
  const etiquetaEstado = enCurso
    ? 'En curso'
    : diaRelativo === 'Hoy'
      ? `En ${etiquetaCuenta(minutosRestantes)}`
      : diaRelativo;

  const horarioTexto = tieneRango
    ? formatearRango12(inicio24, fin24)
    : formatearHora12(inicio24);

  const etiquetaAccesible = enCurso
    ? `${materia.nombre}. Clase en curso, ${horarioTexto}${aula ? `. Aula ${aula}` : ''}`
    : `${materia.nombre}. Próxima clase ${etiquetaEstado.toLowerCase()}, ${horarioTexto}${aula ? `. Aula ${aula}` : ''}`;

  function abrirMateria() {
    router.push(`/academico/materias/${materia.id}` as Parameters<typeof router.push>[0]);
  }

  return (
    <PressableScale
      onPress={abrirMateria}
      accessibilityRole="button"
      accessibilityLabel={etiquetaAccesible}>
      <View style={estilos.sombraCard}>
        <View style={estilos.interiorCard}>
          <LinearGradient
            colors={['#155DB1', '#0D4D98', '#082F63']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
          <View
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            style={estilos.marcaAgua}>
            <Image
              source={IsotipoUnimar}
              resizeMode="contain"
              style={estilos.isotipoMarcaAgua}
            />
          </View>

          <View style={estilos.filaSuperior}>
            <View style={estilos.pillEstado}>
              {enCurso ? (
                <PuntoEnCurso />
              ) : (
                <ClockIcon size={13} color={colors.brand.primary} weight="bold" />
              )}
              <ThemedText variant="caption" weight="semibold" style={estilos.textoPill}>
                {etiquetaEstado}
              </ThemedText>
            </View>
          </View>

          <View style={estilos.cuerpo}>
            <ThemedText variant="title" weight="bold" tone="onPrimary" numberOfLines={2}>
              {materia.nombre}
            </ThemedText>
            <ThemedText variant="caption" tone="onPrimary" style={estilos.metaSecundaria}>
              {horarioTexto}
            </ThemedText>

            {enCurso && progreso ? (
              <View style={estilos.progresoFila}>
                <View style={estilos.progresoTrack}>
                  <View
                    style={[
                      estilos.progresoRelleno,
                      { width: `${Math.max(4, Math.round(progreso.fraccion * 100))}%` },
                    ]}
                  />
                </View>
                <ThemedText variant="caption" weight="semibold" tone="onPrimary" style={estilos.quedan}>
                  {`Quedan ${etiquetaCuenta(progreso.minutosFaltantesFin)}`}
                </ThemedText>
              </View>
            ) : null}
          </View>

          <View style={estilos.pie}>
            <View style={estilos.profesorFila}>
              <UserIcon
                size={15}
                color={colors.text.onPrimary}
                weight="duotone"
                style={estilos.iconoProfesor}
              />
              <ThemedText
                variant="bodySm"
                tone="onPrimary"
                numberOfLines={1}
                style={estilos.textoProfesor}>
                {materia.profesor}
              </ThemedText>
            </View>

            {aula ? (
              <Pressable
                accessibilityRole="link"
                accessibilityLabel={`Ver aula ${aula} en el mapa`}
                onPress={(e) => {
                  e?.stopPropagation?.();
                  router.push(hrefMapa({ aula }));
                }}
                hitSlop={8}
                style={({ pressed }) => [
                  estilos.aulaBoton,
                  pressed && estilos.aulaBotonPresionado,
                ]}>
                <MapPinIcon size={14} color={colors.text.onPrimary} weight="fill" />
                <ThemedText variant="caption" weight="semibold" tone="onPrimary" numberOfLines={1}>
                  {aula}
                </ThemedText>
                <ArrowUpRightIcon
                  size={12}
                  color={colors.text.onPrimary}
                  weight="bold"
                  style={estilos.iconoEnlace}
                />
              </Pressable>
            ) : (
              <CaretRightIcon
                size={16}
                color={colors.text.onPrimary}
                weight="bold"
                style={estilos.iconoEnlace}
              />
            )}
          </View>
        </View>
      </View>
    </PressableScale>
  );
}

const estilos = StyleSheet.create({
  sombraCard: {
    borderRadius: radius.card,
    backgroundColor: colors.brand.primary,
    ...elevation.md,
  },
  interiorCard: {
    borderRadius: radius.card,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  marcaAgua: {
    position: 'absolute',
    top: -16,
    right: -22,
  },
  isotipoMarcaAgua: {
    width: 148,
    height: 148,
    opacity: 0.09,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillEstado: {
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  puntoLive: {
    width: 7,
    height: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.status.success,
  },
  textoPill: {
    color: colors.brand.primary,
    letterSpacing: 0.2,
  },
  cuerpo: {
    gap: spacing.xs,
  },
  metaSecundaria: {
    opacity: 0.82,
  },
  progresoFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  progresoTrack: {
    flex: 1,
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.22)',
    overflow: 'hidden',
  },
  progresoRelleno: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.white,
  },
  quedan: {
    opacity: 0.9,
  },
  pie: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(255,255,255,0.20)',
    paddingTop: spacing.md,
    marginTop: spacing.xs,
  },
  profesorFila: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  iconoProfesor: {
    opacity: 0.85,
  },
  textoProfesor: {
    flex: 1,
    opacity: 0.92,
  },
  aulaBoton: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.24)',
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  aulaBotonPresionado: {
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  iconoEnlace: {
    opacity: 0.85,
  },
  vaciaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  vaciaIcono: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vaciaIconoNormal: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  vaciaIconoError: {
    backgroundColor: '#FEE2E2',
  },
  vaciaTexto: {
    flex: 1,
    gap: 2,
  },
  vaciaAccion: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
});
