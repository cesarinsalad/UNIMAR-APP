import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetallePensum } from '@/features/academico/components/DetallePensum';
import { PensumSection } from '@/features/academico/components/PensumSection';
import { SelectorPensum } from '@/features/academico/components/SelectorPensum';
import { SkeletonPensum } from '@/features/academico/components/SkeletonPensum';
import { agruparPorTrimestre } from '@/features/academico/helpers';
import { usePensum } from '@/features/academico/hooks/usePensum';
import { usePerfil } from '@/features/academico/hooks/usePerfil';
import { planPorCodigo, planesDeCarrera } from '@/features/academico/pensum/catalogo';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { volverA } from '@/shared/lib/navegacion';
import { colors, layout, spacing } from '@/shared/ui';
import {
  BotonCircular,
  EstadoCentrado,
  ThemedButton,
  ThemedText,
  ThemedView,
} from '@/shared/ui';

/**
 * Entrada del pénsum desde Perfil. El plan oficial vive compilado en
 * `assets/pensum/*.md` → `pensum/datos.generated.ts`; el endpoint
 * `/academico/pensum` queda solo como respaldo para carreras sin archivo.
 *
 * - Plan del perfil conocido (`pensumCodigo`) → se muestra directo.
 * - Una sola versión → se muestra directo (sin paso intermedio).
 * - Varias versiones/menciones sin plan identificado → selector; el detalle
 *   va a `[planId]`.
 * - Sin archivo local → se conserva el comportamiento del contrato API.
 */
export default function PensumScreen() {
  const insets = useSafeAreaInsets();
  const perfil = usePerfil();
  const carrera = perfil.data?.carrera ?? null;
  const planes = useMemo(() => planesDeCarrera(carrera), [carrera]);
  const perfiles = useSesionStore((s) => s.perfiles);
  const usuario = useSesionStore((s) => s.usuario);
  const perfilActivo = perfiles.find((p) =>
    usuario?.perfil_id ? p.id === usuario.perfil_id : p.rol === usuario?.rol,
  );
  const pensumCodigo = perfilActivo?.pensumCodigo ?? null;
  const planAuto = useMemo(
    () => planPorCodigo(planes, pensumCodigo),
    [planes, pensumCodigo],
  );
  const sinPlanLocal =
    !perfil.isPending && !perfil.isError && planes.length === 0;
  const pensumApi = usePensum(sinPlanLocal ? carrera : null);

  function abrirPlan(planId: string) {
    router.push({
      pathname: '/academico/pensum/[planId]',
      params: { planId },
    });
  }

  return (
    <ThemedView variant="base" style={estilos.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.filaBotones, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={volver}>
          <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
        </BotonCircular>
      </View>

      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.md + 40 + spacing.sm,
            paddingBottom: insets.bottom + spacing.xl,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        {perfil.isPending ? (
          <SkeletonPensum />
        ) : perfil.isError ? (
          <EstadoCentrado gap>
            <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
              No se pudo cargar el plan de estudios.
            </ThemedText>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              loading={perfil.isRefetching}
              onPress={() => void perfil.refetch()}
            />
          </EstadoCentrado>
        ) : planAuto ? (
          <DetallePensum plan={planAuto} />
        ) : planes.length > 1 ? (
          <SelectorPensum
            planes={planes}
            onElegir={(plan) => abrirPlan(plan.id)}
          />
        ) : planes.length === 1 ? (
          <DetallePensum plan={planes[0]!} />
        ) : !carrera ? (
          <EstadoCentrado gap>
            <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
              Aún no tenemos el pénsum de tu carrera.
            </ThemedText>
            <ThemedText variant="body" tone="secondary" style={estilos.centrado}>
              Consulta con Control de Estudios para confirmar tu plan vigente.
            </ThemedText>
          </EstadoCentrado>
        ) : pensumApi.isPending ? (
          <SkeletonPensum />
        ) : pensumApi.isError || !pensumApi.data ? (
          <EstadoCentrado gap>
            <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
              Aún no tenemos el pénsum de tu carrera.
            </ThemedText>
            <ThemedText variant="body" tone="secondary" style={estilos.centrado}>
              Consulta con Control de Estudios para confirmar tu plan vigente.
            </ThemedText>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              loading={pensumApi.isRefetching}
              onPress={() => void pensumApi.refetch()}
            />
          </EstadoCentrado>
        ) : (
          <>
            <View style={estilos.cabecera}>
              <ThemedText variant="headline" weight="bold">
                Pensum académico
              </ThemedText>
              <ThemedText variant="body" tone="secondary">
                {pensumApi.data.carrera}
              </ThemedText>
            </View>
            <PensumSection
              grupos={agruparPorTrimestre(
                pensumApi.data.materias.map((materia) => ({
                  ...materia,
                  aprobada: false,
                })),
              )}
            />
          </>
        )}
      </ScrollView>
    </ThemedView>
  );
}

/** El back circular blindado: fallback al Perfil (tab de origen). */
function volver() {
  volverA('/perfil');
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  filaBotones: {
    position: 'absolute',
    left: spacing.lg,
    zIndex: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cabecera: {
    gap: spacing.sm,
  },
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  centrado: {
    textAlign: 'center',
  },
});
