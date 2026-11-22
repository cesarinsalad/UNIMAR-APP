import { StyleSheet, View } from 'react-native';

import { Skeleton, SkeletonCard, SkeletonGroup } from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta del pénsum: bloques por trimestre con sus tarjetas de materia.
 */
export function SkeletonPensum() {
  return (
    <SkeletonGroup label="Cargando plan de estudios" style={estilos.lista}>
      {[0, 1].map((grupo) => (
        <View key={grupo} style={estilos.grupo}>
          <Skeleton style={estilos.tituloGrupo} />
          <View style={estilos.materias}>
            <SkeletonCard largo={3} />
            <SkeletonCard largo={3} />
          </View>
        </View>
      ))}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  lista: {
    gap: spacing.xl,
  },
  grupo: {
    gap: spacing.sm,
  },
  tituloGrupo: {
    width: '36%',
    height: 20,
  },
  materias: {
    gap: spacing.sm,
  },
});
