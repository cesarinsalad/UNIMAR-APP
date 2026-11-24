import { Stack, router } from 'expo-router';
import { ArrowLeftIcon, ArrowSquareOutIcon } from 'phosphor-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { FilaServicio } from '@/features/servicios/components/FilaServicio';
import { IconoDeServicio } from '@/features/servicios/components/IconoDeServicio';
import {
  CATALOGO_SERVICIOS,
  REVISADO_EL_TEXTO,
} from '@/features/servicios/datos/catalogo';
import {
  ETIQUETA_CATEGORIA,
  serviciosDe,
  serviciosDestacados,
} from '@/features/servicios/helpers';
import type { CategoriaServicio, ServicioAcademico } from '@/features/servicios/types';
import { abrirEnlace } from '@/shared/lib/enlaces';
import { volverA } from '@/shared/lib/navegacion';
import {
  AvisoFuente,
  BotonCircular,
  Card,
  EstadoCentrado,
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

const SECCIONES: readonly CategoriaServicio[] = ['pagos', 'apoyo', 'recursos'];

type SeccionError = CategoriaServicio | 'accesos';

/**
 * Directorio de servicios académicos (solo estudiantes). Contenido estático
 * del catálogo; las acciones externas abren el navegador del sistema.
 */
export default function ServiciosScreen() {
  const insets = useSafeAreaInsets();
  const usuario = useSesionStore((s) => s.usuario);
  const [errorEnlace, setErrorEnlace] = useState<{
    mensaje: string;
    seccion: SeccionError;
  } | null>(null);

  const destacados = serviciosDestacados(CATALOGO_SERVICIOS);

  async function abrir(
    servicio: ServicioAcademico,
    seccion: SeccionError = servicio.categoria,
  ) {
    setErrorEnlace(null);
    if (servicio.tipo === 'enlace') {
      const abierto = await abrirEnlace(servicio.url);
      if (!abierto) {
        setErrorEnlace({
          mensaje: 'No se pudo abrir el enlace. Revisa tu conexión e intenta de nuevo.',
          seccion,
        });
      }
      return;
    }
    router.push(`/servicios/${servicio.id}` as never);
  }

  function seccion(categoria: CategoriaServicio) {
    const servicios = serviciosDe(CATALOGO_SERVICIOS, categoria);
    if (servicios.length === 0) return null;
    return (
      <View key={categoria} style={estilos.seccion}>
        <SectionHeader title={ETIQUETA_CATEGORIA[categoria]} />
        <Card padding="zero" paddingV="xs">
          {servicios.map((servicio, indice) => (
            <View key={servicio.id}>
              {indice > 0 ? <SeparadorFino /> : null}
              <FilaServicio
                servicio={servicio}
                onPress={() => {
                  void abrir(servicio);
                }}
              />
            </View>
          ))}
        </Card>
        {errorEnlace?.seccion === categoria ? (
          <TextoError>{errorEnlace.mensaje}</TextoError>
        ) : null}
      </View>
    );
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
            Servicios académicos
          </ThemedText>
          <ThemedText variant="body" tone="secondaryStrong">
            Trámites, pagos y apoyo de la UNIMAR, con la información oficial en un solo lugar.
          </ThemedText>
        </View>

        <AvisoFuente
          revisadoEl={REVISADO_EL_TEXTO}
          texto="Los trámites no se realizan dentro de la app. Todo el contenido es informativo."
        />

        {/* La tarea primero: los trámites abren el directorio, no el aviso. */}
        {seccion('tramites')}

        <View style={estilos.seccion}>
          <SectionHeader title="Accesos directos" />
          <View style={estilos.botones}>
            {destacados.map((servicio, indice) => {
              const esPrimario = indice === 0;
              const color = esPrimario
                ? colors.text.onPrimary
                : colors.brand.primary;
              return (
                <ThemedButton
                  key={servicio.id}
                  title={servicio.titulo}
                  variant={esPrimario ? 'primary' : 'tonal'}
                  size="md"
                  icon={
                    <IconoDeServicio
                      icono={servicio.icono}
                      size={18}
                      color={color}
                    />
                  }
                  trailingIcon={
                    <ArrowSquareOutIcon size={16} color={color} weight="bold" />
                  }
                  onPress={() => {
                    void abrir(servicio, 'accesos');
                  }}
                />
              );
            })}
          </View>
          {errorEnlace?.seccion === 'accesos' ? (
            <TextoError>{errorEnlace.mensaje}</TextoError>
          ) : null}
        </View>

        {SECCIONES.map((categoria) => seccion(categoria))}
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
  centrado: { textAlign: 'center' },
  seccion: { gap: spacing.md },
  botones: { gap: spacing.sm },
});
