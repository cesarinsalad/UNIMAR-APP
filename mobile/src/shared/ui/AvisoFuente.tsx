import { InfoIcon } from 'phosphor-react-native';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from './ThemedText';
import { colors, spacing } from './theme';

/**
 * Pie de procedencia para contenido informativo tomado de la web
 * institucional: fuente, fecha de revisión y que la app no ejecuta gestión.
 * Es una caption de dos líneas, no una tarjeta: la procedencia no debe
 * competir con el contenido que el usuario vino a leer.
 */
export function AvisoFuente({
  revisadoEl,
  texto = 'La app no gestiona estos datos: te enlaza a la universidad.',
}: {
  /** Fecha legible de la última revisión, p. ej. "23 de noviembre de 2026". */
  revisadoEl: string;
  texto?: string;
}) {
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
        <ThemedText variant="caption" tone="secondaryStrong">
          {`${texto} Revisado el ${revisadoEl}.`}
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
