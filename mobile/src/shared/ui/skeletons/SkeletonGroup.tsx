import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Animated, Easing, View, type StyleProp, type ViewStyle } from 'react-native';

import { useMovimientoReducido } from '../useMovimientoReducido';

/**
 * Pulso compartido de una región skeleton: un solo loop por grupo en lugar
 * de uno por placeholder. `Skeleton` lo consume si está dentro de un
 * `SkeletonGroup`; fuera de uno anima por su cuenta.
 */
const PulsoSkeletonContext = createContext<Animated.Value | null>(null);

export function usePulsoSkeleton(): Animated.Value | null {
  return useContext(PulsoSkeletonContext);
}

/**
 * Región de carga accesible: agrupa los placeholders visuales y los anuncia
 * una sola vez. Evita que un lector de pantalla lea "Cargando" N veces.
 * También centraliza la animación: todos los skeletons del grupo laten al
 * unísono (una sola animación nativa).
 */
export function SkeletonGroup({
  children,
  label = 'Cargando contenido',
  style,
}: {
  children: ReactNode;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const esReducido = useMovimientoReducido();
  const opacidad = useRef(new Animated.Value(esReducido ? 0.9 : 0.65)).current;
  // En Jest el loop de Animated deja handles abiertos: la silueta queda
  // estática en pruebas y anima solo en runtime.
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

  return (
    <PulsoSkeletonContext.Provider value={opacidad}>
      <View
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityState={{ busy: true }}
        accessibilityLiveRegion="polite"
        style={style}>
        {children}
      </View>
    </PulsoSkeletonContext.Provider>
  );
}
