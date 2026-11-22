import { StyleSheet, View } from 'react-native';
import {
  CalendarBlankIcon,
  SunHorizonIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import { colors, radius, spacing } from '@/shared/ui';
import { Card, PressableScale, ThemedButton, ThemedText } from '@/shared/ui';
import type { ResumenSemanaClases } from '../clases-de-dia';
import { nombreDia } from '../helpers';
import { DIAS_SEMANA_HORARIO, formatearHora12 } from '../horario-bloques';

export interface AgendaLibreCardProps {
  resumen: ResumenSemanaClases;
  hoyIso: number;
  esError?: boolean;
  onVerHorario: () => void;
  onReintentar?: () => void;
}

/**
 * Tarjeta estructurada para la sección "Tu agenda de hoy" cuando no hay
 * clases programadas hoy: reemplaza el texto centrado pasivo por contexto
 * útil de cuándo retoma el estudiante y una tira de ritmo semanal tocable.
 */
export function AgendaLibreCard({
  resumen,
  hoyIso,
  esError = false,
  onVerHorario,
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
  const diasSet = new Set(resumen.diasConClases);
  const { proximaJornada } = resumen;

  const titulo = tieneSemana ? 'Día libre de clases' : 'Sin clases registradas hoy';
  let subtitulo = 'Tu horario aparecerá aquí cuando tengas sesiones activas.';
  if (proximaJornada) {
    const etiquetaDia =
      proximaJornada.offsetDias === 1
        ? 'mañana'
        : `el ${nombreDia(proximaJornada.diaIso).toLowerCase()}`;
    const etiquetaCant =
      proximaJornada.cantidadClases === 1
        ? '1 clase'
        : `${proximaJornada.cantidadClases} clases`;
    subtitulo = `Retomas ${etiquetaDia} · ${etiquetaCant} desde las ${formatearHora12(proximaJornada.primeraHora)}`;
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

      {tieneSemana ? (
        <>
          <View style={estilos.divisor} />
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Ver horario semanal completo"
            onPress={onVerHorario}>
            <View style={estilos.microCabecera}>
              <ThemedText variant="caption" weight="medium" tone="secondary">
                Tu semana
              </ThemedText>
            </View>
            <View style={estilos.tiraSemana}>
              {DIAS_SEMANA_HORARIO.map((dia) => {
                const esHoy = dia.iso === hoyIso;
                const tieneClase = diasSet.has(dia.iso);

                return (
                  <View key={dia.iso} style={estilos.columnaDia}>
                    <View
                      style={[
                        estilos.circuloDia,
                        esHoy ? estilos.circuloHoy : null,
                      ]}>
                      <ThemedText
                        variant="caption"
                        weight="semibold"
                        numberOfLines={1}
                        maxFontSizeMultiplier={1.15}
                        style={{
                          color: esHoy
                            ? colors.brand.primary
                            : tieneClase
                              ? colors.text.primary
                              : colors.text.secondary,
                        }}>
                        {dia.corto}
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        estilos.puntoDia,
                        {
                          backgroundColor: tieneClase
                            ? colors.brand.primary
                            : 'transparent',
                        },
                      ]}
                    />
                  </View>
                );
              })}
            </View>
          </PressableScale>
        </>
      ) : null}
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
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
    marginVertical: spacing.md,
  },
  microCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  tiraSemana: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  columnaDia: {
    flex: 1,
    alignItems: 'center',
  },
  circuloDia: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circuloHoy: {
    backgroundColor: colors.brand.surfaceBlue,
    borderWidth: 1.5,
    borderColor: colors.brand.primary,
  },
  puntoDia: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: spacing.xs,
  },
});
