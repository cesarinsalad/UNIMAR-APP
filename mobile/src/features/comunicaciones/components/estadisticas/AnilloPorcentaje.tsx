import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';

import { formatearPorcentajeEstadistica } from '../../hooks/estadisticas';
import { useNumeroAnimado } from './useNumeroAnimado';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RADIO = 50;
const GROSOR = 9;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

interface Props {
  titulo: string;
  porcentaje: number | null;
  detalle: string;
  color: string;
  colorSecundario: string;
  tamano: number;
  animar?: boolean;
  retraso?: number;
}

/**
 * Anillo de progreso con gradiente, aura y porcentaje animado. SVG + Animated
 * core: no requiere motores nativos extra y funciona igual en web.
 */
export function AnilloPorcentaje({
  titulo,
  porcentaje,
  detalle,
  color,
  colorSecundario,
  tamano,
  animar = true,
  retraso = 0,
}: Props) {
  const idGradiente = useRef(`anillo-${Math.random().toString(36).slice(2)}`).current;
  const progreso = useRef(new Animated.Value(animar ? 0 : 1)).current;
  const pulso = useRef(new Animated.Value(0.08)).current;
  const valorAnimado = useNumeroAnimado(porcentaje ?? 0, { animar, retraso });

  useEffect(() => {
    if (!animar) {
      pulso.setValue(0.08);
      return;
    }
    pulso.setValue(0.08);
    const animacion = Animated.sequence([
      Animated.delay(retraso + 850),
      Animated.timing(pulso, {
        toValue: 0.18,
        duration: 450,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(pulso, {
        toValue: 0.08,
        duration: 650,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: true,
      }),
    ]);
    animacion.start();
    return () => animacion.stop();
  }, [animar, pulso, retraso]);

  useEffect(() => {
    if (!animar) {
      progreso.setValue(1);
      return;
    }
    progreso.setValue(0);
    const animacion = Animated.timing(progreso, {
      toValue: 1,
      duration: 900,
      delay: retraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    animacion.start();
    return () => animacion.stop();
  }, [animar, progreso, retraso]);

  const pct = porcentaje === null ? 0 : Math.min(100, Math.max(0, porcentaje));
  const dashoffset = progreso.interpolate({
    inputRange: [0, 1],
    outputRange: [CIRCUNFERENCIA, CIRCUNFERENCIA * (1 - pct / 100)],
  });
  const texto =
    porcentaje === null
      ? '—'
      : formatearPorcentajeEstadistica(valorAnimado);

  return (
    <View
      style={estilos.columna}
      accessible
      accessibilityLabel={`${titulo}: ${formatearPorcentajeEstadistica(porcentaje)}. ${detalle}`}>
      <View style={{ width: tamano, height: tamano }}>
        <Animated.View
          pointerEvents="none"
          style={[
            estilos.aura,
            {
              width: tamano * 1.08,
              height: tamano * 1.08,
              borderRadius: tamano,
              top: -tamano * 0.04,
              left: -tamano * 0.04,
              backgroundColor: color,
              opacity: pulso,
            },
          ]}
        />
        <Svg width={tamano} height={tamano} viewBox="0 0 120 120">
          <Defs>
            <SvgLinearGradient id={idGradiente} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={color} />
              <Stop offset="1" stopColor={colorSecundario} />
            </SvgLinearGradient>
          </Defs>
          <Circle
            cx="60"
            cy="60"
            r={RADIO}
            stroke={colors.bg.sunken}
            strokeWidth={GROSOR}
            fill="none"
          />
          {/* Halo ancho y translúcido del mismo arco: profundidad sin blur. */}
          <AnimatedCircle
            cx="60"
            cy="60"
            r={RADIO}
            stroke={color}
            strokeWidth={GROSOR + 5}
            strokeOpacity={0.12}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[CIRCUNFERENCIA, CIRCUNFERENCIA]}
            strokeDashoffset={dashoffset as unknown as number}
            transform="rotate(-90 60 60)"
          />
          <AnimatedCircle
            cx="60"
            cy="60"
            r={RADIO}
            stroke={`url(#${idGradiente})`}
            strokeWidth={GROSOR}
            fill="none"
            strokeLinecap="round"
            strokeDasharray={[CIRCUNFERENCIA, CIRCUNFERENCIA]}
            strokeDashoffset={dashoffset as unknown as number}
            transform="rotate(-90 60 60)"
          />
        </Svg>
        <View style={estilos.centro} pointerEvents="none">
          <ThemedText variant={tamano < 92 ? 'body' : 'title'} weight="bold">
            {texto}
          </ThemedText>
        </View>
      </View>

      <ThemedText variant="bodySm" weight="semibold" numberOfLines={1}>
        {titulo}
      </ThemedText>
      <ThemedText variant="caption" tone="secondary" numberOfLines={2} style={estilos.detalle}>
        {detalle}
      </ThemedText>
    </View>
  );
}

const estilos = StyleSheet.create({
  columna: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  aura: {
    position: 'absolute',
  },
  centro: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detalle: {
    textAlign: 'center',
  },
});
