import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { radius, spacing } from '../theme';
import { Skeleton } from './Skeleton';
import { SkeletonCirculo } from './SkeletonCirculo';

export type IconoSkeletonFila = 'circulo' | 'cuadrado' | 'ninguno';

/**
 * Fila de lista: hueco de icono/avatar + líneas de texto + accesorio
 * opcional (chip, contador o flecha). Base de bandejas, materias, ajustes
 * y cualquier listado de filas.
 */
export function SkeletonFila({
  icono = 'cuadrado',
  lineas = 2,
  accesorio = false,
  tamanoIcono = 36,
  color,
  style,
}: {
  icono?: IconoSkeletonFila;
  /** Total de líneas de texto (1–4). */
  lineas?: number;
  accesorio?: boolean;
  tamanoIcono?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const total = Math.max(1, Math.min(lineas, 4));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[estilos.fila, style]}>
      {icono === 'circulo' ? (
        <SkeletonCirculo tamano={tamanoIcono} color={color} />
      ) : icono === 'cuadrado' ? (
        <Skeleton
          color={color}
          style={[estilos.icono, { width: tamanoIcono, height: tamanoIcono }]}
        />
      ) : null}
      <View style={estilos.textos}>
        {Array.from({ length: total }, (_, indice) => (
          <Skeleton
            key={indice}
            color={color}
            style={[
              { height: indice === 0 ? 14 : 12 },
              indice === 0 ? estilos.textoPrincipal : estilos.textoSecundario,
              indice === total - 1 && total > 1 ? estilos.textoCorto : null,
            ]}
          />
        ))}
      </View>
      {accesorio ? <Skeleton color={color} style={estilos.accesorio} /> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  icono: {
    borderRadius: radius.sm,
  },
  textos: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  textoPrincipal: {
    width: '68%',
  },
  textoSecundario: {
    width: '92%',
  },
  textoCorto: {
    width: '45%',
  },
  accesorio: {
    width: 44,
    height: 18,
    borderRadius: radius.pill,
  },
});
