import { StyleSheet, View, type ViewStyle } from 'react-native';

import { colors, spacing } from './theme';
import { ThemedText } from './ThemedText';

export interface SectionHeaderProps {
  title: string;
  /** Texto o contenido de la acción al final (ej. "Ver todo"). */
  action?: React.ReactNode;
  /** Máximo de líneas del título; default 1 (títulos cortos de sección). */
  numberOfLines?: number;
  style?: ViewStyle;
}

/** Título de sección (subtitle/SemiBold) con acción opcional (texto o nodo). */
export function SectionHeader({
  title,
  action,
  numberOfLines = 1,
  style,
}: SectionHeaderProps) {
  return (
    <View style={[styles.container, style]}>
      <ThemedText variant="subtitle" weight="semibold" numberOfLines={numberOfLines}>
        {title}
      </ThemedText>
      {action ? (
        typeof action === 'string' ? (
          <ThemedText variant="bodySm" weight="medium" style={styles.action}>
            {action}
          </ThemedText>
        ) : (
          action
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  action: { color: colors.brand.primary },
});
