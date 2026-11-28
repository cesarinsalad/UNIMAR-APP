import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { ArrowLeftIcon, CheckIcon, TrashIcon, XIcon } from 'phosphor-react-native';

import {
  BotonCircular,
  ModalConfirmacion,
  ThemedText,
  ThemedView,
  colors,
  radius,
  spacing,
  touchTarget,
  typography,
} from '@/shared/ui';
import { ApiError } from '@/shared/api/axios';
import { rutaInicioAutenticado } from '@/shared/lib/accesoWeb';
import { rutaParaNotificacion } from '@/shared/notifications';
import { volverA } from '@/shared/lib/navegacion';
import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { esRolWeb, type PerfilUsuario } from '@/features/identidad/types';
import { useNoLeidas } from '@/features/notificaciones/hooks/useNoLeidas';
import { useMarcarLeida } from '@/features/notificaciones/hooks/useMarcarLeida';
import { useMarcarTodasLeidas } from '@/features/notificaciones/hooks/useMarcarTodasLeidas';
import { useEliminarNotificaciones } from '@/features/notificaciones/hooks/useEliminarNotificaciones';
import { aplanarPaginas, useNotificaciones } from '@/features/notificaciones/hooks/useNotificaciones';
import { NotificacionesList } from '@/features/notificaciones/components/NotificacionesList';
import { BarraEliminarNotificaciones } from '@/features/notificaciones/components/BarraEliminarNotificaciones';
import type { Notificacion } from '@/features/notificaciones/types';
import { ModalAlertaUrgente } from '@/features/comunicaciones/components/ModalAlertaUrgente';
import { useAlertasActivas } from '@/features/comunicaciones/hooks/useAlertasActivas';

/**
 * Bandeja de notificaciones: convención de detalle de la casa (el título
 * vive EN CONTENIDO, back circular flotante; la campana de la barra ya
 * trae el punto naranja). El resumen bajo el título ("N sin leer") y la
 * acción de lectura masiva forman una sola unidad de control: la acción
 * es texto quieto, no un botón fantasma que compita con el titular.
 */
/**
 * Origen de la bandeja sin historial: la consola en web (la compuerta del
 * staff rebotaría `/`) y el Inicio en nativo.
 */
const ORIGEN_BANDEJA: Parameters<typeof volverA>[0] =
  Platform.OS === 'web' ? '/gestion' : '/';

