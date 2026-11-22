import { StyleSheet, View } from 'react-native';
import {
  CaretRightIcon,
  CheckCircleIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import { PressableScale } from '@/shared/ui/PressableScale';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';
import { formatearVigenciaAlerta } from '../hooks/alertaVigencia';
import type { Alerta } from '../types';

export interface BannerAlertaUrgenteProps {
  alertas: Alerta[];
  onPresionar: (alerta: Alerta) => void;
  /**
   * `false` dibuja el mismo aviso sin press ni chevron: lo usa el editor de
   * la consola para mostrar exactamente lo que verá la comunidad.
   */
  interactiva?: boolean;
}

/**
 * Aviso urgente vigente en Inicio (y vista previa en la consola). Un solo
 * orden de lectura: identidad → qué pasó → resumen → hasta cuándo (y si ya
 * se confirmó la lectura). La navegación la anuncia el chevron, no una
 * cuarta línea de texto.
 */
export function BannerAlertaUrgente({
  alertas,
  onPresionar,
  interactiva = true,
}: BannerAlertaUrgenteProps) {
  if (alertas.length === 0) return null;

  return (
    <View style={estilos.lista}>
      {alertas.map((alerta) => {
        const vigencia = formatearVigenciaAlerta(alerta.expiraAt);
        const confirmada = alerta.confirmada === true;
        const etiqueta = `Alerta urgente: ${alerta.titulo}. ${vigencia}.${
          confirmada ? ' Lectura confirmada.' : ''
        }${interactiva ? ' Abrir.' : ''}`;

        const contenido = (
          <View style={estilos.fila}>
            <View style={estilos.franja} />
            <View style={estilos.contenido}>
              <View style={estilos.filaSuperior}>
                <View style={estilos.pill}>
                  <WarningCircleIcon
                    size={14}
                    color={colors.alerta.ink}
                    weight="fill"
                  />
                  <ThemedText variant="caption" weight="semibold" style={estilos.pillTexto}>
                    Alerta urgente
                  </ThemedText>
                </View>
                <View style={estilos.espaciador} />
                {interactiva ? (
                  <CaretRightIcon
                    size={16}
                    color={colors.alerta.ink}
                    weight="bold"
                  />
                ) : null}
              </View>

              <ThemedText variant="subtitle" weight="semibold" numberOfLines={2}>
                {alerta.titulo}
              </ThemedText>

              <ThemedText variant="bodySm" tone="secondary" numberOfLines={2}>
                {alerta.mensaje}
              </ThemedText>

              <View style={estilos.pie}>
                <ThemedText
                  variant="caption"
                  weight="medium"
                  style={estilos.vigencia}
                  numberOfLines={1}>
                  {vigencia}
                </ThemedText>
                {confirmada ? (
                  <View style={estilos.filaLeida}>
                    <CheckCircleIcon
                      size={13}
                      color={colors.status.success}
                      weight="fill"
                    />
                    <ThemedText variant="caption" tone="secondary">
                      Lectura confirmada
                    </ThemedText>
                  </View>
                ) : null}
              </View>
            </View>
          </View>
        );

        if (!interactiva) {
          return (
            <View key={alerta.id} accessible accessibilityLabel={etiqueta} style={estilos.tarjeta}>
              {contenido}
            </View>
          );
        }

        return (
          <PressableScale
            key={alerta.id}
            accessibilityRole="button"
            accessibilityLabel={etiqueta}
            onPress={() => onPresionar(alerta)}
            style={estilos.tarjeta}>
            {contenido}
          </PressableScale>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  lista: {
    gap: spacing.sm,
  },
  tarjeta: {
    backgroundColor: colors.alerta.tint,
    borderWidth: 1,
    borderColor: colors.alerta.border,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  fila: {
    flexDirection: 'row',
  },
  franja: {
    width: 3,
    backgroundColor: colors.alerta.solid,
  },
  contenido: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  espaciador: { flex: 1 },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.alerta.pill,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillTexto: {
    color: colors.alerta.ink,
  },
  pie: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: 2,
  },
  vigencia: {
    color: colors.alerta.ink,
    flexShrink: 1,
  },
  filaLeida: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
});
