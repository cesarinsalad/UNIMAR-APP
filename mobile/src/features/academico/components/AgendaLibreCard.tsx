import { StyleSheet, View } from 'react-native';
import {
  CalendarBlankIcon,
  SunHorizonIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import { colors, radius, spacing } from '@/shared/ui';
import { Card, ThemedButton, ThemedText } from '@/shared/ui';
import type { ResumenSemanaClases } from '../clases-de-dia';
import { nombreDia } from '../helpers';
import { formatearHora12 } from '../horario-bloques';

export interface AgendaLibreCardProps {
  resumen: ResumenSemanaClases;
  esError?: boolean;
  onReintentar?: () => void;
}

/**
 * Tarjeta estructurada para la sección "Tu agenda de hoy" cuando no hay
 * clases programadas hoy: reemplaza el texto centrado pasivo por contexto
 * útil de cuándo retoma el estudiante.
 */
export function AgendaLibreCard({
  resumen,
  esError = false,
  onReintentar,
}: AgendaLibreCardProps) {
  if (esError) {
    return (
      <Card elevationKey="sm" fileRule={colors.status.danger} paddingH="lg" paddingV="md">
        <View style={estilos.cabecera}>
          <View style={[estilos.iconoTile, estilos.iconoError]}>
            <WarningCircleIcon size={22} color={colors.status.danger} weight="duotone" />
          </View>
          <View style={estilos.texto}>
            <ThemedText variant="body" weight="semibold">
              No se pudo cargar tu horario
            </ThemedText>
            <ThemedText variant="bodySm" tone="secondary">
              Revisa tu conexión e intenta de nuevo.
            </ThemedText>
          </View>
        </View>
        {onReintentar ? (
          <View style={estilos.accionError}>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              size="sm"
              onPress={onReintentar}
            />
          </View>
        ) : null}
      </Card>
    );
  }

  const tieneSemana = resumen.diasConClases.length > 0;
  const { proximaJornada } = resumen;

  const titulo = tieneSemana ? 'Día libre de clases' : 'Sin clases registradas hoy';
  let subtitulo = 'Tu horario aparecerá aquí cuando tengas sesiones activas.';
  if (proximaJornada) {
    const etiquetaDia =
      proximaJornada.offsetDias === 1
        ? 'mañana'
        : `el ${nombreDia(proximaJornada.diaIso).toLowerCase()}`;
    subtitulo = `Retomas ${etiquetaDia} desde las ${formatearHora12(proximaJornada.primeraHora)}`;
  }

  return (
    <Card elevationKey="sm" paddingH="lg" paddingV="md">
      <View style={estilos.cabecera}>
        <View style={[estilos.iconoTile, estilos.iconoNormal]}>
          {tieneSemana ? (
            <SunHorizonIcon size={22} color={colors.brand.primary} weight="duotone" />
          ) : (
            <CalendarBlankIcon size={22} color={colors.brand.primary} weight="duotone" />
          )}
        </View>
        <View style={estilos.texto}>
          <ThemedText variant="body" weight="semibold">
            {titulo}
          </ThemedText>
          <ThemedText variant="bodySm" tone="secondary">
            {subtitulo}
          </ThemedText>
        </View>
      </View>
    </Card>
  );
}

const estilos = StyleSheet.create({
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconoTile: {
    width: 44,
    height: 44,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoNormal: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  iconoError: {
    backgroundColor: '#FEE2E2',
  },
  texto: {
    flex: 1,
    gap: 2,
  },
  accionError: {
    marginTop: spacing.md,
    alignSelf: 'flex-start',
  },
});