export default function NotificacionesScreen() {
  const bandeja = useNotificaciones();
  const noLeidas = useNoLeidas();
  const marcarLeida = useMarcarLeida();
  const marcarTodas = useMarcarTodasLeidas();
  const eliminar = useEliminarNotificaciones();
  const total = noLeidas.data?.total ?? 0;

  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const cargarPerfiles = useSesionStore((s) => s.cargarPerfiles);
  const cambiarPerfil = useSesionStore((s) => s.cambiarPerfil);
  const cambiandoPerfil = useSesionStore((s) => s.cambiandoPerfil);

  const [modoSeleccion, setModoSeleccion] = useState(false);
  const [seleccionadas, setSeleccionadas] = useState<Set<string>>(() => new Set());
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [errorEliminacion, setErrorEliminacion] = useState<string | null>(null);
  const [cambioPendiente, setCambioPendiente] = useState<{
    ruta: string;
    perfilDestino: PerfilUsuario;
  } | null>(null);
  const [alertaSeleccionada, setAlertaSeleccionada] = useState<Notificacion | null>(null);
  // La bandeja solo guarda título y cuerpo: la vigencia y el autor viven en
  // la alerta viva. Se consulta la misma query del layout (deduplicada) para
  // que el detalle no pierda datos al abrirse desde una notificación.
  const alertasActivas = useAlertasActivas();
  const alertaViva = useMemo(() => {
    const id = alertaSeleccionada?.referenciaId;
    if (!id) return null;
    return (alertasActivas.data ?? []).find((a) => a.id === id) ?? null;
  }, [alertaSeleccionada, alertasActivas.data]);

  const notificaciones = useMemo(
    () => aplanarPaginas(bandeja.data?.pages),
    [bandeja.data],
  );
  const hayNotificaciones = notificaciones.length > 0;
  const idsSeleccionados = useMemo(
    () => notificaciones.filter((n) => seleccionadas.has(n.id)).map((n) => n.id),
    [notificaciones, seleccionadas],
  );
  const cantidadSeleccionada = idsSeleccionados.length;
  const todasSeleccionadas =
    hayNotificaciones && cantidadSeleccionada === notificaciones.length;

  useEffect(() => {
    if (modoSeleccion && !hayNotificaciones && !bandeja.isPending && !eliminar.isPending) {
      setModoSeleccion(false);
      setConfirmarBorrado(false);
      setErrorEliminacion(null);
      setSeleccionadas(new Set());
    }
  }, [modoSeleccion, hayNotificaciones, bandeja.isPending, eliminar.isPending]);

  useEffect(() => {
    if (!modoSeleccion || Platform.OS === 'web') return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (eliminar.isPending) return true;
      if (confirmarBorrado) {
        setConfirmarBorrado(false);
        return true;
      }
      setModoSeleccion(false);
      setConfirmarBorrado(false);
      setErrorEliminacion(null);
      setSeleccionadas(new Set());
      return true;
    });
    return () => subscription.remove();
  }, [modoSeleccion, confirmarBorrado, eliminar.isPending]);

  function volver() {
    volverA(ORIGEN_BANDEJA);
  }

  async function abrir(notificacion: Notificacion) {
    if (!notificacion.leida) {
      marcarLeida.mutate(notificacion.id);
    }
    if (notificacion.tipo === 'ALERTA_URGENTE') {
      setAlertaSeleccionada(notificacion);
      return;
    }
    const ruta = rutaParaNotificacion(notificacion.tipo, notificacion.referenciaId);
    if (!ruta) return;

    if (notificacion.rolDestino && notificacion.rolDestino !== usuario?.rol) {
      if (Platform.OS === 'web' && !esRolWeb(notificacion.rolDestino)) {
        return;
      }
      const lista = perfiles.length > 0 ? perfiles : await cargarPerfiles();
      const perfilDestino = lista.find((p) => p.rol === notificacion.rolDestino);
      if (
        perfilDestino &&
        (Platform.OS !== 'web' || esRolWeb(perfilDestino.rol))
      ) {
        setCambioPendiente({ ruta, perfilDestino });
        return;
      }
    }

    router.push(ruta as Parameters<typeof router.push>[0]);
  }

  async function confirmarCambioPerfil() {
    if (!cambioPendiente || cambiandoPerfil) return;
    const { ruta, perfilDestino } = cambioPendiente;
    try {
      await cambiarPerfil(perfilDestino.id);
      setCambioPendiente(null);
      router.replace(
        rutaInicioAutenticado(perfilDestino.rol, Platform.OS === 'web') as never,
      );
      setTimeout(() => {
        router.push(ruta as Parameters<typeof router.push>[0]);
      }, 0);
    } catch {
      setCambioPendiente(null);
    }
  }

  function entrarModoSeleccion() {
    setModoSeleccion(true);
    setSeleccionadas(new Set());
    setErrorEliminacion(null);
  }

  function iniciarSeleccionCon(id: string) {
    setModoSeleccion(true);
    setSeleccionadas(new Set([id]));
    setErrorEliminacion(null);
  }

  function salirModoSeleccion() {
    if (eliminar.isPending) return;
    setModoSeleccion(false);
    setConfirmarBorrado(false);
    setErrorEliminacion(null);
    setSeleccionadas(new Set());
  }

  function alternarSeleccion(id: string) {
    if (eliminar.isPending) return;
    setErrorEliminacion(null);
    setSeleccionadas((actual) => {
      const siguiente = new Set(actual);
      if (siguiente.has(id)) {
        siguiente.delete(id);
      } else {
        siguiente.add(id);
      }
      return siguiente;
    });
  }

  function alternarSeleccionarTodas() {
    if (eliminar.isPending) return;
    setErrorEliminacion(null);
    if (todasSeleccionadas) {
      setSeleccionadas(new Set());
      return;
    }
    setSeleccionadas(new Set(notificaciones.map((n) => n.id)));
  }

  function pedirBorrado() {
    if (cantidadSeleccionada === 0 || eliminar.isPending) return;
    setErrorEliminacion(null);
    setConfirmarBorrado(true);
  }

  async function ejecutarEliminacion() {
    if (idsSeleccionados.length === 0 || eliminar.isPending) return;
    setErrorEliminacion(null);
    try {
      await eliminar.mutateAsync(idsSeleccionados);
      setConfirmarBorrado(false);
      setModoSeleccion(false);
      setSeleccionadas(new Set());
    } catch (e) {
      setConfirmarBorrado(false);
      if (e instanceof ApiError) {
        setErrorEliminacion(e.message);
      } else {
        setErrorEliminacion(
          'No pudimos eliminar las notificaciones. Revisa tu conexión e inténtalo de nuevo.',
        );
      }
    }
  }

  return (
    <ThemedView variant="base" style={styles.pantalla}>
      {/* Fila de control bajo la BarraInstitucional (el inset superior la
          administra ella; aquí no se vuelve a sumar). */}
      <View style={styles.filaControl}>
        {modoSeleccion ? (
          <>
            <BotonCircular label="Cancelar selección" onPress={salirModoSeleccion}>
              <XIcon size={20} color={colors.text.primary} weight="bold" />
            </BotonCircular>
            <AccionSeleccionarTodo
              todasSeleccionadas={todasSeleccionadas}
              deshabilitado={eliminar.isPending || !hayNotificaciones}
              onPress={alternarSeleccionarTodas}
            />
          </>
        ) : (
          <>
            <BotonCircular label="Volver" onPress={volver}>
              <ArrowLeftIcon size={20} color={colors.brand.primary} weight="bold" />
            </BotonCircular>
            <View style={styles.accionesDerecha}>
              {total > 0 ? (
                <AccionMarcarTodo
                  pendiente={marcarTodas.isPending}
                  onPress={() => marcarTodas.mutate()}
                />
              ) : null}
              {hayNotificaciones ? (
                <BotonCircular
                  label="Eliminar notificaciones"
                  onPress={entrarModoSeleccion}>
                  <TrashIcon size={20} color={colors.brand.primary} weight="bold" />
                </BotonCircular>
              ) : null}
            </View>
          </>
        )}
      </View>

      <View style={styles.bloqueTitulo}>
        <ThemedText variant="headline" weight="semibold">
          Notificaciones
        </ThemedText>
        <View style={styles.resumen}>
          {modoSeleccion ? (
            <ThemedText
              variant="bodySm"
              weight={cantidadSeleccionada > 0 ? 'medium' : 'regular'}
              tone={cantidadSeleccionada > 0 ? undefined : 'secondary'}
              style={cantidadSeleccionada > 0 ? styles.accionTexto : undefined}>
              {cantidadSeleccionada === 0
                ? 'Selecciona las notificaciones que quieras eliminar'
                : cantidadSeleccionada === 1
                  ? '1 seleccionada'
                  : `${cantidadSeleccionada} seleccionadas`}
            </ThemedText>
          ) : (
            <>
              {!noLeidas.isPending && total > 0 ? (
                <View style={styles.puntoResumen} />
              ) : null}
              {!noLeidas.isPending ? (
                <ThemedText
                  variant="bodySm"
                  weight={total > 0 ? 'medium' : 'regular'}
                  tone="secondary">
                  {total > 0 ? `${total} sin leer` : 'Estás al día'}
                </ThemedText>
              ) : null}
            </>
          )}
        </View>
      </View>

      <NotificacionesList
        onAbrir={(notif) => {
          void abrir(notif);
        }}
        modoSeleccion={modoSeleccion}
        seleccionadas={seleccionadas}
        onAlternarSeleccion={alternarSeleccion}
        onIniciarSeleccion={iniciarSeleccionCon}
      />

      {modoSeleccion && hayNotificaciones ? (
        <BarraEliminarNotificaciones
          cantidad={cantidadSeleccionada}
          pendiente={eliminar.isPending}
          error={errorEliminacion}
          onEliminar={pedirBorrado}
        />
      ) : null}

      <ModalConfirmacion
        visible={confirmarBorrado}
        titulo={
          cantidadSeleccionada === 1
            ? 'Eliminar notificación'
            : `Eliminar ${cantidadSeleccionada} notificaciones`
        }
        mensaje={
          cantidadSeleccionada === 1
            ? 'Esta notificación se eliminará de tu bandeja y no podrás recuperarla.'
            : `Las ${cantidadSeleccionada} notificaciones seleccionadas se eliminarán de tu bandeja y no podrás recuperarlas.`
        }
        textoConfirmar="Eliminar"
        destructive
        cargando={eliminar.isPending}
        onConfirmar={() => void ejecutarEliminacion()}
        onCancelar={() => {
          if (!eliminar.isPending) setConfirmarBorrado(false);
        }}
      />

      <ModalConfirmacion
        visible={cambioPendiente !== null}
        titulo={`Cambiar a perfil ${etiquetaRol(cambioPendiente?.perfilDestino.rol)}`}
        mensaje={`Esta notificación es para tu perfil de ${etiquetaRol(cambioPendiente?.perfilDestino.rol)}. ¿Quieres cambiar a ese perfil para verla?`}
        textoConfirmar="Cambiar"
        cargando={cambiandoPerfil}
        onConfirmar={() => void confirmarCambioPerfil()}
        onCancelar={() => {
          if (!cambiandoPerfil) setCambioPendiente(null);
        }}
      />

      <ModalAlertaUrgente
        alerta={
          alertaSeleccionada
            ? {
                id: alertaSeleccionada.referenciaId ?? alertaSeleccionada.id,
                titulo: alertaSeleccionada.titulo,
                mensaje: alertaSeleccionada.cuerpo,
                createdAt: alertaSeleccionada.createdAt,
                expiraAt: alertaViva?.expiraAt ?? null,
                autorNombre: alertaViva?.autorNombre,
              }
            : null
        }
        soloLectura
        onCerrar={() => setAlertaSeleccionada(null)}
      />
    </ThemedView>
  );
}

