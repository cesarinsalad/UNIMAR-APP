import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import { CaretRightIcon } from 'phosphor-react-native';

import {
  Card,
  PressableScale,
  SeparadorFino,
  ThemedText,
  colors,
  spacing,
} from '@/shared/ui';
import { etiquetaPlan, resumenPlan } from '../pensum/catalogo';
import type { PlanPensum } from '../pensum/tipos';

/**
 * Selector de plan cuando la carrera tiene más de un pénsum (versiones de
 * cohorte) o varias menciones (Comunicación Social). Las opciones se
 * presentan sin jerarquía: la app no sabe cuál cursa el estudiante, así que
 * da el código de plan, el resumen y una salida clara si no lo reconoce.
 * El código vive en la línea de metadatos, sin pill.
 */
export function SelectorPensum({
  planes,
  onElegir,
}: {
  planes: PlanPensum[];
  onElegir: (plan: PlanPensum) => void;
}) {
  const carrera = planes[0]?.carrera ?? '';

  return (
    <View style={estilos.raiz}>
      <View style={estilos.cabecera}>
        <ThemedText variant="headline" weight="bold">
          Pensum académico
        </ThemedText>
        {carrera ? (
          <ThemedText variant="body" tone="secondary">
            {carrera}
          </ThemedText>
        ) : null}
        <ThemedText variant="body" tone="secondary">
          Tu carrera tiene más de un plan o mención. Elige el que cursas.
        </ThemedText>
      </View>

      <View style={estilos.lista}>
        <Card padding="zero" paddingV="xs">
          {planes.map((plan, indice) => {
            const titulo = plan.mencion
              ? `${plan.carrera} · ${plan.mencion}`
              : plan.carrera;
            return (
              <Fragment key={plan.id}>
                {indice > 0 ? <SeparadorFino /> : null}
                <PressableScale
                  accessibilityRole="button"
                  accessibilityLabel={`${titulo}, ${etiquetaPlan(plan)}, ${resumenPlan(plan)}`}
                  style={estilos.fila}
                  onPress={() => onElegir(plan)}>
                  <View style={estilos.textos}>
                    <ThemedText variant="body" weight="medium" numberOfLines={2}>
                      {titulo}
                    </ThemedText>
                    <ThemedText
                      variant="caption"
                      tone="secondary"
                      numberOfLines={2}>
                      {plan.version ? (
                        <ThemedText
                          variant="caption"
                          weight="semibold"
                          style={estilos.codigoPlan}>
                          {etiquetaPlan(plan)}
                        </ThemedText>
                      ) : null}
                      {plan.version ? ' · ' : ''}
                      {resumenPlan(plan)}
                    </ThemedText>
                  </View>
                  <CaretRightIcon size={18} color={colors.text.secondary} />
                </PressableScale>
              </Fragment>
            );
          })}
        </Card>

        <ThemedText variant="caption" tone="tertiary">
          ¿No sabes cuál cursas? Revísalo en tu historial académico o consulta
          Control de Estudios.
        </ThemedText>
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: {
    gap: spacing.xl,
  },
  cabecera: {
    gap: spacing.sm,
  },
  lista: {
    gap: spacing.sm,
  },
  fila: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  textos: {
    flex: 1,
    gap: spacing.xs,
  },
  codigoPlan: {
    color: colors.brand.primary,
  },
});
