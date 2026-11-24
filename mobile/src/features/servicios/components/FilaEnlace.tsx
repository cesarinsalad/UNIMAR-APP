import { ArrowSquareOutIcon, CaretRightIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText, colors, radius, spacing } from '@/shared/ui';

/** Fila que abre una URL externa (con icono de salida). */
export function FilaEnlace({
  etiqueta,
  descripcion,
  onPress,
}: {
  etiqueta: string;
  descripcion?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={etiqueta}
      android_ripple={{ color: colors.brand.surfaceBlue }}
      onPress={onPress}
      style={({ pressed }) => [estilos.fila, pressed && estilos.presionada]}>
      <View style={estilos.tile}>
        <ArrowSquareOutIcon size={18} color={colors.brand.primary} weight="duotone" />
      </View>
      <View style={estilos.texto}>
        <ThemedText variant="bodySm" weight="medium" numberOfLines={2}>
          {etiqueta}
        </ThemedText>
        {descripcion ? (
          <ThemedText variant="caption" tone="secondary" numberOfLines={2}>
            {descripcion}
          </ThemedText>
        ) : null}
      </View>
      <CaretRightIcon size={16} color={colors.text.secondary} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  presionada: { backgroundColor: colors.brand.surfaceBlue },
  tile: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { flex: 1, gap: 1 },
});
