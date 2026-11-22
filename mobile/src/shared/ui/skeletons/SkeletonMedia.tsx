import type { StyleProp, ViewStyle } from 'react-native';

import { radius } from '../theme';
import { Skeleton } from './Skeleton';

/**
 * Silueta de imagen/portada. Mantiene el aspect ratio real mientras carga
 * para que el layout no salte al llegar la URL firmada.
 */
export function SkeletonMedia({
  aspecto = 3 / 2,
  radio = radius.md,
  color,
  style,
  testID,
}: {
  /** Relación ancho/alto del contenido real (3/2 en portadas de tarjeta). */
  aspecto?: number;
  radio?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <Skeleton
      color={color}
      testID={testID}
      style={[{ width: '100%', aspectRatio: aspecto, borderRadius: radio }, style]}
    />
  );
}
