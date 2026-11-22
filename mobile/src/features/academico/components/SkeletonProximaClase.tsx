import { StyleSheet, View } from 'react-native';

import { Skeleton, SkeletonGroup, SkeletonTexto } from '@/shared/ui/skeletons';
import { colors, radius, spacing } from '@/shared/ui/theme';

/**
 * Silueta de la tarjeta hero del Home (`ProximaClaseCard`): pill de estado,
 * nombre de materia, horario y pie de profesor/aula. Mantiene el alto de la
 * tarjeta real para que el contenido no salte al llegar el horario.
 */
export function SkeletonProximaClase() {
  return (
    <SkeletonGroup label="Cargando próxima clase">
      <View style={estilos.card}>
        <Skeleton style={estilos.pill} />
        <View style={estilos.cuerpo}>
          <SkeletonTexto lineas={2} alto={20} />
          <Skeleton style={estilos.hora} />
        </View>
        <View style={estilos.pie}>
          <Skeleton style={estilos.profesor} />
          <Skeleton style={estilos.aula} />
        </View>
      </View>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  card: {
    minHeight: 172,
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border.subtle,
  },
  pill: {
    width: 92,
    height: 24,
    borderRadius: radius.pill,
  },
  cuerpo: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  hora: {
    width: '32%',
    height: 12,
  },
  pie: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
  },
  profesor: {
    width: '55%',
    height: 12,
  },
  aula: {
    width: 56,
    height: 24,
    borderRadius: radius.pill,
  },
});
