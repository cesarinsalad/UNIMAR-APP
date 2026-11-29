import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TrashIcon } from 'phosphor-react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { CURVA_SALIDA, MOVIMIENTO } from '@/shared/ui/movimiento';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import {
  ThemedButton,
  ThemedText,
  colors,
  elevation,
  spacing,
} from '@/shared/ui';

export interface BarraEliminarNotificacionesProps {
  cantidad: number;
  pendiente: boolean;
  error: string | null;
  onEliminar: () => void;
}

function etiquetaEliminar(cantidad: number): string {
  if (cantidad === 0) return 'Eliminar';
  if (cantidad === 1) return 'Eliminar 1 notificación';
  return `Eliminar ${cantidad} notificaciones`;
}

/**
 * Barra inferior acoplada durante el modo de selección de la bandeja.
 * Consume el safe-area inferior para no quedar bajo el gesto del sistema.
 */
export function BarraEliminarNotificaciones({
  cantidad,
  pendiente,
  error,
  onEliminar,
}: BarraEliminarNotificacionesProps) {
  const insets = useSafeAreaInsets();
  const reducido = useMovimientoReducido();

  return (
    <Animated.View
      entering={
        reducido
          ? undefined
          : FadeInDown.duration(MOVIMIENTO.flotante).easing(CURVA_SALIDA)
      }
      exiting={
        reducido
          ? undefined
          : FadeOutDown.duration(MOVIMIENTO.salida).easing(CURVA_SALIDA)
      }
      style={[
        estilos.barra,
        elevation.md,
        { paddingBottom: Math.max(insets.bottom, spacing.md) },
      ]}>
      <View style={estilos.contenido}>
        {error ? (
          <ThemedText variant="caption" style={estilos.error}>
            {error}
          </ThemedText>
        ) : null}
        <ThemedButton
          title={etiquetaEliminar(cantidad)}
          icon={<TrashIcon size={18} color={colors.text.onPrimary} weight="bold" />}
          disabled={cantidad === 0 || pendiente}
          loading={pendiente}
          onPress={onEliminar}
          style={estilos.botonEliminar}
        />
      </View>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    backgroundColor: colors.bg.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  contenido: {
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    gap: spacing.sm,
  },
  error: {
    color: colors.status.danger,
  },
  botonEliminar: {
    backgroundColor: colors.status.danger,
  },
});
