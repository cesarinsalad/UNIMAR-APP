import { StyleSheet, View } from 'react-native';

import {
  Skeleton,
  SkeletonGroup,
  SkeletonMedia,
  SkeletonTexto,
} from '@/shared/ui/skeletons';
import { colors, radius, spacing } from '@/shared/ui/theme';

/**
 * Silueta del carrusel de noticias del Home: dos tarjetas de 240 de ancho
 * con portada 3:2, título y fecha.
 */
export function SkeletonNoticiasCarrusel() {
  return (
    <SkeletonGroup label="Cargando noticias" style={estilos.envoltura}>
      <View style={estilos.fila}>
        {[0, 1].map((indice) => (
          <View key={indice} style={estilos.card}>
            <SkeletonMedia radio={0} />
            <View style={estilos.contenido}>
              <SkeletonTexto lineas={2} alto={12} />
              <Skeleton style={estilos.fecha} />
            </View>
          </View>
        ))}
      </View>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  envoltura: {
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  card: {
    width: 240,
    overflow: 'hidden',
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border.subtle,
  },
  contenido: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  fecha: {
    width: '45%',
    height: 10,
  },
});
