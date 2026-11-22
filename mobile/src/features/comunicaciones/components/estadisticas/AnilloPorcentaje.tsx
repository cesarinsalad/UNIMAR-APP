import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Stop,
} from 'react-native-svg';

import { formatearPorcentajeEstadistica } from '../../hooks/estadisticas';
import { useProgresoAnimado } from './useProgresoAnimado';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

const RADIO = 49;
const GROSOR = 10;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

interface Props {
  titulo: string;
  porcentaje: number | null;
  detalle: string;
  color: string;
  colorSecundario: string;
  colorPista?: string;
  tamano: number;
  animar?: boolean;
  retraso?: number;
}

/**
 * Anillo de progreso con gradiente y porcentaje animado. El arco se
 * actualiza con un progreso RAF sobre `Circle` normales: evita el wrapper
 * animado de SVG, que en web filtra `collapsable` al DOM.
 */
export function AnilloPorcentaje({
  titulo,
  porcentaje,
  detalle,
  color,
  colorSecundario,
  colorPista = colors.bg.sunken,
  tamano,
  animar = true,
  retraso = 0,
}: Props) {
  const idGradiente = useRef(`anillo-${Math.random().toString(36).slice(2)}`).current;
  const avance = useProgresoAnimado({ animar, retraso });
  const valorAnimado = (porcentaje ?? 0) * avance;

  const pct = porcentaje === null ? 0 : Math.min(100, Math.max(0, porcentaje));
  const mostrarArco = pct > 0 && avance > 0;
  const dashoffset = CIRCUNFERENCIA * (1 - (pct / 100) * avance);
  const texto =
    porcentaje === null
      ? '—'
      : formatearPorcentajeEstadistica(valorAnimado);

  return (
    <View
      style={estilos.columna}
      accessible
      accessibilityLabel={`${titulo}: ${formatearPorcentajeEstadistica(porcentaje)}. ${detalle}`}>
      <ThemedText variant="bodySm" weight="semibold" numberOfLines={1} style={estilos.titulo}>
        {titulo}
      </ThemedText>
      <View style={{ width: tamano, height: tamano }}>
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
            stroke={colorPista}
            strokeWidth={GROSOR}
            fill="none"
          />
          {mostrarArco ? (
            <>
              {/* Halo ancho y translúcido del mismo arco: profundidad sin ensuciar el centro. */}
              <Circle
                cx="60"
                cy="60"
                r={RADIO}
                stroke={color}
                strokeWidth={GROSOR + 4}
                strokeOpacity={0.18}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={[CIRCUNFERENCIA, CIRCUNFERENCIA]}
                strokeDashoffset={dashoffset}
                transform="rotate(-90 60 60)"
              />
              <Circle
                cx="60"
                cy="60"
                r={RADIO}
                stroke={`url(#${idGradiente})`}
                strokeWidth={GROSOR}
                fill="none"
                strokeLinecap="round"
                strokeDasharray={[CIRCUNFERENCIA, CIRCUNFERENCIA]}
                strokeDashoffset={dashoffset}
                transform="rotate(-90 60 60)"
              />
            </>
          ) : null}
        </Svg>
        <View style={estilos.centro} pointerEvents="none">
          <ThemedText variant={tamano < 92 ? 'body' : 'title'} weight="bold">
            {texto}
          </ThemedText>
        </View>
      </View>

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
    gap: spacing.sm,
    backgroundColor: colors.bg.canvas,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
  },
  titulo: {
    textAlign: 'center',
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
