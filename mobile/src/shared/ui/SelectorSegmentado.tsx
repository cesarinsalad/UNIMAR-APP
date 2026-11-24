import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './ThemedText';
import { ThemedView } from './ThemedView';
import { colors, elevation, highlight, radius, spacing, touchTarget } from './theme';

export interface OpcionSegmento<T extends string> {
  clave: T;
  etiqueta: string;
}

export interface SelectorSegmentadoProps<T extends string> {
  opciones: readonly OpcionSegmento<T>[];
  valor: T;
  onChange: (clave: T) => void;
  /** Etiqueta del grupo para lectores de pantalla. */
  accessibilityLabel: string;
}

/**
 * Segmented control de 2–3 piezas: track pill blanco con borde y elevación,
 * pieza activa tintada en surfaceBlue. Semántica de tabs. Es la receta del
 * selector Horario | Notas | Calculadora de Clases, reutilizada por la
 * modalidad de los trámites (Presencial | En línea).
 */
export function SelectorSegmentado<T extends string>({
  opciones,
  valor,
  onChange,
  accessibilityLabel,
}: SelectorSegmentadoProps<T>) {
  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={estilos.segmento}>
      {opciones.map(({ clave, etiqueta }) => {
        const activo = valor === clave;
        return (
          <Pressable
            key={clave}
            accessibilityRole="tab"
            accessibilityLabel={etiqueta}
            accessibilityState={{ selected: activo }}
            onPress={() => onChange(clave)}
            style={estilos.opcion}>
            <ThemedView variant={activo ? 'elevated' : 'base'} style={estilos.pieza}>
              <ThemedText
                variant="caption"
                weight={activo ? 'semibold' : 'medium'}
                numberOfLines={1}
                maxFontSizeMultiplier={1.2}
                style={activo ? estilos.textoActivo : undefined}>
                {etiqueta}
              </ThemedText>
            </ThemedView>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  segmento: {
    flexDirection: 'row',
    ...elevation.sm,
    ...highlight.sm,
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.pill,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  opcion: {
    flex: 1,
  },
  pieza: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  textoActivo: {
    color: colors.brand.primary,
  },
});
