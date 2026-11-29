import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { MOVIMIENTO } from './movimiento';
import { colors, elevation, radius } from './theme';
import { useMovimientoReducido } from './useMovimientoReducido';

/**
 * Botón circular blanco con elevación (back/share) flotante sobre el
 * contenido; el hijo suele ser un icono Phosphor. Se extrae a shared para
 * reuso (detalle de evento, nuevo evento, comunicados).
 */
export function BotonCircular({
  onPress,
  label,
  children,
  style,
}: {
  onPress: () => void;
  label: string;
  children: React.ReactNode;
  style?: object;
}) {
  const [presionado, setPresionado] = useState(false);
  const reducido = useMovimientoReducido();

  return (
    <Animated.View
      style={[
        styles.circulo,
        elevation.sm,
        style,
        !reducido && styles.transicion,
        presionado && (reducido ? styles.presionReducida : styles.presionado),
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onPress}
        onPressIn={() => setPresionado(true)}
        onPressOut={() => setPresionado(false)}
        hitSlop={8}
        pressRetentionOffset={16}
        style={styles.zona}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Círculo 40×40 fijado: sin ancho fijo el exterior envolvía a la zona
  // interior más los márgenes y quedaba 44×40 → pill redondeaba al lado
  // menor y la forma se veía cápsula (alargada) en los headers.
  circulo: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    overflow: 'hidden',
    transform: [{ scale: 1 }],
  },
  zona: {
    flex: 1,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  transicion: {
    transitionProperty: 'transform',
    transitionDuration: `${MOVIMIENTO.presion}ms`,
    transitionTimingFunction: 'ease-out',
  },
  presionado: {
    transform: [{ scale: 0.97 }],
  },
  presionReducida: {
    opacity: 0.85,
  },
});
