import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { WarningCircleIcon } from 'phosphor-react-native';

import { haceRelativo } from '@/shared/lib/tiempo';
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
}

export interface ModalAlertaUrgenteProps {
  alerta: DatosModalAlerta | null;
  totalPendientes?: number;
  cargando?: boolean;
  error?: string | null;
  soloLectura?: boolean;
  onConfirmar?: () => void;
  onCerrar?: () => void;
}

const TINTE_PILL = '#FEE2E2';
const TEXTO_OSCURO = '#991B1B';

/**
 * Modal de Alerta Urgente con dos modos:
 *  - Bloqueante (`soloLectura = false`): no descartable por backdrop ni botón
 *    atrás de Android; obliga a confirmar lectura una vez con "Entendido".
 *  - Solo lectura (`soloLectura = true`): al tocar el banner de Inicio o una
 *    fila de la bandeja de notificaciones; cerrable con "Cerrar" o back.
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
  const emitida = haceRelativo(alerta.createdAt);

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={manejarBack}>
      <View style={estilos.fondo}>
        <View
          accessibilityRole="alert"
          accessibilityLabel={`Alerta urgente: ${alerta.titulo}`}
          style={estilos.tarjeta}>
          <View style={estilos.cabecera}>
            <View style={estilos.cabeceraIzq}>
              <WarningCircleIcon size={20} color={colors.white} weight="fill" />
              <ThemedText variant="bodySm" weight="semibold" style={estilos.cabeceraTexto}>
                Alerta urgente
              </ThemedText>
            </View>
            {!soloLectura && totalPendientes > 1 ? (
              <View style={estilos.pillPendientes}>
                <ThemedText variant="caption" weight="semibold" style={estilos.pillTexto}>
                  {`1 de ${totalPendientes}`}
                </ThemedText>
              </View>
            ) : null}
          </View>

          <View style={estilos.cuerpoContenedor}>
            <ThemedText variant="title" weight="bold" style={estilos.titulo}>
              {alerta.titulo}
            </ThemedText>

            <ScrollView
              style={estilos.scrollMensaje}
              showsVerticalScrollIndicator={false}>
              <ThemedText variant="body" style={estilos.mensaje}>
                {alerta.mensaje}
              </ThemedText>
            </ScrollView>

            <ThemedText variant="caption" tone="secondary">
              {vigencia
                ? `Dirección de Comunicación · ${emitida} · ${vigencia}`
                : `Dirección de Comunicación · ${emitida}`}
            </ThemedText>

            {error ? (
              <View style={estilos.errorCaja}>
                <ThemedText variant="caption" weight="medium" style={estilos.errorTexto}>
                  {error}
                </ThemedText>
              </View>
            ) : null}

            {soloLectura ? (
              <ThemedButton
                title="Cerrar"
                variant="secondary"
                onPress={onCerrar ?? (() => {})}
                style={estilos.boton}
              />
            ) : (
              <ThemedButton
                title="Entendido"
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
    maxHeight: '85%',
    backgroundColor: colors.bg.surface,
    borderRadius: radius.card,
    overflow: 'hidden',
    ...elevation.lg,
  },
  cabecera: {
    backgroundColor: colors.status.danger,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  cabeceraIzq: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cabeceraTexto: {
    color: colors.white,
  },
  pillPendientes: {
    backgroundColor: TINTE_PILL,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pillTexto: {
    color: TEXTO_OSCURO,
  },
  cuerpoContenedor: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  titulo: {
    color: colors.text.primary,
  },
  scrollMensaje: {
    maxHeight: 240,
  },
  mensaje: {
    color: colors.text.primary,
  },
  errorCaja: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  errorTexto: {
    color: TEXTO_OSCURO,
  },
  boton: {
    minHeight: 48,
    width: '100%',
  },
  botonAlerta: {
    backgroundColor: colors.status.danger,
  },
});
