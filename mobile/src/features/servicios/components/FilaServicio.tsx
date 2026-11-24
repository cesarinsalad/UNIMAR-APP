import { ArrowSquareOutIcon, CaretRightIcon } from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText, colors, radius, spacing } from '@/shared/ui';
import type { ServicioAcademico } from '../types';
import { IconoDeServicio } from './IconoDeServicio';

/** Fila del directorio: icono tintado, título, descripción y chevron. */
export function FilaServicio({
  servicio,
  onPress,
}: {
  servicio: ServicioAcademico;
  onPress: () => void;
}) {
  const externo = servicio.tipo === 'enlace';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${servicio.titulo}. ${servicio.descripcion}${
        externo ? '. Abre en el navegador' : ''
      }`}
      accessibilityHint={
        externo ? 'Abre el sitio web de la universidad' : undefined
      }
      android_ripple={{ color: colors.brand.surfaceBlue }}
      onPress={onPress}
      style={({ pressed }) => [estilos.fila, pressed && estilos.presionada]}>
      <View style={estilos.tile}>
        <IconoDeServicio icono={servicio.icono} />
      </View>
      <View style={estilos.texto}>
        <ThemedText variant="body" weight="medium" numberOfLines={2}>
          {servicio.titulo}
        </ThemedText>
        <ThemedText variant="caption" tone="secondary" numberOfLines={2}>
          {servicio.descripcion}
        </ThemedText>
      </View>
      {externo ? (
        <ArrowSquareOutIcon size={18} color={colors.text.secondary} weight="duotone" />
      ) : (
        <CaretRightIcon size={18} color={colors.text.secondary} />
      )}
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
