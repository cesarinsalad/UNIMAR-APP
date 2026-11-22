import { StyleSheet, View } from 'react-native';

import {
  Skeleton,
  SkeletonGroup,
  SkeletonMedia,
  SkeletonTexto,
} from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta del detalle de un comunicado: portada 3:2, título, meta y cuerpo
 * editorial por párrafos.
 */
export function SkeletonComunicadoDetalle() {
  return (
    <SkeletonGroup label="Cargando publicación" style={estilos.pagina}>
      <SkeletonMedia />
      <View style={estilos.cabecera}>
        <Skeleton style={estilos.titulo} />
        <View style={estilos.metaFila}>
          <Skeleton style={estilos.chip} />
          <Skeleton style={estilos.fecha} />
        </View>
      </View>
      <SkeletonTexto lineas={4} alto={14} />
      <SkeletonTexto lineas={5} alto={14} />
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  pagina: {
    gap: spacing.lg,
  },
  cabecera: {
    gap: spacing.sm,
  },
  titulo: {
    width: '86%',
    height: 28,
  },
  metaFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  chip: {
    width: 96,
    height: 22,
    borderRadius: 999,
  },
  fecha: {
    width: 120,
    height: 12,
  },
});
