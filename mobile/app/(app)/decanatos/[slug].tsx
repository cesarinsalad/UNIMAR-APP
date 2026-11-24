import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon, ArrowSquareOutIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FichaDecanato } from '@/features/decanatos/components/FichaDecanato';
import {
  CATALOGO_DECANATOS,
  REVISADO_EL_TEXTO,
} from '@/features/decanatos/datos/decanatos';
import { ETIQUETA_GRUPO, buscarDecanato } from '@/features/decanatos/helpers';
import { abrirEnlace } from '@/shared/lib/enlaces';
import { volverA } from '@/shared/lib/navegacion';
import {
  AvisoFuente,
  BotonCircular,
  EstadoCentrado,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  spacing,
} from '@/shared/ui';

/** Detalle de un decanato: carreras, autoridades y contacto general. */
export default function DecanatoDetalleScreen() {
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);

  const id = Array.isArray(slug) ? slug[0] : slug;
  const decanato = buscarDecanato(CATALOGO_DECANATOS, id);

  async function abrirOficial(url: string) {
    setErrorEnlace(null);
    const abierto = await abrirEnlace(url);
    if (!abierto) {
      setErrorEnlace('No se pudo abrir el enlace. Revisa tu conexión e intenta de nuevo.');
    }
  }

  if (!decanato) {
    return (
      <ThemedView variant="base" style={estilos.pantalla}>
        <Stack.Screen options={{ headerShown: false }} />
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
            Ese decanato no está disponible.
          </ThemedText>
          <ThemedButton title="Volver" variant="tonal" onPress={() => volverA('/decanatos')} />
        </EstadoCentrado>
      </ThemedView>
    );
  }

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.volver, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={() => volverA('/decanatos')}>
          <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
        </BotonCircular>
      </View>

      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.md + 40 + spacing.sm,
            paddingBottom: insets.bottom + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={estilos.cabecera}>
          <ThemedText variant="caption" weight="semibold" style={estilos.categoria}>
            {ETIQUETA_GRUPO[decanato.grupo]}
          </ThemedText>
          <ThemedText variant="headline" weight="bold">
            {decanato.nombre}
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            {decanato.descripcion}
          </ThemedText>
        </View>

        <FichaDecanato key={decanato.id} decanato={decanato} />

        <View style={estilos.cta}>
          <ThemedButton
            title="Ver en unimar.edu.ve"
            variant="tonal"
            icon={
              <ArrowSquareOutIcon
                size={18}
                color={colors.brand.primary}
                weight="bold"
              />
            }
            onPress={() => {
              void abrirOficial(decanato.urlOficial);
            }}
          />
          {errorEnlace ? <TextoError>{errorEnlace}</TextoError> : null}
        </View>

        <AvisoFuente revisadoEl={REVISADO_EL_TEXTO} />
      </ScrollView>
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: colors.bg.canvas },
  volver: {
    position: 'absolute',
    left: layout.screenPadding,
    zIndex: 2,
  },
  scroll: {
    paddingHorizontal: layout.screenPadding,
    gap: spacing.xl,
  },
  cabecera: { gap: spacing.sm },
  categoria: { color: colors.brand.primary },
  centrado: { textAlign: 'center' },
  cta: { gap: spacing.sm },
});
