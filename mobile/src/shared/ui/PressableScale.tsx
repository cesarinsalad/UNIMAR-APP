import { useState, type ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { MOVIMIENTO } from './movimiento';
import { useMovimientoReducido } from './useMovimientoReducido';

export interface PressableScaleProps extends Omit<PressableProps, 'style'> {
  children?: ReactNode;
  /** Estilo del Pressable externo (p. ej. flexGrow para igualar alturas en fila). */
  containerStyle?: StyleProp<ViewStyle>;
  /** Estilo del contenido animado (la tarjeta/fila que respira al presionar). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Feedback táctil del sistema: scale 0.97 en 120ms vía CSS transition
 * (techo del skill para interacciones de decenas/día — casi imperceptible).
 * Con motion reducido degrada a cambio de opacidad (sin transforms).
 * `pressRetentionOffset` evita cancelar el press si el dedo deriva.
 */
export function PressableScale({ children, containerStyle, style, ...rest }: PressableScaleProps) {
  const [presionado, setPresionado] = useState(false);
  const reducido = useMovimientoReducido();

  return (
    <Pressable
      {...rest}
      style={containerStyle}
      pressRetentionOffset={16}
      onPressIn={(e) => {
        if (!rest.disabled) setPresionado(true);
        rest.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPresionado(false);
        rest.onPressOut?.(e);
      }}>
      <Animated.View
        style={[
          estilos.base,
          !reducido && estilos.transicion,
          presionado && (reducido ? estilos.presionReducido : estilos.presionado),
          style,
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: { transform: [{ scale: 1 }] },
  transicion: {
    transitionProperty: 'transform',
    transitionDuration: `${MOVIMIENTO.presion}ms`,
    // Reanimated CSS solo acepta funciones predefinidas en nativo
    // (no cubic-bezier): ease-out es la equivalente para este micro-momento.
    transitionTimingFunction: 'ease-out',
  },
  presionado: { transform: [{ scale: 0.97 }] },
  presionReducido: { opacity: 0.85 },
});
