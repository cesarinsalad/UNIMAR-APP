import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { Skeleton } from './Skeleton';
import { SkeletonMedia } from './SkeletonMedia';

/**
 * Bloque tipo card: título + líneas de cuerpo y, opcionalmente, una
 * portada. `largo` es el total de líneas visibles (1 = solo el título).
 * En desktop se usan más líneas vía `largo`.
 */
export function SkeletonCard({
  largo = 3,
  media = false,
  style,
}: {
  largo?: number;
  media?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const lineasCuerpo = Math.max(0, Math.min(largo, 4) - 1);
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[estilos.card, style]}>
      {media ? <SkeletonMedia aspecto={3 / 2} radio={radius.sm} /> : null}
      <Skeleton style={estilos.lineaTitulo} />
      {Array.from({ length: lineasCuerpo }, (_, indice) => (
        <Skeleton
          key={indice}
          style={[
            estilos.linea,
            lineasCuerpo > 1 && indice === lineasCuerpo - 1 && estilos.lineaCorta,
          ]}
        />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.md,
    backgroundColor: colors.bg.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border.subtle,
  },
  lineaTitulo: {
    width: '60%',
    height: 18,
  },
  linea: {
    width: '85%',
  },
  lineaCorta: {
    width: '55%',
  },
});
