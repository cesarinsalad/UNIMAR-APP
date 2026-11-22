import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { spacing } from '../theme';
import { SkeletonCard } from './SkeletonCard';
import { SkeletonFila, type IconoSkeletonFila } from './SkeletonFila';
import { SkeletonGroup } from './SkeletonGroup';

/**
 * Lista completa de placeholders con su región accesible incluida. Evita
 * repetir el patrón "SkeletonGroup + N filas" en cada pantalla.
 */
export function SkeletonLista({
  filas = 3,
  tipo = 'fila',
  label = 'Cargando lista',
  media = false,
  icono = 'cuadrado',
  lineas = 2,
  accesorio = false,
  style,
}: {
  filas?: number;
  tipo?: 'fila' | 'tarjeta';
  label?: string;
  /** Solo para `tipo="tarjeta"`: incluye portada en el bloque. */
  media?: boolean;
  /** Solo para `tipo="fila"`. */
  icono?: IconoSkeletonFila;
  /** Solo para `tipo="fila"`. */
  lineas?: number;
  /** Solo para `tipo="fila"`. */
  accesorio?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const total = Math.max(1, filas);
  return (
    <SkeletonGroup label={label} style={[estilos.lista, style]}>
      {Array.from({ length: total }, (_, indice) =>
        tipo === 'tarjeta' ? (
          <SkeletonCard key={indice} media={media} largo={3} />
        ) : (
          <SkeletonFila
            key={indice}
            icono={icono}
            lineas={lineas}
            accesorio={accesorio}
          />
        ),
      )}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  lista: {
    gap: spacing.md,
  },
});
