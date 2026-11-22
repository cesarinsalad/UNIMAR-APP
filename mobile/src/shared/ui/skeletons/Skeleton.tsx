import { useEffect, useRef } from 'react';
import {
  Animated,
  Easing,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, radius } from '../theme';
import { useMovimientoReducido } from '../useMovimientoReducido';
import { usePulsoSkeleton } from './SkeletonGroup';

interface SkeletonProps {
  style?: StyleProp<ViewStyle>;
  redondo?: boolean;
  /** Identificador para pruebas; el placeholder es visual y no anuncia. */
  testID?: string;
  /** Tinte propio (p. ej. sobre fondos de marca); por defecto `border.strong`. */
  color?: string;
}

/**
 * Placeholder de carga con pulso de opacidad. Es el ladrillo base del
 * sistema: las siluetas se componen con `SkeletonTexto`, `SkeletonMedia`,
 * `SkeletonFila`, etc. Respeta motion reducido (pulso estático) y funciona
 * idéntico en móvil y web (Animated core, no Reanimated).
 *
 * Dentro de un `SkeletonGroup` reutiliza el pulso del grupo (una sola
 * animación y un solo listener de accesibilidad para toda la región); fuera
 * de uno anima por su cuenta. Es puramente visual: la región se anuncia con
 * `SkeletonGroup`, no placeholder por placeholder.
 */
export function Skeleton(props: SkeletonProps) {
  const pulsoCompartido = usePulsoSkeleton();
  // El branch cambia de COMPONENTE, no de hooks: el grupo ya resolvió el
  // motion reducido y el loop, así que sus hijos no repiten ese trabajo.
  if (pulsoCompartido) return <SkeletonVisual {...props} opacidad={pulsoCompartido} />;
  return <SkeletonIndependiente {...props} />;
}

function SkeletonIndependiente(props: SkeletonProps) {
  const esReducido = useMovimientoReducido();
  const opacidad = useRef(new Animated.Value(esReducido ? 0.9 : 0.65)).current;
  // En Jest el loop de Animated deja handles abiertos: estático en pruebas.
  const animar = !esReducido && process.env.NODE_ENV !== 'test';

  useEffect(() => {
    if (!animar) {
      opacidad.setValue(esReducido ? 0.9 : 1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacidad, {
          toValue: 1,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(opacidad, {
          toValue: 0.65,
          duration: 700,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [animar, esReducido, opacidad]);

  return <SkeletonVisual {...props} opacidad={opacidad} />;
}

function SkeletonVisual({
  style,
  redondo = false,
  testID,
  color,
  opacidad,
}: SkeletonProps & { opacidad: Animated.Value }) {
  return (
    <Animated.View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={testID}
      style={[
        estilos.base,
        redondo && estilos.redondo,
        color ? { backgroundColor: color } : null,
        style,
        { opacity: opacidad },
      ]}
    />
  );
}

const estilos = StyleSheet.create({
  base: {
    backgroundColor: colors.border.strong,
    borderRadius: radius.sm,
    height: 14,
  },
  redondo: {
    borderRadius: radius.pill,
  },
});
