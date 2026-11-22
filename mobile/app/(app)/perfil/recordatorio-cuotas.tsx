import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowLeftIcon,
  BellRingingIcon,
  CalendarCheckIcon,
  CalendarDotsIcon,
  ClockIcon,
  InfoIcon,
  ReceiptIcon,
} from 'phosphor-react-native';

import {
  useActualizarPreferencias,
  usePreferencias,
} from '@/features/identidad/hooks/usePreferencias';
import {
  calcularProximoRecordatorio,
  formatearProximoRecordatorio,
} from '@/features/identidad/recordatorio-cuotas';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { volverA } from '@/shared/lib/navegacion';
import {
  BotonCircular,
  Card,
  EstadoCentrado,
  SkeletonFormulario,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  layout,
  radius,
  spacing,
} from '@/shared/ui';

/**
 * Configuración del recordatorio mensual de pago de cuotas (exclusivo para
 * estudiantes). Persiste en backend y dispara el día 15 a las 9:00 a. m. VET.
 */
export default function RecordatorioCuotasScreen() {
  const insets = useSafeAreaInsets();
  const usuario = useSesionStore((s) => s.usuario);
  const pushDeshabilitado = useSesionStore((s) => s.pushDeshabilitado);
  const esEstudiante = usuario?.rol === 'ESTUDIANTE';

  const preferencias = usePreferencias(esEstudiante);
  const actualizar = useActualizarPreferencias();

  const activo = preferencias.data?.recordatorioCuotas ?? false;
  const proximoRecordatorio = formatearProximoRecordatorio(calcularProximoRecordatorio());

  return (
    <ThemedView variant="base" style={estilos.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <View style={[estilos.filaBotones, { top: spacing.md }]}>
        <BotonCircular label="Volver" onPress={volver}>
          <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
        </BotonCircular>
      </View>

      {!esEstudiante ? (
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.textoCentrado}>
            Los recordatorios de cuotas están disponibles solo para estudiantes.
          </ThemedText>
        </EstadoCentrado>
      ) : preferencias.isPending ? (
        <View style={estilos.esqueleto}>
          <SkeletonFormulario
            campos={2}
            tarjetas={2}
            label="Cargando recordatorios de cuotas"
          />
        </View>
      ) : preferencias.isError ? (
        <EstadoCentrado gap>
          <ThemedText variant="subtitle" weight="semibold" style={estilos.textoCentrado}>
            No se pudo cargar la configuración de recordatorios.
          </ThemedText>
          <ThemedButton
            title="Reintentar"
            variant="tonal"
            onPress={() => void preferencias.refetch()}
          />
        </EstadoCentrado>
      ) : (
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
              Recordatorios de Cuotas
            </ThemedText>
            <ThemedText variant="body" tone="secondary">
              Recibe un aviso mensual para recordar el pago de tu cuota universitaria.
            </ThemedText>
          </View>

          <Card padding="lg" style={estilos.tarjeta}>
            <View style={estilos.filaSwitch}>
              <View style={estilos.tile}>
                <ReceiptIcon size={20} color={colors.brand.primary} weight="duotone" />
              </View>
              <View style={estilos.textoFlex}>
                <ThemedText variant="body" weight="medium">
                  Recordatorio mensual
                </ThemedText>
                <ThemedText
                  variant="caption"
                  tone="tertiary"
                  style={actualizar.isError ? estilos.textoError : undefined}>
                  {actualizar.isError
                    ? 'No se pudo guardar el cambio. Intenta de nuevo'
                    : activo
                      ? 'Activo · Cada día 15 a las 9:00 a. m.'
                      : 'Desactivado'}
                </ThemedText>
              </View>
              <Switch
                accessibilityLabel="Activar recordatorios de cuotas"
                value={activo}
                disabled={actualizar.isPending}
                onValueChange={(v) => {
                  actualizar.mutate(v);
                }}
                trackColor={{
                  true: colors.brand.primary as string,
                  false: colors.border.subtle,
                }}
              />
            </View>

            {activo ? (
              <View style={estilos.proximoBloque}>
                <CalendarCheckIcon size={20} color={colors.brand.primary} weight="duotone" />
                <View style={estilos.textoFlex}>
                  <ThemedText variant="caption" tone="secondary">
                    Próximo recordatorio
                  </ThemedText>
                  <ThemedText variant="bodySm" weight="semibold" style={estilos.textoMarca}>
                    {proximoRecordatorio}
                  </ThemedText>
                </View>
              </View>
            ) : null}
          </Card>

          {Platform.OS !== 'web' && activo && pushDeshabilitado ? (
            <View style={estilos.avisoPush}>
              <InfoIcon
                size={18}
                color={colors.brand.primary}
                weight="duotone"
                style={estilos.iconoAviso}
              />
              <ThemedText variant="caption" tone="secondary" style={estilos.textoFlex}>
                Las notificaciones push están desactivadas en este dispositivo. El recordatorio
                llegará a tu bandeja de notificaciones; puedes reactivar los avisos push en Perfil →
                Preferencias.
              </ThemedText>
            </View>
          ) : null}

          <Card padding="lg" style={estilos.tarjeta}>
            <ThemedText variant="subtitle" weight="semibold">
              Cómo funciona
            </ThemedText>
            <View style={estilos.listaDetalle}>
              <FilaDetalle
                icono={<CalendarDotsIcon size={20} color={colors.brand.primary} weight="duotone" />}
                titulo="Frecuencia"
                descripcion="Todos los días 15 de cada mes."
              />
              <FilaDetalle
                icono={<ClockIcon size={20} color={colors.brand.primary} weight="duotone" />}
                titulo="Hora de envío"
                descripcion="9:00 a. m. (hora de Venezuela)."
              />
              <FilaDetalle
                icono={<BellRingingIcon size={20} color={colors.brand.primary} weight="duotone" />}
                titulo="Dónde lo recibes"
                descripcion="En tu bandeja de notificaciones y como aviso push en tu dispositivo."
              />
            </View>
          </Card>
        </ScrollView>
      )}
    </ThemedView>
  );
}

function FilaDetalle({
  icono,
  titulo,
  descripcion,
}: {
  icono: ReactNode;
  titulo: string;
  descripcion: string;
}) {
  return (
    <View style={estilos.filaDetalle}>
      <View style={estilos.tile}>{icono}</View>
      <View style={estilos.textoFlex}>
        <ThemedText variant="bodySm" weight="medium">
          {titulo}
        </ThemedText>
        <ThemedText variant="caption" tone="secondary">
          {descripcion}
        </ThemedText>
      </View>
    </View>
  );
}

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
  scroll: {
    paddingHorizontal: layout.screenPadding,
    gap: spacing.lg,
  },
  esqueleto: {
    flex: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md + 40 + spacing.sm,
  },
  cabecera: {
    gap: spacing.sm,
  },
  tarjeta: {
    gap: spacing.md,
  },
  filaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  tile: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoFlex: {
    flex: 1,
    gap: 2,
  },
  textoError: {
    color: colors.status.danger,
  },
  textoCentrado: {
    textAlign: 'center',
  },
  proximoBloque: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  textoMarca: {
    color: colors.brand.primary,
  },
  avisoPush: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  iconoAviso: {
    marginTop: 1,
  },
  listaDetalle: {
    gap: spacing.md,
  },
  filaDetalle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
