import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckCircle } from 'phosphor-react-native';

import { useInteresComunicado } from '../hooks/useInteresComunicado';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { ThemedView } from '@/shared/ui/ThemedView';
import { colors, spacing } from '@/shared/ui/theme';

interface Props {
  comunicadoId: string;
  /** True si el lector ya confirmó interés (viene del detalle). */
  marcado: boolean;
}

/**
 * Espacio de cierre del comunicado: confirmación positiva, explícita y
 * opcional. No es un "like": solo existe la respuesta afirmativa y se puede
 * retirar. El contador no se muestra al lector para no sesgar la respuesta;
 * el autor lo verá en las estadísticas del staff.
 */
export function SeccionInteres({ comunicadoId, marcado }: Props) {
  const { marcar, retirar } = useInteresComunicado(comunicadoId);
  const [error, setError] = useState<string | null>(null);
  const pendiente = marcar.isPending || retirar.isPending;

  async function alternar() {
    setError(null);
    try {
      if (marcado) {
        await retirar.mutateAsync();
      } else {
        await marcar.mutateAsync();
      }
    } catch {
      setError('No se pudo guardar tu confirmación. Inténtalo de nuevo.');
    }
  }

  return (
    <ThemedView variant="card" style={estilos.tarjeta}>
      <View style={estilos.textos}>
        <ThemedText variant="bodySm" weight="semibold">
          ¿Te resultó interesante o relevante?
        </ThemedText>
        <ThemedText variant="caption" tone="secondary">
          Tu confirmación es opcional y nos ayuda a saber qué publicaciones aportan más.
        </ThemedText>
      </View>

      {marcado ? (
        <View style={estilos.confirmado}>
          <View style={estilos.gracias}>
            <CheckCircle size={18} color={colors.status.success} weight="fill" />
            <ThemedText variant="caption" tone="secondary" style={estilos.graciasTexto}>
              Gracias. Tu confirmación quedó registrada.
            </ThemedText>
          </View>
          <ThemedButton
            title="Quitar mi confirmación"
            variant="ghost"
            size="sm"
            loading={pendiente}
            onPress={() => void alternar()}
          />
        </View>
      ) : (
        <ThemedButton
          title="Sí, me resultó relevante"
          variant="tonal"
          size="md"
          loading={pendiente}
          icon={<CheckCircle size={18} color={colors.brand.primary} weight="bold" />}
          onPress={() => void alternar()}
        />
      )}

      {error ? (
        <ThemedText variant="caption" style={estilos.error}>
          {error}
        </ThemedText>
      ) : null}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    backgroundColor: colors.brand.surfaceBlue,
    gap: spacing.md,
  },
  textos: {
    gap: spacing.xs,
  },
  confirmado: {
    gap: spacing.xs,
    alignItems: 'flex-start',
  },
  gracias: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  graciasTexto: {
    flex: 1,
  },
  error: {
    color: colors.status.danger,
  },
});
