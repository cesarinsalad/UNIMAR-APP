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
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { ThemedView } from '@/shared/ui/ThemedView';
import { colors, radius, spacing } from '@/shared/ui/theme';

const AZUL_BRILLO = '#1B66C2';
const AZUL_PISTA = '#D4E4F7';
const NARANJA_BRILLO = '#FF9E3D';
const NARANJA_PISTA = '#FFE0C2';

interface Props {
  /** null = modal cerrado. */
  comunicado: Pick<Comunicado, 'id' | 'titulo'> | null;
  onCerrar: () => void;
}

/**
 * Panel de estadísticas de una publicación publicada o archivada.
 *
 * Lectura = personas notificadas que abrieron la publicación; Relevancia =
 * lectores que la marcaron como relevante. La entrada y los anillos se animan
 * una sola vez; con reduce-motion los valores finales aparecen de inmediato.
 * Solo agregados: nunca muestra quién leyó ni quién confirmó.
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

  const tamanoAnillo = width >= 520 ? 132 : width < 360 ? 88 : width < 400 ? 104 : 116;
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
                    Resumen de la publicación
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
                  tamanoAnillo={tamanoAnillo}
                />
              ) : null}

              <View style={estilos.pie}>
                <ThemedText variant="caption" tone="tertiary" style={estilos.pieLinea}>
                  <ThemedText variant="caption" tone="tertiary" weight="bold">
                    Lectura:
                  </ThemedText>{' '}
                  personas notificadas que abrieron la publicación.
                </ThemedText>
                <ThemedText variant="caption" tone="tertiary" style={estilos.pieLinea}>
                  <ThemedText variant="caption" tone="tertiary" weight="bold">
                    Relevancia:
                  </ThemedText>{' '}
                  lectores que la marcaron como relevante.
                </ThemedText>
              </View>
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
  tamanoAnillo,
}: {
  datos: { lecturas: number; interesados: number; audiencia: number };
  animar: boolean;
  tamanoAnillo: number;
}) {
  const tasas = calcularTasasEstadisticas(datos);
  const masAperturasQueNotificados = datos.audiencia > 0 && datos.lecturas > datos.audiencia;
  const notificados = datos.audiencia === 1 ? 'notificado' : 'notificados';
  const lectores = datos.lecturas === 1 ? 'lector' : 'lectores';

  return (
    <View style={estilos.cuerpo}>
      <View style={estilos.anillos}>
        <AnilloPorcentaje
          titulo="Lectura"
          porcentaje={tasas.recepcion}
          detalle={
            datos.audiencia > 0
              ? `${datos.lecturas} de ${datos.audiencia} ${notificados}`
              : 'Sin destinatarios'
          }
          color={colors.brand.primary}
          colorSecundario={AZUL_BRILLO}
          colorPista={AZUL_PISTA}
          tamano={tamanoAnillo}
          animar={animar}
          retraso={120}
        />
        <AnilloPorcentaje
          titulo="Relevancia"
          porcentaje={tasas.interes}
          detalle={
            datos.lecturas > 0
              ? `${datos.interesados} de ${datos.lecturas} ${lectores}`
              : 'Sin lecturas aún'
          }
          color={colors.accent.urgent}
          colorSecundario={NARANJA_BRILLO}
          colorPista={NARANJA_PISTA}
          tamano={tamanoAnillo}
          animar={animar}
          retraso={220}
        />
      </View>

      {masAperturasQueNotificados ? (
        <ThemedText variant="caption" tone="tertiary" style={estilos.nota}>
          Puede haber más lecturas que notificados porque toda la comunidad puede leer el
          comunicado.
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
    maxWidth: 480,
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
  anillos: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  nota: {
    width: '100%',
  },
  pie: {
    gap: spacing.xs,
  },
  pieLinea: {
    textAlign: 'center',
  },
});
