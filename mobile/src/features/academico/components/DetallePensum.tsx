import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { SectionHeader, ThemedText, colors, spacing } from '@/shared/ui';
import { etiquetaPlan, mapaNombresPorCodigo } from '../pensum/catalogo';
import type { PlanPensum } from '../pensum/tipos';
import { GrupoPensumCard } from './GrupoPensumCard';

/**
 * Cuerpo del pénsum elegido: cabecera con carrera/mención/versión y un
 * acordeón por trimestre. Las secciones no trimestrales (electivas,
 * seminarios, modalidades de grado, sociohumanística) se agrupan al final
 * como menús de opciones, conservando su título oficial.
 *
 * La cabecera evita pills: versión + conteos viven en una línea de
 * metadatos y las siglas de horas se explican una sola vez en la leyenda.
 */
export function DetallePensum({ plan }: { plan: PlanPensum }) {
  const nombresPorCodigo = useMemo(() => mapaNombresPorCodigo(plan), [plan]);
  const trimestres = plan.grupos
    .filter((grupo) => grupo.trimestre !== null)
    .sort((a, b) => (a.trimestre ?? 0) - (b.trimestre ?? 0));
  const complementarias = plan.grupos.filter(
    (grupo) => grupo.trimestre === null,
  );

  return (
    <View style={estilos.raiz}>
      <View style={estilos.cabecera}>
        <ThemedText variant="headline" weight="bold">
          Pensum académico
        </ThemedText>
        <ThemedText variant="body" tone="secondary">
          {plan.mencion ? `${plan.carrera} · ${plan.mencion}` : plan.carrera}
        </ThemedText>

        <ThemedText variant="caption" tone="secondary">
          {plan.version ? (
            <ThemedText
              variant="caption"
              weight="semibold"
              style={estilos.metaPlan}>
              {etiquetaPlan(plan)}
            </ThemedText>
          ) : null}
          {plan.version ? ' · ' : ''}
          {`${trimestres.length} trimestres`}
          {plan.totalUc !== null ? ` · ${plan.totalUc} UC` : ''}
        </ThemedText>

        <ThemedText variant="caption" tone="secondary" style={estilos.leyenda}>
          <ThemedText variant="caption" weight="semibold">
            HT
          </ThemedText>{' '}
          horas teóricas ·{' '}
          <ThemedText variant="caption" weight="semibold">
            HP
          </ThemedText>{' '}
          horas prácticas ·{' '}
          <ThemedText variant="caption" weight="semibold">
            THS
          </ThemedText>{' '}
          total semanal
        </ThemedText>
      </View>

      <View style={estilos.grupos}>
        {trimestres.map((grupo, indice) => (
          <GrupoPensumCard
            key={grupo.titulo}
            grupo={grupo}
            nombresPorCodigo={nombresPorCodigo}
            abiertoInicial={indice === 0}
          />
        ))}
      </View>

      {complementarias.length > 0 ? (
        <View style={estilos.grupos}>
          <SectionHeader title="Otras opciones del plan" numberOfLines={2} />
          {complementarias.map((grupo) => (
            <GrupoPensumCard
              key={grupo.titulo}
              grupo={grupo}
              nombresPorCodigo={nombresPorCodigo}
            />
          ))}
        </View>
      ) : null}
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
  metaPlan: {
    color: colors.brand.primary,
  },
  leyenda: {
    marginTop: spacing.xs,
  },
  grupos: {
    gap: spacing.md,
  },
});
