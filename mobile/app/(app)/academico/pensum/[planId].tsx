import { ScrollView, StyleSheet, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DetallePensum } from '@/features/academico/components/DetallePensum';
import { buscarPlan } from '@/features/academico/pensum/catalogo';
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
 * Detalle de un plan concreto cuando la carrera ofrece varios
 * (cohortes/menciones). El id llega desde el selector de
 * `/academico/pensum`; un id ajeno no monta un plan inventado.
 */
export default function PensumPlanScreen() {
  const insets = useSafeAreaInsets();
  const { planId } = useLocalSearchParams<{ planId?: string }>();
  const id = Array.isArray(planId) ? planId[0] : planId;
  const plan = buscarPlan(id);

  return (
    <ThemedView variant="base" style={estilos.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.filaBotones, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={volver}>
          <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
        </BotonCircular>
      </View>

      {!plan ? (
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
            Ese plan de estudios no está disponible.
          </ThemedText>
          <ThemedButton title="Volver al pénsum" variant="tonal" onPress={volver} />
        </EstadoCentrado>
      ) : (
        <ScrollView
          contentContainerStyle={[
            estilos.scroll,
            {
              paddingTop: spacing.md + 40 + spacing.sm,
              paddingBottom: insets.bottom + spacing.xl,
            },
          ]}
          showsVerticalScrollIndicator={false}>
          <DetallePensum plan={plan} />
        </ScrollView>
      )}
    </ThemedView>
  );
}

function volver() {
  volverA('/academico/pensum');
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
  scroll: {
    flexGrow: 1,
    width: '100%',
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
  },
  centrado: {
    textAlign: 'center',
  },
});
