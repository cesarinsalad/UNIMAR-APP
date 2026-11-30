import { Stack } from 'expo-router';
import { ArrowLeftIcon, ArrowSquareOutIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  CORREOS_DIRECTORIO,
  REVISADO_EL_TEXTO,
  TELEFONOS_DIRECTORIO,
  URL_DIRECTORIO,
} from '@/features/directorio/datos/directorio';
import { abrirEnlace } from '@/shared/lib/enlaces';
import { volverA } from '@/shared/lib/navegacion';
import {
  AvisoFuente,
  BotonCircular,
  Card,
  FilaContacto,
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

const SECCIONES = [
  { titulo: 'Correos electrónicos', contactos: CORREOS_DIRECTORIO },
  { titulo: 'Números telefónicos', contactos: TELEFONOS_DIRECTORIO },
] as const;

const ERROR_CONTACTO =
  'No se pudo abrir el contacto. Revisa que tengas una app de correo o teléfono configurada.';
const ERROR_ENLACE =
  'No se pudo abrir el enlace. Revisa tu conexión e intenta de nuevo.';

/**
 * Directorio académico: correos y teléfonos oficiales de las dependencias.
 * Contenido estático de la web institucional; cada fila abre la app del
 * sistema con la que se atiende el contacto.
 */
export default function DirectorioScreen() {
  const insets = useSafeAreaInsets();
  const [errorContacto, setErrorContacto] = useState<string | null>(null);
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);

  async function abrirContacto(destino: string) {
    setErrorContacto(null);
    const abierto = await abrirEnlace(destino);
    if (!abierto) setErrorContacto(ERROR_CONTACTO);
  }

  async function abrirOficial() {
    setErrorEnlace(null);
    const abierto = await abrirEnlace(URL_DIRECTORIO);
    if (!abierto) setErrorEnlace(ERROR_ENLACE);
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
            Directorio académico
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            Correos y teléfonos oficiales de las dependencias de la UNIMAR.
          </ThemedText>
        </View>

        <AvisoFuente
          revisadoEl={REVISADO_EL_TEXTO}
          texto="Datos de contacto publicados por la universidad."
        />

        {SECCIONES.map((seccion) => (
          <View key={seccion.titulo} style={estilos.seccion}>
            <SectionHeader title={seccion.titulo} />
            <Card padding="zero" paddingV="xs">
              {seccion.contactos.map((contacto, indice) => (
                <View key={contacto.destino}>
                  {indice > 0 ? <SeparadorFino /> : null}
                  <FilaContacto
                    contacto={{
                      etiqueta: contacto.dependencia,
                      tipo: contacto.tipo,
                      valor: contacto.valor,
                      destino: contacto.destino,
                    }}
                    onPress={() => {
                      void abrirContacto(contacto.destino);
                    }}
                  />
                </View>
              ))}
            </Card>
          </View>
        ))}

        {errorContacto ? <TextoError>{errorContacto}</TextoError> : null}

        <View style={estilos.seccion}>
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
              void abrirOficial();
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
