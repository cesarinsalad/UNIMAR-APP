import { StyleSheet, View } from 'react-native';

import { Skeleton, SkeletonCard, SkeletonGroup } from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta del detalle de materia: cabecera + acta de información y notas.
 */
export function SkeletonDetalleMateria() {
  return (
    <SkeletonGroup label="Cargando la materia" style={estilos.pagina}>
      <View style={estilos.cabecera}>
        <Skeleton style={estilos.titulo} />
        <Skeleton style={estilos.meta} />
      </View>
      <SkeletonCard largo={4} />
      <SkeletonCard largo={4} />
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  pagina: {
    gap: spacing.md,
  },
  cabecera: {
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  titulo: {
    width: '68%',
    height: 28,
  },
  meta: {
    width: '38%',
    height: 13,
  },
});