function AccionMarcarTodo({
  pendiente,
  onPress,
}: {
  pendiente: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Marcar todas las notificaciones como leídas"
      accessibilityState={{ busy: pendiente, disabled: pendiente }}
      disabled={pendiente}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.accion, pressed && styles.accionPresionada]}>
      {pendiente ? (
        <ActivityIndicator size="small" color={colors.brand.primary} />
      ) : (
        <>
          <CheckIcon size={16} color={colors.brand.primary} weight="bold" />
          <ThemedText
            variant="bodySm"
            weight="semibold"
            style={styles.accionTexto}>
            Marcar todo como leído
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

function AccionSeleccionarTodo({
  todasSeleccionadas,
  deshabilitado,
  onPress,
}: {
  todasSeleccionadas: boolean;
  deshabilitado: boolean;
  onPress: () => void;
}) {
  const etiqueta = todasSeleccionadas ? 'Deseleccionar todo' : 'Seleccionar todo';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      accessibilityState={{ disabled: deshabilitado }}
      disabled={deshabilitado}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [
        styles.accion,
        pressed && styles.accionPresionada,
        deshabilitado && styles.accionDeshabilitada,
      ]}>
      <ThemedText variant="bodySm" weight="semibold" style={styles.accionTexto}>
        {etiqueta}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  filaControl: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  accionesDerecha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  accion: {
    minHeight: touchTarget.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
  },
  accionPresionada: {
    opacity: 0.6,
  },
  accionDeshabilitada: {
    opacity: 0.4,
  },
  accionTexto: {
    color: colors.brand.primary,
  },
  bloqueTitulo: {
    paddingHorizontal: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  resumen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    minHeight: typography.lineHeight.bodySm,
  },
  puntoResumen: {
    width: 6,
    height: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.accent.urgent,
  },
});
