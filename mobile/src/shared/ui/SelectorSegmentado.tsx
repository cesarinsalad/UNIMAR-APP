import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { MOVIMIENTO, CURVA_ENTRADA_SALIDA } from './movimiento';
import { PressableScale } from './PressableScale';
import { ThemedText } from './ThemedText';
import { colors, elevation, highlight, radius, spacing, touchTarget } from './theme';
import { useMovimientoReducido } from './useMovimientoReducido';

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

interface MedidaOpcion {
  x: number;
  width: number;
}

/**
 * Segmented control de 2–3 piezas: track pill blanco con borde y elevación,
 * pieza activa tintada en surfaceBlue. Semántica de tabs. Es la receta del
 * selector Horario | Notas | Calculadora de Clases, reutilizada por la
 * modalidad de los trámites (Presencial | En línea).
 *
 * La pieza activa es una pill absoluta sin hijos: se mide una vez por layout
 * y solo se animan `translateX` y `width` (no hay reflow de los tabs). El
 * contenido de la pantalla no se desliza entre secciones.
 */
export function SelectorSegmentado<T extends string>({
  opciones,
  valor,
  onChange,
  accessibilityLabel,
}: SelectorSegmentadoProps<T>) {
  const [medidas, setMedidas] = useState<Partial<Record<T, MedidaOpcion>>>({});
  const x = useSharedValue(0);
  const ancho = useSharedValue(0);
  const inicializado = useRef(false);
  const reducido = useMovimientoReducido();

  function medir(clave: T, evento: LayoutChangeEvent) {
    const { x: xOpcion, width } = evento.nativeEvent.layout;
    setMedidas((previas) => {
      const previa = previas[clave];
      if (previa && previa.x === xOpcion && previa.width === width) return previas;
      return { ...previas, [clave]: { x: xOpcion, width } };
    });
  }

  useEffect(() => {
    const medida = medidas[valor];
    if (!medida) return;

    if (!inicializado.current || reducido) {
      x.set(medida.x);
      ancho.set(medida.width);
      inicializado.current = true;
      return;
    }

    const config = {
      duration: MOVIMIENTO.entrada,
      easing: CURVA_ENTRADA_SALIDA,
    };
    x.set(withTiming(medida.x, config));
    ancho.set(withTiming(medida.width, config));
  }, [ancho, medidas, reducido, valor, x]);

  const estiloIndicador = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }],
    width: ancho.get(),
  }));

  return (
    <View
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel}
      style={estilos.segmento}>
      <Animated.View
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[estilos.indicador, estiloIndicador]}
      />
      {opciones.map(({ clave, etiqueta }) => {
        const activo = valor === clave;
        return (
          <PressableScale
            key={clave}
            accessibilityRole="tab"
            accessibilityLabel={etiqueta}
            accessibilityState={{ selected: activo }}
            onLayout={(evento) => medir(clave, evento)}
            onPress={() => onChange(clave)}
            containerStyle={estilos.opcion}
            style={estilos.pieza}>
            <ThemedText
              variant="caption"
              weight={activo ? 'semibold' : 'medium'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={activo ? estilos.textoActivo : undefined}>
              {etiqueta}
            </ThemedText>
          </PressableScale>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  segmento: {
    position: 'relative',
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
  indicador: {
    position: 'absolute',
    top: spacing.xs,
    left: 0,
    height: touchTarget.min,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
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
