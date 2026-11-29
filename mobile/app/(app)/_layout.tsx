import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Redirect, Stack, router, usePathname } from 'expo-router';

import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import { esRolWeb, type PerfilUsuario } from '@/features/identidad/types';
import { RegistrarDispositivoBoot } from '@/features/notificaciones/components/RegistrarDispositivoBoot';
import { CampanaConBadge } from '@/features/notificaciones/components/CampanaConBadge';
import { useNoLeidas } from '@/features/notificaciones/hooks/useNoLeidas';
import { ModalAlertaUrgente } from '@/features/comunicaciones/components/ModalAlertaUrgente';
import {
  useAlertasActivas,
  useRevalidarAlertasEnAppState,
} from '@/features/comunicaciones/hooks/useAlertasActivas';
import { useConfirmarAlerta } from '@/features/comunicaciones/hooks/useConfirmarAlerta';
import { BotonMapa } from '@/features/mapa/components/BotonMapa';
import { EnDesarrollo } from '@/pantallas/EnDesarrollo';
import { debeRedirigirAcademicoAInicio } from '@/shared/lib/accesoAcademico';
import { rutaInicioAutenticado } from '@/shared/lib/accesoWeb';
import {
  suscribirTapNotificacion,
  tomarDestinoPendiente,
  type DestinoPendiente,
} from '@/shared/notifications/pendingLink';
import { BarraInstitucional } from '@/shared/ui/BarraInstitucional';
import { ModalConfirmacion, spacing } from '@/shared/ui';

