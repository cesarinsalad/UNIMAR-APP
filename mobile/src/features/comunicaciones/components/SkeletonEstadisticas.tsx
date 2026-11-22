import { StyleSheet, View } from 'react-native';

import {
  Skeleton,
  SkeletonCard,
  SkeletonCirculo,
  SkeletonGroup,
  SkeletonTexto,
} from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta del modal de estadísticas: anillo de lectura + métricas y el
 * desglose inferior.
 */
export function SkeletonEstadisticas() {
  return (
    <SkeletonGroup label="Cargando estadísticas" style={estilos.pagina}>
      <View style={estilos.fila}>
        <SkeletonCirculo tamano={124} />
        <View style={estilos.metricas}>
          <SkeletonTexto lineas={4} alto={12} />
        </View>
      </View>
      <SkeletonCard largo={4} />
      <Skeleton style={estilos.sello} />
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  pagina: {
    gap: spacing.lg,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  metricas: {
    flex: 1,
  },
  sello: {
    width: '70%',
    height: 10,
  },
});
