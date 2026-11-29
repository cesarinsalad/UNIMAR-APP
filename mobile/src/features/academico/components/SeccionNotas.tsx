import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { colors, spacing } from '@/shared/ui';
import {
  EmptyState,
  SectionHeader,
  ThemedButton,
  ThemedText,
  ThemedView,
} from '@/shared/ui';
import type { GrupoAno, MateriasParticionadas } from '../helpers';
import { ordenarMateriasActuales } from '../orden-materias';
import { AcordeonAno } from './AcordeonAno';
import { LeyendaActivo } from './LeyendaActivo';
import { MateriaActualCard } from './MateriaActualCard';
import { SkeletonNotas } from './SkeletonNotas';

export interface SeccionNotasProps {
  particion: MateriasParticionadas;
  gruposPorAno: GrupoAno[];
  isPending: boolean;
  isError: boolean;
  isRefetching: boolean;
  onRefetch: () => void;
  paddingBottom: number;
}

/**
 * Sección "Notas" de la tab Clases: materias en curso como filas de registro
 * + historial académico indexado por año en acordeones anidados.
 */
export function SeccionNotas({
  particion,
  gruposPorAno,
  isPending,
  isError,
  isRefetching,
  onRefetch,
  paddingBottom,
}: SeccionNotasProps) {
  if (isPending) {
    return (
      <ThemedView variant="base" style={estilos.esqueleto}>
        <SkeletonNotas />
      </ThemedView>
    );
  }

  if (isError) {
    return (
      <EstadoLocal gap>
        <ThemedText tone="secondary">
          No se pudieron cargar tus clases.
        </ThemedText>
        <ThemedButton
          title="Reintentar"
          variant="tonal"
          size="sm"
          onPress={onRefetch}
        />
      </EstadoLocal>
    );
  }

  // Prioridad de lectura: primero las materias con clase hoy, luego
  // alfabético dentro de cada grupo.
  const actuales = ordenarMateriasActuales(particion.actuales);

  return (
    <ScrollView
      contentContainerStyle={[
        estilos.scroll,
        {
          paddingTop: spacing.md,
          paddingBottom,
        },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isRefetching}
          onRefresh={onRefetch}
          colors={[colors.brand.primary]}
          tintColor={colors.brand.primary}
        />
      }>
      {actuales.length > 0 ? (
        <>
          <ThemedText variant="caption" weight="semibold" style={estilos.etiquetaGrupo}>
            MATERIAS EN CURSO
          </ThemedText>
          {/* Sin franjas la barra siempre es sólida: la leyenda mentiría. */}
          {actuales.some((materia) => materia.franjas?.length) ? (
            <LeyendaActivo />
          ) : null}
          <View style={estilos.tarjetasActuales}>
            {actuales.map((materia) => (
              <MateriaActualCard key={materia.id} materia={materia} />
            ))}
          </View>
        </>
      ) : (
        <EmptyState
          title="Sin materias en curso"
          message="Cuando UNIMAR publique tu carga actual, aparecerá aquí."
        />
      )}

      <SectionHeader title="Historial académico" style={estilos.seccionHistorial} />
      {gruposPorAno.length > 0 ? (
        <View>
          {gruposPorAno.map((ano, indice) => (
            <View
              key={ano.anio}
              style={[estilos.bloqueAno, indice > 0 && estilos.bloqueAnoDespues]}>
              <AcordeonAno ano={ano} />
            </View>
          ))}
        </View>
      ) : (
        <EmptyState
          title="Sin historial académico"
          message="Tus materias aprobadas y reprobadas aparecerán aquí."
        />
      )}
    </ScrollView>
  );
}

function EstadoLocal({
  children,
  gap = false,
}: {
  children: React.ReactNode;
  gap?: boolean;
}) {
  return (
    <ThemedView variant="base" style={[estilos.estado, gap && estilos.estadoConGap]}>
      {children}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  scroll: {
    paddingHorizontal: spacing.lg,
  },
  esqueleto: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    backgroundColor: colors.bg.canvas,
  },
  bloqueAno: {
    marginTop: spacing.lg,
  },
  bloqueAnoDespues: {
    marginTop: spacing.xl,
  },
  etiquetaGrupo: {
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.text.secondary,
  },
  tarjetasActuales: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  seccionHistorial: {
    marginTop: spacing.xl,
  },
  estado: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.sm,
    backgroundColor: colors.bg.canvas,
  },
  estadoConGap: {
    gap: spacing.lg,
  },
});
