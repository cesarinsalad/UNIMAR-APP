import { Stack, useLocalSearchParams } from 'expo-router';
import { ArrowLeftIcon, ArrowSquareOutIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { FichaDetalle } from '@/features/servicios/components/FichaDetalle';
import { FichaTramite } from '@/features/servicios/components/FichaTramite';
import {
  CATALOGO_SERVICIOS,
  REVISADO_EL_TEXTO,
} from '@/features/servicios/datos/catalogo';
import {
  ETIQUETA_CATEGORIA,
  buscarServicio,
} from '@/features/servicios/helpers';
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

/**
 * Detalle de un servicio académico. Una sola ruta dinámica sirve a los
 * trámites (con selector de modalidad) y a las fichas informativas.
 */
export default function ServicioDetalleScreen() {
  const insets = useSafeAreaInsets();
  const { slug } = useLocalSearchParams<{ slug?: string }>();
  const usuario = useSesionStore((s) => s.usuario);
  const [errorEnlace, setErrorEnlace] = useState<string | null>(null);

  const id = Array.isArray(slug) ? slug[0] : slug;
  const servicio = buscarServicio(CATALOGO_SERVICIOS, id);

  async function abrirOficial(url: string) {
    setErrorEnlace(null);
    const abierto = await abrirEnlace(url);
    if (!abierto) {
      setErrorEnlace('No se pudo abrir el enlace. Revisa tu conexión e intenta de nuevo.');
    }
  }

  if (usuario?.rol !== 'ESTUDIANTE') {
    return (
      <ThemedView variant="base" style={estilos.pantalla}>
        <Stack.Screen options={{ headerShown: false }} />
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
            Los servicios académicos están disponibles solo para estudiantes.
          </ThemedText>
          <ThemedButton title="Volver" variant="tonal" onPress={() => volverA('/perfil')} />
        </EstadoCentrado>
      </ThemedView>
    );
  }

  if (!servicio) {
    return (
      <ThemedView variant="base" style={estilos.pantalla}>
        <Stack.Screen options={{ headerShown: false }} />
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.centrado}>
            Ese servicio no está disponible.
          </ThemedText>
          <ThemedButton title="Volver" variant="tonal" onPress={() => volverA('/servicios')} />
        </EstadoCentrado>
      </ThemedView>
    );
  }

  const urlOficial =
    servicio.tipo === 'enlace' ? servicio.url : (servicio.urlOficial ?? null);

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.volver, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={() => volverA('/servicios')}>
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
            {ETIQUETA_CATEGORIA[servicio.categoria]}
          </ThemedText>
          <ThemedText variant="headline" weight="bold">
            {servicio.titulo}
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            {servicio.descripcion}
          </ThemedText>
        </View>

        {servicio.tipo === 'tramite' ? (
          <FichaTramite key={servicio.id} tramite={servicio} />
        ) : servicio.tipo === 'ficha' ? (
          <FichaDetalle key={servicio.id} ficha={servicio} />
        ) : null}

        {urlOficial ? (
          <View style={estilos.cta}>
            <ThemedButton
              title={servicio.tipo === 'enlace' ? 'Abrir enlace' : 'Ver en la página oficial'}
              variant="tonal"
              icon={
                <ArrowSquareOutIcon
                  size={18}
                  color={colors.brand.primary}
                  weight="bold"
                />
              }
              onPress={() => {
                void abrirOficial(urlOficial);
              }}
            />
            {errorEnlace ? <TextoError>{errorEnlace}</TextoError> : null}
          </View>
        ) : null}

        <AvisoFuente
          revisadoEl={REVISADO_EL_TEXTO}
          texto="Los trámites no se realizan dentro de la app. Todo el contenido es informativo."
        />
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
