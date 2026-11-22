import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { WarningCircleIcon } from 'phosphor-react-native';

import { haceRelativo } from '@/shared/lib/tiempo';
import { TextoError } from '@/shared/ui/EstadosBasicos';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, elevation, radius, spacing } from '@/shared/ui/theme';
import { formatearVigenciaAlerta } from '../hooks/alertaVigencia';

export interface DatosModalAlerta {
  id: string;
  titulo: string;
  mensaje: string;
  createdAt: string;
  expiraAt?: string | null;
  /** Autor real del wire. Sin él (aviso histórico) no se inventa emisor. */
  autorNombre?: string;
}

export interface ModalAlertaUrgenteProps {
  alerta: DatosModalAlerta | null;
  /** Alertas aún sin confirmar, incluida la visible. */
  totalPendientes?: number;
  cargando?: boolean;
  error?: string | null;
  soloLectura?: boolean;
  onConfirmar?: () => void;
  onCerrar?: () => void;
}

/**
 * Modal de Alerta Urgente con dos modos:
 *  - Bloqueante (`soloLectura = false`): no descartable por backdrop ni botón
 *    atrás de Android; pide confirmar la lectura una vez.
 *  - Solo lectura (`soloLectura = true`): al tocar el banner de Inicio o una
 *    fila de la bandeja de notificaciones; cerrable con "Cerrar" o back.
 *
 * El cuerpo completo vive en un scroll con el botón fijo: un mensaje largo
 * nunca queda escondido detrás de un alto fijo ni debajo de la acción.
 */
export function ModalAlertaUrgente({
  alerta,
  totalPendientes = 1,
  cargando = false,
  error = null,
  soloLectura = false,
  onConfirmar,
  onCerrar,
}: ModalAlertaUrgenteProps) {
  if (!alerta) return null;

  const manejarBack = soloLectura ? (onCerrar ?? (() => {})) : () => {};
  const vigencia = alerta.expiraAt ? formatearVigenciaAlerta(alerta.expiraAt) : null;
  const meta = [alerta.autorNombre, haceRelativo(alerta.createdAt), vigencia]
    .filter(Boolean)
    .join(' · ');

  return (
    <Modal visible transparent animationType="fade" onRequestClose={manejarBack}>
      <View style={estilos.fondo}>
        <View
          accessibilityRole="alert"
          accessibilityViewIsModal
          accessibilityLabel={`Alerta urgente: ${alerta.titulo}`}
          style={estilos.tarjeta}>
          <View style={estilos.cabecera}>
            <View style={estilos.cabeceraIzq}>
              <WarningCircleIcon size={20} color={colors.alerta.onSolid} weight="fill" />
              <View style={estilos.cabeceraTextos}>
                <ThemedText
                  variant="bodySm"
                  weight="semibold"
                  style={estilos.cabeceraTexto}>
                  Alerta urgente
                </ThemedText>
                {!soloLectura ? (
                  <ThemedText variant="caption" style={estilos.cabeceraTexto}>
                    Confirma que la leíste para continuar
                  </ThemedText>
                ) : null}
              </View>
            </View>
            {totalPendientes > 1 ? (
              <View style={estilos.pillPendientes}>
                <ThemedText
                  variant="caption"
                  weight="semibold"
                  style={estilos.pillTexto}>
                  {`${totalPendientes} pendientes`}
                </ThemedText>
              </View>
            ) : null}
          </View>

          <ScrollView
            style={estilos.scroll}
            contentContainerStyle={estilos.cuerpo}
            showsVerticalScrollIndicator>
            <ThemedText variant="title" weight="bold" style={estilos.titulo}>
              {alerta.titulo}
            </ThemedText>

            <ThemedText variant="body" style={estilos.mensaje}>
              {alerta.mensaje}
            </ThemedText>

            <ThemedText variant="caption" tone="secondary">
              {meta}
            </ThemedText>

            {error ? (
              <View style={estilos.errorCaja}>
                <TextoError>{error}</TextoError>
              </View>
            ) : null}
          </ScrollView>

          <View style={estilos.pie}>
            {soloLectura ? (
              <ThemedButton
                title="Cerrar"
                variant="secondary"
                onPress={onCerrar ?? (() => {})}
                style={estilos.boton}
              />
            ) : (
              <ThemedButton
                title="Confirmo que la leí"
                variant="primary"
                loading={cargando}
                disabled={cargando}
                onPress={onConfirmar ?? (() => {})}
                style={[estilos.boton, estilos.botonAlerta]}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fondo: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  tarjeta: {
    width: '100%',
    maxWidth: 480,
    maxHeight: '88%',
    backgroundColor: colors.bg.surface,
    borderRadius: radius.card,
    overflow: 'hidden',
    ...elevation.lg,
  },
  cabecera: {
    backgroundColor: colors.alerta.solid,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cabeceraIzq: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cabeceraTextos: {
    flex: 1,
    gap: 1,
  },
  cabeceraTexto: {
    color: colors.alerta.onSolid,
  },
  pillPendientes: {
    backgroundColor: colors.alerta.pill,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    flexShrink: 0,
  },
  pillTexto: {
    color: colors.alerta.ink,
  },
  scroll: {
    flexShrink: 1,
  },
  cuerpo: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  titulo: {
    color: colors.text.primary,
  },
  mensaje: {
    color: colors.text.primary,
  },
  errorCaja: {
    borderWidth: 1,
    borderColor: colors.status.danger,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pie: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
    padding: spacing.lg,
  },
  boton: {
    minHeight: 48,
    width: '100%',
  },
  botonAlerta: {
    backgroundColor: colors.alerta.solid,
  },
});
