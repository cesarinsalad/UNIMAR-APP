import type { StyleProp, ViewStyle } from 'react-native';

import { Skeleton } from './Skeleton';

/** Avatar o icono circular durante la carga. */
export function SkeletonCirculo({
  tamano = 40,
  color,
  style,
  testID,
}: {
  tamano?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  return (
    <Skeleton
      redondo
      color={color}
      testID={testID}
      style={[{ width: tamano, height: tamano }, style]}
    />
  );
}
