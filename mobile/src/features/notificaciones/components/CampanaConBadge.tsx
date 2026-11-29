import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { BellIcon } from 'phosphor-react-native';

import { colors, radius, spacing, typography, fontFamily } from '@/shared/ui';
import { PressableScale } from '@/shared/ui/PressableScale';
import { ThemedText } from '@/shared/ui';
import { formatearBadge } from '../hooks/badge';

/**
 * Campana con badge si hay no leídas; navega a la bandeja
 * (/notificaciones). Componente del módulo Notificaciones: lo consumen
 * la BarraInstitucional (compacto) y cualquier header de contenido.
 * Badge = cifra en pill ("9"/"99+") — triage real, también sobre la barra
 * azul. El relleno es `alerta.solid` con cifra blanca (5.18:1, AA): el
 * naranja puro `accent.urgent` nunca sostiene texto (Regla del Indicador).
 */
export function CampanaConBadge({
  total,
  tono = 'azul',
  compacto = false,
  tamano = 24,
  peso = 'regular',
}: {
  total: number;
  /** 'azul': sobre fondo brand (icono blanco). 'claro': sobre superficie. */
  tono?: 'azul' | 'claro';
  /** Zona 44×44 sin padding, con el badge pegado a la esquina (barra). */
  compacto?: boolean;
  /** Tamaño del icono Phosphor (default 24). */
  tamano?: number;
  /** Peso del trazo Phosphor (default regular — casa con los iconos del nav bar). */
  peso?: 'regular' | 'bold' | 'fill';
}) {
  const color = tono === 'azul' ? colors.text.onPrimary : colors.brand.primary;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={
        total > 0 ? `Notificaciones, ${total} sin leer` : 'Notificaciones'
      }
      onPress={() => router.push('/notificaciones')}
      hitSlop={8}
      style={compacto ? estilos.zonaCompacta : estilos.zona}>
      <BellIcon size={tamano} color={color} weight={peso} />
      {total > 0 ? (
        <View style={compacto ? estilos.pillCompacta : estilos.pill}>
          <ThemedText
            variant="caption"
            weight="bold"
            style={estilos.cifraBadge}>
            {formatearBadge(total)}
          </ThemedText>
        </View>
      ) : null}
    </PressableScale>
  );
}

const pillBase = {
  position: 'absolute',
  top: 0,
  right: spacing.xs,
  backgroundColor: colors.alerta.solid,
  borderRadius: radius.pill,
  // Piso de legibilidad de la auditoría (AA): cifra a 12px exige pill más
  // alta que la de 10px; el borde canvas la separa del icono.
  minWidth: 20,
  height: 19,
  alignItems: 'center',
  justifyContent: 'center',
  paddingHorizontal: spacing.xs / 2,
  borderWidth: 2,
  borderColor: colors.bg.canvas,
} as const;

const estilos = StyleSheet.create({
  zona: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  zonaCompacta: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pill: {
    ...pillBase,
  },
  /** Sobre la barra azul: el borde claro recorta la pill del fondo. */
  pillCompacta: {
    ...pillBase,
    top: 3,
    right: 3,
  },
  cifraBadge: {
    color: colors.text.onPrimary,
    fontFamily: fontFamily.bold,
    fontSize: 12,
    lineHeight: typography.size.caption,
  },
});

