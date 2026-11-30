import { InfoIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from './ThemedText';
import { colors, spacing } from './theme';

/**
 * Pie de procedencia para contenido informativo tomado de la web
 * institucional. Es una caption de una línea, no una tarjeta: la procedencia
 * no debe competir con el contenido que el usuario vino a leer.
 */
export function AvisoFuente() {
  return (
    <View style={estilos.aviso}>
      <InfoIcon
        size={14}
        color={colors.text.secondary}
        weight="duotone"
        style={estilos.icono}
      />
      <View style={estilos.texto}>
        <ThemedText variant="caption" weight="semibold" tone="secondaryStrong">
          Información oficial de unimar.edu.ve
        </ThemedText>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  aviso: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
  },
  icono: { marginTop: 1 },
  texto: { flex: 1 },
});
