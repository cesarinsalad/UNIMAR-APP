import { Stack, router } from 'expo-router';
import { ArrowLeftIcon, ArrowSquareOutIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilaDecanato } from '@/features/decanatos/components/FilaDecanato';
import {
  CATALOGO_DECANATOS,
  REVISADO_EL_TEXTO,
  URL_DIRECTORIO_CONTACTOS,
} from '@/features/decanatos/datos/decanatos';
import { ETIQUETA_GRUPO, decanatosDe } from '@/features/decanatos/helpers';
import type { GrupoDecanato } from '@/features/decanatos/types';
import { abrirEnlace } from '@/shared/lib/enlaces';
import { volverA } from '@/shared/lib/navegacion';
import {
  AvisoFuente,
  BotonCircular,
  Card,
  SectionHeader,
  SeparadorFino,
  TextoError,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  spacing,
} from '@/shared/ui';

const GRUPOS: readonly GrupoDecanato[] = ['pregrado', 'postgrado'];

/**
 * Directorio de decanatos y contactos. Contenido estático de la web
 * institucional; correos y teléfonos se abren con la app del sistema.
 */
export default function DecanatosScreen() {
  const insets = useSafeAreaInsets();
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);

  async function abrirDirectorio() {
    setErrorEnlace(null);
    const abierto = await abrirEnlace(URL_DIRECTORIO_CONTACTOS);
    if (!abierto) {
      setErrorEnlace('No se pudo abrir el enlace. Revisa tu conexión e intenta de nuevo.');
    }
  }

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
            Decanatos
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            Autoridades, correos y teléfonos de las áreas académicas de la UNIMAR.
          </ThemedText>
        </View>

        <AvisoFuente
          revisadoEl={REVISADO_EL_TEXTO}
          texto="Datos de contacto publicados por la universidad."
        />

        {GRUPOS.map((grupo) => {
          const decanatos = decanatosDe(CATALOGO_DECANATOS, grupo);
          if (decanatos.length === 0) return null;
          return (
            <View key={grupo} style={estilos.seccion}>
              <SectionHeader title={ETIQUETA_GRUPO[grupo]} />
              <Card padding="zero" paddingV="xs">
                {decanatos.map((decanato, indice) => (
                  <View key={decanato.id}>
                    {indice > 0 ? <SeparadorFino /> : null}
                    <FilaDecanato
                      decanato={decanato}
                      onPress={() => {
                        router.push(`/decanatos/${decanato.id}` as never);
                      }}
                    />
                  </View>
                ))}
              </Card>
            </View>
          );
        })}

        <View style={estilos.seccion}>
          <ThemedButton
            title="Directorio completo de contactos"
            variant="ghost"
            icon={
              <ArrowSquareOutIcon
                size={18}
                color={colors.brand.primary}
                weight="bold"
              />
            }
            onPress={() => {
              void abrirDirectorio();
            }}
          />
          {errorEnlace ? <TextoError>{errorEnlace}</TextoError> : null}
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
});
