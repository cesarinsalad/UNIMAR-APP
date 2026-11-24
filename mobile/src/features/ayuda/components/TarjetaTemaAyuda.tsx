import { CaretRightIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  Card,
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';

import { etiquetaCantidadPreguntas } from '../helpers';
import type { TemaAyuda } from '../types';
import { IconoDeAyuda } from './IconoDeAyuda';

export function TarjetaTemaAyuda({
  tema,
  onPress,
}: {
  tema: TemaAyuda;
  onPress: () => void;
}) {
  const conteo = etiquetaCantidadPreguntas(tema.preguntas.length);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${tema.titulo}, ${conteo}`}
      onPress={onPress}>
      <Card padding="lg" style={estilos.tarjeta}>
        <View style={estilos.fila}>
          <View style={estilos.icono}>
            <IconoDeAyuda icono={tema.icono} size={22} />
          </View>
          <View style={estilos.cuerpo}>
            <ThemedText variant="subtitle" weight="semibold">
              {tema.titulo}
            </ThemedText>
            <ThemedText variant="bodySm" tone="secondary">
              {tema.descripcion}
            </ThemedText>
            <ThemedText variant="caption" weight="semibold" style={estilos.conteo}>
              {conteo}
            </ThemedText>
          </View>
          <CaretRightIcon size={18} color={colors.text.secondary} />
        </View>
      </Card>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    borderWidth: 1,
    borderColor: colors.border.subtle,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icono: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  cuerpo: {
    flex: 1,
    gap: spacing.xs,
  },
  conteo: {
    color: colors.brand.primary,
    marginTop: spacing.xs / 2,
  },
});
