import { CaretDownIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { MOVIMIENTO } from '@/shared/ui/movimiento';
import {
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import type { PreguntaAyuda } from '../types';

export function AcordeonPregunta({
  pregunta,
  abierto,
  onToggle,
}: {
  pregunta: PreguntaAyuda;
  abierto: boolean;
  onToggle: () => void;
}) {
  const reducido = useMovimientoReducido();

  return (
    <View style={estilos.contenedor}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: abierto }}
        accessibilityLabel={pregunta.pregunta}
        onPress={onToggle}
        style={({ pressed }) => [
          estilos.cabecera,
          pressed && estilos.cabeceraPresionada,
        ]}>
        <View style={estilos.titulos}>
          <ThemedText variant="body" weight="semibold">
            {pregunta.pregunta}
          </ThemedText>
        </View>
        <Animated.View
          style={[
            estilos.chevron,
            !reducido && estilos.transicionChevron,
            abierto && estilos.chevronAbierto,
          ]}>
          <CaretDownIcon
            size={18}
            color={abierto ? colors.brand.primary : colors.text.secondary}
          />
        </Animated.View>
      </Pressable>

      {abierto ? (
        <Animated.View
          entering={reducido ? undefined : FadeIn.duration(MOVIMIENTO.entrada)}
          exiting={reducido ? undefined : FadeOut.duration(MOVIMIENTO.salida)}
          style={estilos.cuerpo}>
          <ThemedText variant="bodySm" tone="secondaryStrong">
            {pregunta.respuesta}
          </ThemedText>

          {pregunta.pasos && pregunta.pasos.length > 0 ? (
            <View style={estilos.listaPasos}>
              {pregunta.pasos.map((paso, indice) => (
                <View key={paso} style={estilos.filaPaso}>
                  <View style={estilos.numeroPaso}>
                    <ThemedText
                      variant="caption"
                      weight="bold"
                      style={estilos.textoNumero}>
                      {indice + 1}
                    </ThemedText>
                  </View>
                  <ThemedText
                    variant="bodySm"
                    tone="secondaryStrong"
                    style={estilos.textoPaso}>
                    {paso}
                  </ThemedText>
                </View>
              ))}
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    paddingHorizontal: spacing.lg,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    minHeight: 56,
  },
  cabeceraPresionada: {
    opacity: 0.85,
  },
  titulos: {
    flex: 1,
    gap: spacing.xs / 2,
  },
  chevron: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ rotate: '0deg' }],
  },
  transicionChevron: {
    transitionProperty: 'transform',
    transitionDuration: `${MOVIMIENTO.seleccion}ms`,
    transitionTimingFunction: 'ease-in-out',
  },
  chevronAbierto: {
    transform: [{ rotate: '180deg' }],
  },
  cuerpo: {
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  listaPasos: {
    gap: spacing.sm,
  },
  filaPaso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  numeroPaso: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  textoNumero: {
    color: colors.brand.primary,
  },
  textoPaso: {
    flex: 1,
  },
});
