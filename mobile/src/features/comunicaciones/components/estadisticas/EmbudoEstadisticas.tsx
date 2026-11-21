import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, View, type LayoutChangeEvent } from 'react-native';

import { formatearPorcentajeEstadistica } from '../../hooks/estadisticas';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

interface Props {
  lecturas: number;
  interesados: number;
  audiencia: number;
  animar?: boolean;
}

function porcentaje(numerador: number, denominador: number): number | null {
  if (denominador <= 0) return null;
  return Math.min(100, (numerador / denominador) * 100);
}

/**
 * Embudo Notificados → Abrieron → Confirmaron. Las barras crecen en cascada;
 * el ancho es honesto (relativo a la audiencia total) y los valores siempre
 * están visibles, incluso sin movimiento.
 */
export function EmbudoEstadisticas({
  lecturas,
  interesados,
  audiencia,
  animar = true,
}: Props) {
  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.cabecera}>
        <ThemedText variant="bodySm" weight="semibold">
          Del envío a la lectura
        </ThemedText>
        <ThemedText variant="caption" tone="tertiary">
          Sobre notificados
        </ThemedText>
      </View>

      <FilaEmbudo
        etiqueta="Notificados"
        valor={audiencia}
        porcentaje={audiencia > 0 ? 100 : null}
        color={colors.brand.primary}
        animar={animar}
        retraso={120}
      />
      <FilaEmbudo
        etiqueta="Abrieron"
        valor={lecturas}
        porcentaje={porcentaje(lecturas, audiencia)}
        color={colors.brand.primarySoft}
        animar={animar}
        retraso={240}
      />
      <FilaEmbudo
        etiqueta="Confirmaron"
        valor={interesados}
        porcentaje={porcentaje(interesados, audiencia)}
        color={colors.status.success}
        animar={animar}
        retraso={360}
      />
    </View>
  );
}

function FilaEmbudo({
  etiqueta,
  valor,
  porcentaje: pct,
  color,
  animar,
  retraso,
}: {
  etiqueta: string;
  valor: number;
  porcentaje: number | null;
  color: string;
  animar: boolean;
  retraso: number;
}) {
  const [ancho, setAncho] = useState(0);
  const avance = useRef(new Animated.Value(animar ? 0 : 1)).current;

  useEffect(() => {
    if (!ancho) return;
    if (!animar) {
      avance.setValue(1);
      return;
    }
    avance.setValue(0);
    const animacion = Animated.timing(avance, {
      toValue: 1,
      duration: 650,
      delay: retraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animacion.start();
    return () => animacion.stop();
  }, [ancho, animar, avance, retraso, pct]);

  const anchoFinal = ancho * ((pct ?? 0) / 100);
  const width = avance.interpolate({ inputRange: [0, 1], outputRange: [0, anchoFinal] });

  function medir(evento: LayoutChangeEvent) {
    setAncho(evento.nativeEvent.layout.width);
  }

  return (
    <View
      style={estilos.fila}
      accessible
      accessibilityLabel={`${etiqueta}: ${valor}, ${formatearPorcentajeEstadistica(pct)}`}>
      <View style={estilos.filaTexto}>
        <ThemedText variant="caption" tone="secondary">
          {etiqueta}
        </ThemedText>
        <ThemedText variant="caption" tone="tertiary">
          {formatearPorcentajeEstadistica(pct)}
        </ThemedText>
        <ThemedText variant="bodySm" weight="semibold" style={estilos.valor}>
          {valor}
        </ThemedText>
      </View>
      <View style={estilos.pista} onLayout={medir}>
        <Animated.View
          style={[estilos.relleno, { width, backgroundColor: color }]}
        />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    gap: spacing.sm,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    padding: spacing.md,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  fila: {
    gap: spacing.xs,
  },
  filaTexto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  valor: {
    marginLeft: 'auto',
    minWidth: 32,
    textAlign: 'right',
  },
  pista: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.bg.sunken,
    overflow: 'hidden',
  },
  relleno: {
    height: '100%',
    borderRadius: radius.pill,
  },
});