export default function AppLayout() {
  const token = useSesionStore((s) => s.token);
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const cargarPerfiles = useSesionStore((s) => s.cargarPerfiles);
  const cambiarPerfil = useSesionStore((s) => s.cambiarPerfil);
  const cambiandoPerfil = useSesionStore((s) => s.cambiandoPerfil);
  const permisos = usePermisos();
  const enDesarrollo = permisos.estaEnDesarrollo;
  const esAdminSistema = permisos.esAdminSistema;
  const totalNoLeidas = useNoLeidas(!enDesarrollo && !esAdminSistema);
  const pathname = usePathname();
  const enAdmin = pathname === '/admin' || pathname.startsWith('/admin/');
  // Última barrera nativa: ni deep links, ni URLs externas, ni una selección
  // de tab obsoleta deben montar una pantalla académica para staff editorial.
  // En web esto ya lo decide accesoWeb (y debe rebotar directo a /gestion).
  const redirigirAcademico = debeRedirigirAcademicoAInicio(
    pathname,
    permisos.puedeCrearComunicado,
    Platform.OS === 'web',
  );
  // Dentro de la consola la alerta se gestiona en su propia sección: el
  // modal global no debe superponerse.
  const enGestion = pathname.startsWith('/gestion');
  // El asistente de comunicados es un modo de concentración: su propia
  // cabecera sustituye la chapa institucional y aporta el inset superior.
  const enEditorComunicado =
    Platform.OS !== 'web' && pathname === '/comunicados/nuevo';
  // En la propia bandeja la campana se apuntaría a sí misma: se retira.
  const enNotificaciones = pathname.startsWith('/notificaciones');
  // Igual con el mapa: dentro de él su acceso sobra.
  const enMapa = pathname.startsWith('/mapa');

  const [cambioNotif, setCambioNotif] = useState<{
    ruta: string;
    perfilDestino: PerfilUsuario;
  } | null>(null);
  const [errorConfirmarAlerta, setErrorConfirmarAlerta] = useState<string | null>(null);

  const alertasHabilitadas = Boolean(token) && !esAdminSistema;
  const alertasActivas = useAlertasActivas(alertasHabilitadas);
  useRevalidarAlertasEnAppState(alertasHabilitadas);
  const confirmarAlerta = useConfirmarAlerta();

  const alertasPendientes = (alertasActivas.data ?? []).filter(
    (a) => !a.confirmada && a.autorId !== usuario?.id,
  );
  const mostrarModalAlerta =
    !enGestion &&
    !enAdmin &&
    !enNotificaciones &&
    !esAdminSistema &&
    cambioNotif === null &&
    alertasPendientes.length > 0;
  const alertaActual = mostrarModalAlerta ? (alertasPendientes[0] ?? null) : null;

  useEffect(() => {
    setErrorConfirmarAlerta(null);
  }, [alertaActual?.id]);

  const estadoRef = useRef({
    usuario,
    perfiles,
    enDesarrollo,
    esAdminSistema,
  });
  estadoRef.current = { usuario, perfiles, enDesarrollo, esAdminSistema };

  useEffect(() => {
    if (token && perfiles.length === 0) {
      void cargarPerfiles();
    }
  }, [token, perfiles.length, cargarPerfiles]);

  const procesarDestino = useCallback(
    async (destino: DestinoPendiente) => {
      const actual = estadoRef.current;
      if (destino.rolDestino && destino.rolDestino !== actual.usuario?.rol) {
        if (Platform.OS === 'web' && !esRolWeb(destino.rolDestino)) {
          return;
        }
        const lista =
          actual.perfiles.length > 0 ? actual.perfiles : await cargarPerfiles();
        const perfilDestino = lista.find((p) => p.rol === destino.rolDestino);
        if (
          perfilDestino &&
          (Platform.OS !== 'web' || esRolWeb(perfilDestino.rol))
        ) {
          setCambioNotif({ ruta: destino.ruta, perfilDestino });
          return;
        }
      }
      if (actual.enDesarrollo || actual.esAdminSistema) return;
      setTimeout(() => {
        router.push(destino.ruta as Parameters<typeof router.push>[0]);
      }, 0);
    },
    [cargarPerfiles],
  );

  useEffect(() => {
    const destino = tomarDestinoPendiente();
    if (destino) {
      void procesarDestino(destino);
    }
    return suscribirTapNotificacion((tap) => {
      void procesarDestino(tap);
    });
  }, [procesarDestino]);

  async function confirmarCambioPorNotificacion() {
    if (!cambioNotif || cambiandoPerfil) return;
    const { ruta, perfilDestino } = cambioNotif;
    try {
      await cambiarPerfil(perfilDestino.id);
      setCambioNotif(null);
      router.replace(
        rutaInicioAutenticado(perfilDestino.rol, Platform.OS === 'web') as never,
      );
      setTimeout(() => {
        router.push(ruta as Parameters<typeof router.push>[0]);
      }, 0);
    } catch {
      setCambioNotif(null);
    }
  }

  async function manejarConfirmarAlerta() {
    if (!alertaActual || confirmarAlerta.isPending) return;
    setErrorConfirmarAlerta(null);
    try {
      await confirmarAlerta.mutateAsync(alertaActual.id);
    } catch {
      setErrorConfirmarAlerta(
        'No se pudo confirmar la alerta. Verifica tu conexión e intenta de nuevo.',
      );
    }
  }

  const modalAlertaUrgente = (
    <ModalAlertaUrgente
      alerta={alertaActual}
      totalPendientes={alertasPendientes.length}
      cargando={confirmarAlerta.isPending}
      error={errorConfirmarAlerta}
      onConfirmar={() => {
        void manejarConfirmarAlerta();
      }}
    />
  );

  const modalCambioPerfil = (
    <ModalConfirmacion
      visible={cambioNotif !== null}
      titulo={`Cambiar a perfil ${etiquetaRol(cambioNotif?.perfilDestino.rol)}`}
      mensaje={`Esta notificación es para tu perfil de ${etiquetaRol(cambioNotif?.perfilDestino.rol)}. ¿Quieres cambiar a ese perfil para verla?`}
      textoConfirmar="Cambiar"
      cargando={cambiandoPerfil}
      onConfirmar={() => {
        void confirmarCambioPorNotificacion();
      }}
      onCancelar={() => {
        if (!cambiandoPerfil) setCambioNotif(null);
      }}
    />
  );

  if (!token) {
    return <Redirect href="/login" />;
  }

  if (enDesarrollo) {
    return usuario ? (
      <>
        <EnDesarrollo rol={usuario.rol} nombre={usuario.nombre} />
        {modalCambioPerfil}
        {modalAlertaUrgente}
      </>
    ) : (
      <Redirect href="/login" />
    );
  }

  if (esAdminSistema && !enAdmin) {
    return <Redirect href={'/admin' as never} />;
  }

  if (redirigirAcademico) {
    return <Redirect href="/" />;
  }

  return (
    <>
      {esAdminSistema ? null : <RegistrarDispositivoBoot />}
      <View style={estilos.col}>
        {enEditorComunicado || enAdmin ? null : (
          <BarraInstitucional
            action={
              esAdminSistema ? undefined : (
                <View style={estilos.accionesBarra}>
                  {enMapa ? null : <BotonMapa />}
                  {enNotificaciones ? null : (
                    <CampanaConBadge
                      total={totalNoLeidas.data?.total ?? 0}
                      tono="azul"
                      compacto
                      tamano={22}
                      peso="fill"
                    />
                  )}
                </View>
              )
            }
          />
        )}
        <Stack
          screenOptions={{ headerShown: false }}
          screenLayout={({ children }) => (
            <View style={estilos.stack}>{children}</View>
          )}>
          {/*Detalle de evento = anfitrión de la HojaEvento: transparente
             para que la pantalla previa quede visible tras el dim.*/}
          <Stack.Screen
            name="eventos/[id]"
            options={{
              presentation: 'transparentModal',
              contentStyle: { backgroundColor: 'transparent' },
            }}
          />
        </Stack>
      </View>
      {modalCambioPerfil}
      {modalAlertaUrgente}
    </>
  );
}

const estilos = StyleSheet.create({
  col: { flex: 1 },
  stack: { flex: 1 },
  accionesBarra: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
