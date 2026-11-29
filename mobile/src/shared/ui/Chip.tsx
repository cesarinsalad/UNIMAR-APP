import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated from 'react-native-reanimated';

import { MOVIMIENTO } from './movimiento';
import { colors, radius, spacing, touchTarget } from './theme';
import { ThemedText } from './ThemedText';
import { useMovimientoReducido } from './useMovimientoReducido';

/**
 * Chip tonal estilo mock: pill con estado por peso óptico/TONO, no borde.
 * Activa = surfaceBlue (tinta azul, texto azul semibold); inactiva = tarjeta
 * blanca. El tinte cruza con una transición CSS de 150ms y el press
 * respira con scale 0.97 (120ms) — degradando a opacidad con motion
 * reducido. El conteo/filtros los maneja el screen. `size="sm"` compacta
 * al texto caption con más aire interno (filtros de listas).
 */
export function Chip({
  etiqueta,
  activa,
  onPress,
  style,
  size = 'md',
  disabled = false,
  tono = 'marca',
  // 'tab' exige un tablist/tabpanel; un filtro suelto es un botón.
  role = 'button',
}: {
  etiqueta: string;
  activa: boolean;
  onPress?: () => void;
  style?: object;
  size?: 'sm' | 'md';
  disabled?: boolean;
  /**
   * Familia del estado activo. `marca` es el azul de selección de la casa;
   * `alerta` se usa cuando la selección ES la urgencia (vigencia de una
   * alerta), para no leerla como un filtro cualquiera.
   */
  tono?: 'marca' | 'alerta';
  role?: 'tab' | 'checkbox' | 'button';
}) {
  const activaColor = tono === 'alerta' ? colors.alerta.ink : colors.brand.primary;
  const [presionada, setPresionada] = useState(false);
  const reducido = useMovimientoReducido();

  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{
        selected: role === 'tab' ? activa : undefined,
        checked: role === 'checkbox' ? activa : undefined,
        disabled,
      }}
      disabled={disabled}
      onPress={onPress}
      pressRetentionOffset={16}
      onPressIn={() => setPresionada(true)}
      onPressOut={() => setPresionada(false)}>
      <Animated.View
        style={[
          estilos.chip,
          size === 'sm' && estilos.chipSm,
          !reducido && estilos.transicion,
          activa
            ? tono === 'alerta'
              ? estilos.activaAlerta
              : estilos.activa
            : tono === 'alerta'
              ? estilos.inactivaAlerta
              : estilos.inactiva,
          disabled && estilos.deshabilitada,
          presionada && !disabled && (reducido ? estilos.presionReducida : estilos.presionada),
          style,
        ]}>
        <ThemedText
          variant={size === 'sm' ? 'caption' : 'bodySm'}
          weight={activa ? 'semibold' : 'medium'}
          style={{ color: activa ? activaColor : colors.text.primary }}>
          {etiqueta}
        </ThemedText>
      </Animated.View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  chip: {
    borderRadius: radius.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    minHeight: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1 }],
  },
  /** Variante compacta de filtros: texto caption, pill del mismo alto mínimo. */
  chipSm: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  transicion: {
    transitionProperty: 'transform, background-color',
    transitionDuration: `${MOVIMIENTO.seleccion}ms`,
    transitionTimingFunction: 'ease-in-out',
  },
  activa: { backgroundColor: colors.brand.surfaceBlue },
  /**
   * Tono alerta: el contorno es la frontera real del control (5.18:1 sobre
   * blanco). Sin él, el chip inactivo es blanco sobre tarjeta blanca y
   * desaparece; el activo se distingue además por el relleno.
   */
  activaAlerta: {
    backgroundColor: colors.alerta.pill,
    borderWidth: 1,
    borderColor: colors.alerta.solid,
  },
  inactivaAlerta: {
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.alerta.solid,
  },
  inactiva: { backgroundColor: colors.bg.surface },
  presionada: { transform: [{ scale: 0.97 }] },
  presionReducida: { opacity: 0.85 },
  deshabilitada: { opacity: 0.5 },
});
