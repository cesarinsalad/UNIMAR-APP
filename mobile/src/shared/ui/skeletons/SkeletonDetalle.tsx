import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { spacing } from '../theme';
import { Skeleton } from './Skeleton';
import { SkeletonGroup } from './SkeletonGroup';
import { SkeletonMedia } from './SkeletonMedia';
import { SkeletonTexto } from './SkeletonTexto';

/**
 * Silueta de pantalla de detalle: cabecera (título + meta), portada
 * opcional y cuerpo por párrafos.
 */
export function SkeletonDetalle({
  media = true,
  parrafos = 2,
  label = 'Cargando detalle',
  style,
}: {
  media?: boolean;
  parrafos?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SkeletonGroup label={label} style={[estilos.detalle, style]}>
      <View style={estilos.cabecera}>
        <Skeleton style={estilos.titulo} />
        <Skeleton style={estilos.meta} />
      </View>
      {media ? <SkeletonMedia /> : null}
      <View style={estilos.cuerpo}>
        {Array.from({ length: Math.max(1, parrafos) }, (_, indice) => (
          <SkeletonTexto key={indice} lineas={3} alto={13} />
        ))}
      </View>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  detalle: {
    gap: spacing.lg,
  },
  cabecera: {
    gap: spacing.sm,
  },
  titulo: {
    width: '78%',
    height: 26,
  },
  meta: {
    width: '40%',
    height: 12,
  },
  cuerpo: {
    gap: spacing.lg,
  },
});
