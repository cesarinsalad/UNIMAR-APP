import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeOut, LinearTransition } from 'react-native-reanimated';
import {
  BellRingingIcon,
  CalendarPlusIcon,
  CheckCircleIcon,
  CircleIcon,
  GraduationCapIcon,
  MegaphoneIcon,
  ProhibitIcon,
  ReceiptIcon,
  WarningCircleIcon,
} from 'phosphor-react-native';

import {
  PALETA_ESTADO_PUBLICACION,
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';
import { MOVIMIENTO } from '@/shared/ui/movimiento';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import type { Notificacion, TipoNotificacion } from '../types';
import { horaNotificacion } from '../grupos';

type IconoPhosphor = React.ComponentType<{
  size?: number;
  color?: string;
  weight?: 'regular' | 'fill' | 'duotone';
}>;

interface PresentacionTipo {
  /** Clasificación breve: no repite el titular, lo firma. */
  etiqueta: string;
  Icono: IconoPhosphor;
  /**
   * Familia visual del tile. `rechazo` = rojo de devolución (problema);
   * `aviso` = naranja de alerta urgente (aviso institucional). Son cosas
   * distintas y no deben compartir color.
   */
  tono?: 'rechazo' | 'aviso';
}

const TIPOS: Record<TipoNotificacion, PresentacionTipo> = {
  COMUNICADO_PUBLICADO: { etiqueta: 'Comunicado', Icono: MegaphoneIcon },
  COMUNICADO_RECHAZADO: {
    etiqueta: 'Comunicado devuelto',
    Icono: ProhibitIcon,
    tono: 'rechazo',
  },
  EVENTO_OFICIAL_CREADO: { etiqueta: 'Evento oficial', Icono: CalendarPlusIcon },
  EVENTO_RECORDATORIO: { etiqueta: 'Recordatorio', Icono: BellRingingIcon },
  NOTA_PUBLICADA: { etiqueta: 'Nota publicada', Icono: GraduationCapIcon },
  CUOTA_RECORDATORIO: { etiqueta: 'Recordatorio de cuota', Icono: ReceiptIcon },
  ALERTA_URGENTE: {
    etiqueta: 'Alerta urgente',
    Icono: WarningCircleIcon,
    tono: 'aviso',
  },
};

const PRESENTACION_DEFAULT: PresentacionTipo = {
  etiqueta: 'Notificación',
  Icono: BellRingingIcon,
};

/**
 * Los avisos de decanato se guardan como `COMUNICADO_PUBLICADO` con
 * `rolDestino = ESTUDIANTE`: comparten el tipo del comunicado, pero se
 * firman distinto para que el estudiante sepa que es de su decanato.
 */
function presentacionDe(notificacion: Notificacion): PresentacionTipo {
  if (
    notificacion.tipo === 'COMUNICADO_PUBLICADO' &&
    notificacion.rolDestino === 'ESTUDIANTE'
  ) {
    return { etiqueta: 'Aviso de decanato', Icono: MegaphoneIcon };
  }
  return TIPOS[notificacion.tipo] ?? PRESENTACION_DEFAULT;
}

interface Props {
  notificacion: Notificacion;
  /** La pantalla decide qué hacer al tocar (marcar leída + deep-link). */
  onAbrir: (notificacion: Notificacion) => void;
  modoSeleccion?: boolean;
  seleccionada?: boolean;
  onAlternarSeleccion?: (id: string) => void;
  onIniciarSeleccion?: (id: string) => void;
}

/**
 * Fila del registro de novedades (NO es una tarjeta: vive dentro del
 * documento del día, en NotificacionesList). El tipo se firma con icono +
 * clasificación al pie del bloque; el titular manda. Sin lectura = punto
 * naranja sobre el icono (el mismo lenguaje de la campana) + peso semibold.
 */
export function NotificacionFila({
  notificacion,
  onAbrir,
  modoSeleccion = false,
  seleccionada = false,
  onAlternarSeleccion,
  onIniciarSeleccion,
}: Props) {
  const noLeida = !notificacion.leida;
  const { etiqueta, Icono, tono } = presentacionDe(notificacion);
  const hora = horaNotificacion(notificacion.createdAt);
  const reducido = useMovimientoReducido();

  function manejarPress() {
    if (modoSeleccion) {
      onAlternarSeleccion?.(notificacion.id);
      return;
    }
    onAbrir(notificacion);
  }

  return (
    <Animated.View
      layout={
        reducido
          ? undefined
          : LinearTransition.duration(MOVIMIENTO.reacomodo)
      }
      exiting={reducido ? undefined : FadeOut.duration(MOVIMIENTO.salida)}>
      <Pressable
        onPress={manejarPress}
        onLongPress={
          !modoSeleccion && onIniciarSeleccion
            ? () => onIniciarSeleccion(notificacion.id)
            : undefined
        }
        accessibilityRole={modoSeleccion ? 'checkbox' : 'button'}
        accessibilityState={modoSeleccion ? { checked: seleccionada } : undefined}
        accessibilityLabel={`${etiqueta}${noLeida ? ', sin leer' : ''}. ${notificacion.titulo}. ${notificacion.cuerpo}`}
        android_ripple={{ color: colors.brand.surfaceBlue }}
        style={({ pressed }) => [
          estilos.fila,
          pressed && estilos.presionada,
        ]}>
        <Animated.View
          pointerEvents="none"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            StyleSheet.absoluteFill,
            estilos.seleccionada,
            !reducido && estilos.transicionSeleccion,
            { opacity: modoSeleccion && seleccionada ? 1 : 0 },
          ]}
        />
        {modoSeleccion ? (
          <View
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={estilos.selector}>
            {seleccionada ? (
              <CheckCircleIcon size={22} color={colors.brand.primary} weight="fill" />
            ) : (
              <CircleIcon size={22} color={colors.border.strong} weight="regular" />
            )}
          </View>
        ) : null}

        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            estilos.tile,
            tono === 'rechazo' && {
              backgroundColor: PALETA_ESTADO_PUBLICACION.DEVUELTO.bgLight,
            },
            tono === 'aviso' && { backgroundColor: colors.alerta.tint },
          ]}>
          <Icono
            size={20}
            color={
              tono === 'rechazo'
                ? PALETA_ESTADO_PUBLICACION.DEVUELTO.color
                : tono === 'aviso'
                  ? colors.alerta.ink
                  : colors.brand.primary
            }
            weight="regular"
          />
          {noLeida ? (
            <View
              style={[
                estilos.punto,
                modoSeleccion && seleccionada && estilos.puntoSeleccionado,
              ]}
            />
          ) : null}
        </View>

        <View style={estilos.textos}>
          <ThemedText
            variant="caption"
            weight={noLeida ? 'semibold' : 'medium'}
            numberOfLines={2}>
            {notificacion.titulo}
          </ThemedText>
          {notificacion.cuerpo ? (
            <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
              {notificacion.cuerpo}
            </ThemedText>
          ) : null}
          <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
            {hora ? `${etiqueta} · ${hora}` : etiqueta}
          </ThemedText>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const TAM_TILE = 40;

const estilos = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    backgroundColor: colors.bg.surface,
  },
  seleccionada: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  transicionSeleccion: {
    transitionProperty: 'opacity',
    transitionDuration: `${MOVIMIENTO.seleccion}ms`,
    transitionTimingFunction: 'ease-out',
  },
  presionada: {
    backgroundColor: colors.bg.canvas,
  },
  selector: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    width: TAM_TILE,
    height: TAM_TILE,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand.surfaceBlue,
  },
  /** Punto de no leída: 10px con anillo del color de la fila para separarlo
   *  del icono (mismo tratamiento que el punto de la campana). */
  punto: {
    position: 'absolute',
    top: -3,
    right: -3,
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    backgroundColor: colors.accent.urgent,
    borderWidth: 2,
    borderColor: colors.bg.surface,
  },
  puntoSeleccionado: {
    borderColor: colors.brand.surfaceBlue,
  },
  textos: {
    flex: 1,
    gap: 2,
  },
});
