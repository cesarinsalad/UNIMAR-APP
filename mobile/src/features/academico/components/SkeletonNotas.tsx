import { StyleSheet, View } from 'react-native';

import { Skeleton, SkeletonCard, SkeletonGroup } from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta de la sección Notas: etiqueta de materias en curso + tarjetas y,
 * debajo, el encabezado del historial con su acordeón.
 */
export function SkeletonNotas() {
  return (
    <SkeletonGroup label="Cargando tus clases" style={estilos.pagina}>
      <Skeleton style={estilos.etiqueta} />
      <View style={estilos.lista}>
        <SkeletonCard largo={3} />
        <SkeletonCard largo={3} />
      </View>
      <Skeleton style={estilos.tituloHistorial} />
      <SkeletonCard largo={2} />
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  pagina: {
    gap: spacing.md,
  },
  etiqueta: {
    width: '42%',
    height: 12,
  },
  lista: {
    gap: spacing.md,
  },
  tituloHistorial: {
    width: '48%',
    height: 20,
    marginTop: spacing.md,
  },
});
