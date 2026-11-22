import type { StyleProp, ViewStyle } from 'react-native';

import { SkeletonLista } from '@/shared/ui/skeletons';

/** Silueta del feed de comunicados: tarjetas con portada y cuerpo. */
export function SkeletonFeed({
  tarjetas = 3,
  label = 'Cargando comunicados',
  style,
}: {
  tarjetas?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SkeletonLista
      tipo="tarjeta"
      media
      filas={tarjetas}
      label={label}
      style={style}
    />
  );
}
