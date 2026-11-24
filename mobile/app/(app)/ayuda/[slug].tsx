import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon } from 'phosphor-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AcordeonPregunta } from '@/features/ayuda/components/AcordeonPregunta';
import { IconoDeAyuda } from '@/features/ayuda/components/IconoDeAyuda';
import { CATALOGO_AYUDA } from '@/features/ayuda/datos/catalogo';
import { buscarTemaParaRol } from '@/features/ayuda/helpers';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { volverA } from '@/shared/lib/navegacion';
import {
  BotonCircular,
  Card,
  EstadoCentrado,
  SeparadorFino,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  radius,
  spacing,
} from '@/shared/ui';

/**
 * Detalle de un tema del manual de usuario: lista de preguntas en acordeón
 * filtradas para el rol activo.
 */
export default function AyudaTemaScreen() {
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const usuario = useSesionStore((s) => s.usuario);

  const id = Array.isArray(slug) ? slug[0] : slug;
  const tema = useMemo(
    () => buscarTemaParaRol(CATALOGO_AYUDA, id, usuario?.rol),
    [id, usuario?.rol],
  );

  // Primera pregunta desplegada por defecto para ofrecer valor inmediato.
  const [abiertas, setAbiertas] = useState<Record<string, boolean>>(() => {
    const primera = tema?.preguntas[0]?.id;
    return primera ? { [primera]: true } : {};
  });

  function alternar(preguntaId: string) {
    setAbiertas((prev) => ({ ...prev, [preguntaId]: !prev[preguntaId] }));
  }

  if (!tema) {
    return (
      <ThemedView variant="base" style={estilos.pantalla}>
        <Stack.Screen options={{ headerShown: false }} />
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
            Este tema no está disponible en tu perfil.
          </ThemedText>
          <ThemedButton
            title="Volver a Preguntas frecuentes"
            variant="tonal"
            onPress={() => volverA('/ayuda')}
          />
        </EstadoCentrado>
      </ThemedView>
    );
  }

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.volver, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={() => volverA('/ayuda')}>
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
          <View style={estilos.iconoCabecera}>
            <IconoDeAyuda icono={tema.icono} size={24} />
          </View>
          <ThemedText variant="headline" weight="bold">
            {tema.titulo}
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            {tema.descripcion}
          </ThemedText>
        </View>

        <Card padding="zero" paddingV="xs">
          {tema.preguntas.map((pregunta, indice) => (
            <View key={pregunta.id}>
              {indice > 0 ? <SeparadorFino /> : null}
              <AcordeonPregunta
                pregunta={pregunta}
                abierto={Boolean(abiertas[pregunta.id])}
                onToggle={() => alternar(pregunta.id)}
              />
            </View>
          ))}
        </Card>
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
  iconoCabecera: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  centrado: { textAlign: 'center' },
});
