import { Pressable, StyleSheet, View } from 'react-native';
import { WarningCircleIcon } from 'phosphor-react-native';

import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';
import { formatearVigenciaAlerta } from '../hooks/alertaVigencia';
import type { Alerta } from '../types';

export interface BannerAlertaUrgenteProps {
  alertas: Alerta[];
  onPresionar: (alerta: Alerta) => void;
}

const FONDO_ALERTA = '#FEF2F2';
const BORDE_ALERTA = '#FECACA';
const PILL_ALERTA = '#FEE2E2';
const TEXTO_ALERTA = '#991B1B';

/**
 * Banner fijo en Inicio para alertas urgentes vigentes. Muestra título,
 * vista previa de 2 líneas y expiración; al tocarlo abre el detalle completo.
 */
export function BannerAlertaUrgente({
  alertas,
  onPresionar,
}: BannerAlertaUrgenteProps) {
  if (alertas.length === 0) return null;

  return (
    <View style={estilos.lista}>
      {alertas.map((alerta) => {
        const vigencia = formatearVigenciaAlerta(alerta.expiraAt);
        return (
          <Pressable
            key={alerta.id}
            accessibilityRole="button"
            accessibilityLabel={`Alerta urgente: ${alerta.titulo}. ${vigencia}. Toca para leer completo`}
            onPress={() => onPresionar(alerta)}
            style={({ pressed }) => [
              estilos.tarjeta,
              pressed && estilos.presionada,
            ]}>
            <View style={estilos.franja} />
            <View style={estilos.contenido}>
              <View style={estilos.filaMeta}>
                <View style={estilos.pill}>
                  <WarningCircleIcon
                    size={14}
                    color={colors.status.danger}
                    weight="fill"
                  />
                  <ThemedText variant="caption" weight="semibold" style={estilos.pillTexto}>
                    Alerta urgente
                  </ThemedText>
                </View>
                <ThemedText variant="caption" weight="medium" style={estilos.vigencia}>
                  {vigencia}
                </ThemedText>
              </View>

              <ThemedText variant="body" weight="semibold" numberOfLines={2}>
                {alerta.titulo}
              </ThemedText>

              <ThemedText variant="bodySm" tone="secondary" numberOfLines={2}>
                {alerta.mensaje}
              </ThemedText>

              <ThemedText variant="caption" weight="medium" style={estilos.enlace}>
                Toca para leer completo
              </ThemedText>
            </View>
          </Pressable>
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
    flexDirection: 'row',
    backgroundColor: FONDO_ALERTA,
    borderWidth: 1,
    borderColor: BORDE_ALERTA,
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  presionada: {
    opacity: 0.88,
  },
  franja: {
    width: 4,
    backgroundColor: colors.status.danger,
  },
  contenido: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.xs,
  },
  filaMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: PILL_ALERTA,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillTexto: {
    color: TEXTO_ALERTA,
  },
  vigencia: {
    color: TEXTO_ALERTA,
  },
  enlace: {
    color: colors.status.danger,
    marginTop: 2,
  },
});
