import { Pressable, StyleSheet, View } from 'react-native';

import { colors, elevation, highlight, radius, spacing, touchTarget } from '@/shared/ui/theme';
import { ThemedText } from '@/shared/ui/ThemedText';
import { ThemedView } from '@/shared/ui/ThemedView';

export type SeccionClases = 'horario' | 'notas' | 'calculadora';

const OPCIONES: readonly { clave: SeccionClases; etiqueta: string }[] = [
  { clave: 'horario', etiqueta: 'Horario' },
  { clave: 'notas', etiqueta: 'Notas' },
  { clave: 'calculadora', etiqueta: 'Calculadora' },
];

export function seccionClasesDesdeParam(valor: string | undefined): SeccionClases {
  if (valor === 'notas' || valor === 'calculadora' || valor === 'horario') {
    return valor;
  }
  return 'horario';
}

export interface SelectorSeccionClasesProps {
  seccion: SeccionClases;
  onSelect: (seccion: SeccionClases) => void;
}

/**
 * Segmented control táctil de 3 piezas para alternar entre Horario, Notas
 * y Calculadora en la tab Clases (misma receta que la consola de Gestión).
 */
export function SelectorSeccionClases({ seccion, onSelect }: SelectorSeccionClasesProps) {
  return (
    <View accessibilityRole="tablist" style={estilos.segmento}>
      {OPCIONES.map(({ clave, etiqueta }) => {
        const activo = seccion === clave;
        return (
          <Pressable
            key={clave}
            accessibilityRole="tab"
            accessibilityLabel={etiqueta}
            accessibilityState={{ selected: activo }}
            onPress={() => onSelect(clave)}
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
