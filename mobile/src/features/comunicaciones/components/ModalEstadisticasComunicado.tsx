import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { XIcon } from 'phosphor-react-native';

import {
  calcularTasasEstadisticas,
  useEstadisticas,
} from '../hooks/estadisticas';
import type { Comunicado } from '../types';
import { AnilloPorcentaje } from './estadisticas/AnilloPorcentaje';
import { EmbudoEstadisticas } from './estadisticas/EmbudoEstadisticas';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { ThemedView } from '@/shared/ui/ThemedView';
import { colors, radius, spacing } from '@/shared/ui/theme';

const VERDE_CLARO = '#4CAF50';

interface Props {
  /** null = modal cerrado. */
  comunicado: Pick<Comunicado, 'id' | 'titulo'> | null;
  onCerrar: () => void;
}

/**
 * Panel de rendimiento de una publicación publicada o archivada.
 *
 * Recepción = lecturas / audiencia notificada; interés = confirmaciones /
 * lecturas. La entrada, los anillos y el embudo se animan una sola vez; con
 * reduce-motion los valores finales aparecen de inmediato. Solo agregados:
 * nunca muestra quién leyó ni quién confirmó.
 */
export function ModalEstadisticasComunicado({ comunicado, onCerrar }: Props) {
  const { width, height } = useWindowDimensions();
  const reducido = useMovimientoReducido();
  const estadisticas = useEstadisticas(comunicado?.id ?? '', comunicado !== null);
  const abierto = comunicado !== null;

  const entrada = useRef(new Animated.Value(0)).current;
  const brillo = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!abierto) {
      entrada.setValue(0);
      brillo.setValue(0);
      return;
    }
    if (reducido) {
      entrada.setValue(1);
      return;
    }

    entrada.setValue(0);
    brillo.setValue(0);
    const aparicion = Animated.spring(entrada, {
      toValue: 1,
      damping: 18,
      stiffness: 180,
      mass: 0.9,
      useNativeDriver: true,
    });
    const destello = Animated.sequence([
      Animated.delay(320),
      Animated.timing(brillo, {
        toValue: 1,
        duration: 900,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);
    aparicion.start();
    destello.start();

    return () => {
      aparicion.stop();
      destello.stop();
    };
  }, [abierto, comunicado?.id, reducido, entrada, brillo]);

  const esAncho = width >= 760;
  const tamanoAnillo = esAncho ? 132 : width < 360 ? 84 : width < 400 ? 96 : 108;
  const desplazamientoBrillo = brillo.interpolate({
    inputRange: [0, 1],
    outputRange: [-180, width + 180],
  });
  const escala = entrada.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });
  const desplazamientoY = entrada.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });

  return (
    <Modal
      visible={abierto}
      transparent
      animationType="fade"
      onRequestClose={onCerrar}>
      <View style={estilos.fondo}>
        <Animated.View
          style={[
            estilos.envoltura,
            {
              maxHeight: height * 0.92,
              opacity: entrada,
              transform: [{ scale: escala }, { translateY: desplazamientoY }],
            },
          ]}>
          <ThemedView
            variant="card"
            style={[estilos.tarjeta, { maxHeight: height * 0.92 }]}>
            {/* Acento de cabecera y destello diagonal de entrada. */}
            <LinearGradient
              pointerEvents="none"
              colors={['#EDF4FC', 'rgba(237,244,252,0)']}
              style={estilos.haloCabecera}
            />
            {reducido ? null : (
              <Animated.View
                pointerEvents="none"
                style={[estilos.brillo, { transform: [{ translateX: desplazamientoBrillo }, { rotate: '18deg' }] }]}>
                <LinearGradient
                  colors={['transparent', 'rgba(255,255,255,0.9)', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={estilos.brilloRelleno}
                />
              </Animated.View>
            )}

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={estilos.scroll}
              contentContainerStyle={estilos.contenido}>
              <View style={estilos.cabecera}>
                <View style={estilos.cabeceraTextos}>
                  <ThemedText variant="caption" weight="semibold" style={estilos.eyebrow}>
                    Rendimiento de la publicación
                  </ThemedText>
                  <ThemedText variant="subtitle" weight="bold">
                    Estadísticas
                  </ThemedText>
                  <ThemedText variant="caption" tone="secondary" numberOfLines={2}>
                    {comunicado?.titulo}
                  </ThemedText>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cerrar estadísticas"
                  hitSlop={spacing.sm}
                  onPress={onCerrar}
                  style={({ pressed }) => [estilos.cerrar, pressed && estilos.presionado]}>
                  <XIcon size={18} color={colors.brand.primary} weight="bold" />
                </Pressable>
              </View>

              {comunicado === null ? null : estadisticas.isPending ? (
                <View style={estilos.estado}>
                  <ActivityIndicator color={colors.brand.primary} />
                  <ThemedText variant="caption" tone="secondary">
                    Cargando estadísticas...
                  </ThemedText>
                </View>
              ) : estadisticas.isError ? (
                <View style={estilos.estado}>
                  <ThemedText variant="bodySm" weight="semibold">
                    No se pudieron cargar las estadísticas.
                  </ThemedText>
                  <ThemedButton
                    title="Reintentar"
                    variant="tonal"
                    size="sm"
                    onPress={() => void estadisticas.refetch()}
                  />
                </View>
              ) : estadisticas.data ? (
                <ContenidoEstadisticas
                  key={comunicado.id}
                  datos={estadisticas.data}
                  animar={!reducido}
                  esAncho={esAncho}
                  tamanoAnillo={tamanoAnillo}
                />
              ) : null}

              <ThemedText variant="caption" tone="tertiary" style={estilos.pie}>
                Recepción = lecturas sobre la audiencia notificada · Interés = confirmaciones
                sobre lecturas.
              </ThemedText>
            </ScrollView>
          </ThemedView>
        </Animated.View>
      </View>
    </Modal>
  );
}

function ContenidoEstadisticas({
  datos,
  animar,
  esAncho,
  tamanoAnillo,
}: {
  datos: { lecturas: number; interesados: number; audiencia: number };
  animar: boolean;
  esAncho: boolean;
  tamanoAnillo: number;
}) {
  const tasas = calcularTasasEstadisticas(datos);
  const masAperturasQueNotificados = datos.audiencia > 0 && datos.lecturas > datos.audiencia;
  const lectores = datos.lecturas === 1 ? 'lector' : 'lectores';

  return (
    <View style={estilos.cuerpo}>
      <View style={[estilos.filaPrincipal, esAncho && estilos.filaPrincipalAncha]}>
        <View style={[estilos.anillos, esAncho && estilos.anillosAncho]}>
          <AnilloPorcentaje
            titulo="Recepción"
            porcentaje={tasas.recepcion}
            detalle={
              datos.audiencia > 0
                ? `Abrieron ${datos.lecturas} de ${datos.audiencia}`
                : 'Sin destinatarios registrados.'
            }
            color={colors.brand.primary}
            colorSecundario={colors.brand.primarySoft}
            tamano={tamanoAnillo}
            animar={animar}
            retraso={120}
          />
          <AnilloPorcentaje
            titulo="Interés"
            porcentaje={tasas.interes}
            detalle={
              datos.lecturas > 0
                ? `Confirmaron ${datos.interesados} de ${datos.lecturas} ${lectores}`
                : 'Aún no hay lecturas.'
            }
            color={colors.status.success}
            colorSecundario={VERDE_CLARO}
            tamano={tamanoAnillo}
            animar={animar}
            retraso={220}
          />
        </View>

        <View style={[esAncho && estilos.columnaEmbudoAncha]}>
          <EmbudoEstadisticas
            lecturas={datos.lecturas}
            interesados={datos.interesados}
            audiencia={datos.audiencia}
            animar={animar}
          />
        </View>
      </View>

      {masAperturasQueNotificados ? (
        <ThemedText variant="caption" tone="tertiary" style={estilos.nota}>
          Las aperturas pueden superar los notificados: el comunicado es legible por toda la
          comunidad.
        </ThemedText>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(8,20,38,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  envoltura: {
    width: '100%',
    maxWidth: 720,
  },
  tarjeta: {
    gap: spacing.md,
    overflow: 'hidden',
  },
  haloCabecera: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 150,
  },
  brillo: {
    position: 'absolute',
    top: -80,
    bottom: -80,
    width: 120,
  },
  brilloRelleno: {
    flex: 1,
  },
  scroll: {
    flexShrink: 1,
  },
  contenido: {
    gap: spacing.md,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  cabeceraTextos: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    color: colors.brand.primary,
    letterSpacing: 1.1,
    textTransform: 'uppercase',
  },
  cerrar: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presionado: {
    opacity: 0.7,
  },
  estado: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
  },
  cuerpo: {
    gap: spacing.md,
  },
  filaPrincipal: {
    gap: spacing.md,
  },
  filaPrincipalAncha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.lg,
  },
  anillos: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  anillosAncho: {
    flex: 1,
  },
  columnaEmbudoAncha: {
    flex: 1,
  },
  nota: {
    width: '100%',
  },
  pie: {
    textAlign: 'center',
  },
});
