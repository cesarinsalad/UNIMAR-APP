import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { Skeleton } from './Skeleton';
import { SkeletonGroup } from './SkeletonGroup';

/**
 * Silueta de tabla de escritorio: cabecera + filas de celdas. Sustituye
 * las cards apiladas en consolas que en desktop son `TablaDatos`.
 */
export function SkeletonTabla({
  filas = 5,
  columnas = 5,
  label = 'Cargando tabla',
  style,
}: {
  filas?: number;
  columnas?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const totalFilas = Math.max(1, filas);
  const totalColumnas = Math.max(1, columnas);
  return (
    <SkeletonGroup label={label} style={style}>
      <View style={estilos.tabla}>
        <View style={estilos.fila}>
          {Array.from({ length: totalColumnas }, (_, indice) => (
            <Skeleton
              key={`cabecera-${indice}`}
              style={[{ height: 10, flex: indice === 0 ? 2.5 : 1 }, estilos.celda]}
            />
          ))}
        </View>
        {Array.from({ length: totalFilas }, (_, indiceFila) => (
          <View key={indiceFila} style={estilos.fila}>
            {Array.from({ length: totalColumnas }, (_, indice) => (
              <Skeleton
                key={indice}
                style={[{ height: 12, flex: indice === 0 ? 2.5 : 1 }, estilos.celda]}
              />
            ))}
          </View>
        ))}
      </View>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  tabla: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border.subtle,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  celda: {
    minWidth: 0,
  },
});
