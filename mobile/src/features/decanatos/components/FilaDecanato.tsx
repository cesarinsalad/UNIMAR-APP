import { CaretRightIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import {
  ThemedText,
  colors,
  iconoDeDecanato,
  radius,
  spacing,
} from '@/shared/ui';
import type { Decanato } from '../types';

/** Fila del directorio: icono del decanato, nombre, resumen y chevron. */
export function FilaDecanato({
  decanato,
  onPress,
}: {
  decanato: Decanato;
  onPress: () => void;
}) {
  const Icono = iconoDeDecanato(decanato.nombre);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${decanato.nombre}. ${decanato.descripcion}`}
      android_ripple={{ color: colors.brand.surfaceBlue }}
      onPress={onPress}
      style={({ pressed }) => [estilos.fila, pressed && estilos.presionada]}>
      <View style={estilos.tile}>
        <Icono size={20} color={colors.brand.primary} weight="duotone" />
      </View>
      <View style={estilos.texto}>
        <ThemedText variant="body" weight="medium" numberOfLines={2}>
          {decanato.nombre}
        </ThemedText>
        <ThemedText variant="caption" tone="secondary" numberOfLines={2}>
          {decanato.descripcion}
        </ThemedText>
      </View>
      <CaretRightIcon size={18} color={colors.text.secondary} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  presionada: { backgroundColor: colors.brand.surfaceBlue },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { flex: 1, gap: 2 },
});
