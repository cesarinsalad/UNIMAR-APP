import { Stack, router } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TarjetaTemaAyuda } from '@/features/ayuda/components/TarjetaTemaAyuda';
import { CATALOGO_AYUDA } from '@/features/ayuda/datos/catalogo';
import { temasParaRol } from '@/features/ayuda/helpers';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { volverA } from '@/shared/lib/navegacion';
import {
  BotonCircular,
  SectionHeader,
  ThemedText,
  ThemedView,
  colors,
  layout,
  spacing,
} from '@/shared/ui';

/**
 * Portada del manual de usuario / Preguntas frecuentes.
 * Muestra tarjetas por tema adaptadas al rol activo.
 */
export default function AyudaScreen() {
  const insets = useSafeAreaInsets();
  const usuario = useSesionStore((s) => s.usuario);

  const rol = usuario?.rol;
  const temas = useMemo(() => temasParaRol(CATALOGO_AYUDA, rol), [rol]);

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.volver, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={() => volverA('/perfil')}>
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
          <ThemedText variant="headline" weight="bold">
            Preguntas frecuentes
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            Elige un tema para resolver tus dudas.
          </ThemedText>
        </View>

        <View style={estilos.seccion}>
          <SectionHeader title="Temas" />
          <View style={estilos.listaTemas}>
            {temas.map((tema) => (
              <TarjetaTemaAyuda
                key={tema.id}
                tema={tema}
                onPress={() => router.push(`/ayuda/${tema.id}` as never)}
              />
            ))}
          </View>
        </View>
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
  seccion: { gap: spacing.md },
  listaTemas: { gap: spacing.md },
});
