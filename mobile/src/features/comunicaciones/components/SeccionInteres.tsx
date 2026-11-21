import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { CheckCircle } from 'phosphor-react-native';

import { useInteresComunicado } from '../hooks/useInteresComunicado';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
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
 *
 * Formato compacto de una sola fila: la pregunta y el botón comparten línea
 * (el texto cede ancho, el botón no se encoge). Sin tarjeta ni párrafo de
 * ayuda: ocupa lo mínimo al final del documento.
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
    <View style={estilos.contenedor}>
      <View style={estilos.fila}>
        {marcado ? (
          <>
            <CheckCircle size={16} color={colors.status.success} weight="fill" />
            <ThemedText variant="caption" tone="secondary" style={estilos.texto}>
              Gracias por confirmar.
            </ThemedText>
            <ThemedButton
              title="Cancelar"
              accessibilityLabel="Cancelar mi confirmación"
              variant="tonal"
              size="sm"
              loading={pendiente}
              onPress={() => void alternar()}
            />
          </>
        ) : (
          <>
            <ThemedText
              variant="bodySm"
              tone="secondary"
              style={estilos.texto}
              numberOfLines={2}>
              ¿Te resultó relevante este artículo?
            </ThemedText>
            <ThemedButton
              title="Sí"
              accessibilityLabel="Sí, me resultó relevante"
              variant="primary"
              size="sm"
              loading={pendiente}
              onPress={() => void alternar()}
            />
          </>
        )}
      </View>

      {error ? (
        <ThemedText variant="caption" style={estilos.error}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
    gap: spacing.xs,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  texto: {
    flex: 1,
  },
  error: {
    color: colors.status.danger,
  },
});
