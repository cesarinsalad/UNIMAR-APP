import { StyleSheet, View, type DimensionValue } from 'react-native';

import { spacing } from '../theme';
import { Skeleton } from './Skeleton';

/**
 * Bloque de texto: N líneas con la última más corta (ritmo de párrafo).
 * Reutilizable para títulos, metadatos y cuerpos.
 */
export function SkeletonTexto({
  lineas = 3,
  ultimaCorta = true,
  alto = 14,
  ancho = '100%',
  color,
  testID,
}: {
  lineas?: number;
  ultimaCorta?: boolean;
  alto?: number;
  ancho?: DimensionValue;
  color?: string;
  testID?: string;
}) {
  const total = Math.max(1, Math.min(lineas, 8));
  return (
    <View style={[estilos.texto, { width: ancho }]} testID={testID}>
      {Array.from({ length: total }, (_, indice) => (
        <Skeleton
          key={indice}
          color={color}
          style={[
            { height: alto },
            indice === total - 1 && total > 1 && ultimaCorta
              ? estilos.ultimaCorta
              : null,
          ]}
        />
      ))}
    </View>
  );
}

const estilos = StyleSheet.create({
  texto: {
    gap: spacing.sm,
  },
  ultimaCorta: {
    width: '58%',
  },
});
