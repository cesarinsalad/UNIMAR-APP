import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Switch, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AddressBookIcon,
  ArrowsLeftRightIcon,
  BellIcon,
  BookBookmarkIcon,
  BuildingsIcon,
  CaretRightIcon,
  ClipboardTextIcon,
  FingerprintIcon,
  QuestionIcon,
  ReceiptIcon,
  SignOutIcon,
  SquaresFourIcon,
} from 'phosphor-react-native';

import { api } from '@/shared/api/axios';
import { SelectorPerfilSheet } from '@/features/identidad/components/SelectorPerfilSheet';
import { TarjetaIdentidad } from '@/features/identidad/components/TarjetaIdentidad';
import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { usePreferencias } from '@/features/identidad/hooks/usePreferencias';
import { descripcionRecordatorioCuotas } from '@/features/identidad/recordatorio-cuotas';
import { useRegistrarDispositivo } from '@/features/notificaciones/hooks/useRegistrarDispositivo';
import {
  useSesionStore,
  type MotivoErrorBiometria,
} from '@/features/identidad/store/sesion.store';
import { usePerfil } from '@/features/academico/hooks/usePerfil';
import { colors, layout, radius, spacing } from '@/shared/ui';
import {
  Card,
  HeaderTab,
  ModalConfirmacion,
  PressableScale,
  SectionHeader,
  SeparadorFino,
  ThemedText,
  ThemedView,
} from '@/shared/ui';

/** Tab Perfil: portada de identidad + accesos + preferencias + cierre de sesión. */
export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const emailSesion = useSesionStore((s) => s.emailSesion);
  const perfil = usePerfil();

  // Adscripción del perfil activo: el decanato del comunicador o la unidad
  // de la Dirección. Sale de los perfiles ya cargados por el layout (sin
  // llamada extra); el ADMIN no tiene decanato porque su alcance es global.
  const perfilActivo = perfiles.find((p) =>
    usuario?.perfil_id ? p.id === usuario.perfil_id : p.rol === usuario?.rol,
  );
  const dependencia =
    usuario?.rol === 'ADMIN'
      ? 'Dirección de Comunicación'
      : usuario?.rol === 'ADMIN_SISTEMA'
        ? 'Administración del sistema'
        : (perfilActivo?.decanatoNombre ?? null);

  return (
    <ThemedView variant="base" style={estilos.pantalla}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.lg,
            paddingBottom: insets.bottom + layout.bottomTabInset,
          },
        ]}
        showsVerticalScrollIndicator={false}>
        <HeaderTab titulo="Perfil" />

        <TarjetaIdentidad
          nombre={usuario?.nombre ?? perfil.data?.nombre ?? 'Sin sesión'}
          rol={usuario?.rol}
          carrera={perfil.data?.carrera}
          pensumCodigo={perfilActivo?.pensumCodigo}
          dependencia={dependencia}
          cedula={perfil.data?.cedula}
          semestre={perfil.data?.semestre}
          correo={emailSesion}
          cargando={perfil.isPending}
          error={perfil.isError && !perfil.data}
        />
        <TarjetaAccesos />
        <TarjetaAjustes />
        <TarjetaAyuda />
        <TarjetaCerrarSesion />
      </ScrollView>
    </ThemedView>
  );
}

/** Accesos según rol: pénsum, recordatorios, consola para staff y cambio de perfil. */
function TarjetaAccesos() {
  const usuario = useSesionStore((s) => s.usuario);
  const perfiles = useSesionStore((s) => s.perfiles);
  const permisos = usePermisos();
  const esEstudiante = usuario?.rol === 'ESTUDIANTE';
  const tieneVariosPerfiles = perfiles.length > 1;
  const preferencias = usePreferencias(esEstudiante);
  const [selectorAbierto, setSelectorAbierto] = useState(false);

  const perfilActivo = perfiles.find((p) =>
    usuario?.perfil_id ? p.id === usuario.perfil_id : p.rol === usuario?.rol,
  );
  const descripcionPerfil = etiquetaRol(perfilActivo?.rol ?? usuario?.rol);

  return (
    <View style={estilos.seccion}>
      <SectionHeader title="Accesos" />
      <Card padding="zero" paddingV="xs">
        {esEstudiante ? (
          <>
            <FilaIcono
              titulo="Pensum académico"
              descripcion="Trimestres, UC y prelaciones de tu carrera"
              icono={<BookBookmarkIcon size={20} color={colors.brand.primary} weight="duotone" />}
              onPress={() => router.push('/academico/pensum')}
            />
            <SeparadorFino />
            <FilaIcono
              titulo="Servicios académicos"
              descripcion="Trámites, pagos, becas y contactos"
              icono={<ClipboardTextIcon size={20} color={colors.brand.primary} weight="duotone" />}
              onPress={() => router.push('/servicios' as never)}
            />
            <SeparadorFino />
            <FilaIcono
              titulo="Recordatorios de Cuotas"
              descripcion={descripcionRecordatorioCuotas(preferencias.data?.recordatorioCuotas)}
              icono={<ReceiptIcon size={20} color={colors.brand.primary} weight="duotone" />}
              onPress={() => router.push('/perfil/recordatorio-cuotas' as never)}
            />
            <SeparadorFino />
          </>
        ) : null}
        {permisos.puedeCrearComunicado ? (
          <>
            <FilaIcono
              titulo="Panel de gestión"
              descripcion="Comunicados y eventos institucionales"
              icono={<SquaresFourIcon size={20} color={colors.brand.primary} weight="duotone" />}
              onPress={() => router.push('/gestion' as never)}
            />
            <SeparadorFino />
          </>
        ) : null}
        <FilaIcono
          titulo="Decanatos"
          descripcion="Autoridades y contactos"
          icono={<BuildingsIcon size={20} color={colors.brand.primary} weight="duotone" />}
          onPress={() => router.push('/decanatos' as never)}
        />
        <SeparadorFino />
        <FilaIcono
          titulo="Directorio académico"
          descripcion="Correos y teléfonos de las dependencias"
          icono={<AddressBookIcon size={20} color={colors.brand.primary} weight="duotone" />}
          onPress={() => router.push('/directorio' as never)}
        />
        {tieneVariosPerfiles ? <SeparadorFino /> : null}
        {tieneVariosPerfiles ? (
          <FilaIcono
            titulo="Cambiar perfil"
            descripcion={descripcionPerfil}
            icono={<ArrowsLeftRightIcon size={20} color={colors.brand.primary} weight="duotone" />}
            onPress={() => setSelectorAbierto(true)}
          />
        ) : null}
      </Card>
      {tieneVariosPerfiles ? (
        <SelectorPerfilSheet
          abierto={selectorAbierto}
          onCerrar={() => setSelectorAbierto(false)}
        />
      ) : null}
    </View>
  );
}

function subtituloBiometria(motivo: MotivoErrorBiometria | null): string {
  switch (motivo) {
    case 'no_disponible':
      return 'Configura huella o rostro en los ajustes de tu dispositivo';
    case 'cancelado':
      return 'Verificación cancelada. No se activó el bloqueo';
    case 'error':
      return 'No se pudo guardar la configuración biométrica';
    default:
      return 'Solicitar huella o rostro al abrir la app';
  }
}

/** Ajustes nativos: notificaciones push e ingreso biométrico al abrir la app. */
function TarjetaAjustes() {
  const usuario = useSesionStore((s) => s.usuario);
  const dispositivoId = useSesionStore((s) => s.dispositivoId);
  const pushDeshabilitado = useSesionStore((s) => s.pushDeshabilitado);
  const biometriaActiva = useSesionStore((s) => s.biometriaActiva);
  const { registrar } = useRegistrarDispositivo();

  const [huboError, setHuboError] = useState(false);
  const [cambiandoBiometria, setCambiandoBiometria] = useState(false);
  const [errorBiometria, setErrorBiometria] = useState<MotivoErrorBiometria | null>(null);

  const activado = !pushDeshabilitado;

  async function cambiarPush(nuevoValor: boolean) {
    setHuboError(false);
    if (!nuevoValor) {
      if (dispositivoId) {
        try {
          await api.delete(`/dispositivos/${dispositivoId}`);
        } catch {
          // best-effort: el flag local evita que se vuelva a registrar
        }
      }
      useSesionStore.getState().setDispositivo(null);
      useSesionStore.getState().setPushDeshabilitado(true);
    } else {
      const estado = await registrar();
      if (estado !== 'ok') setHuboError(true);
    }
  }

  async function cambiarBiometria(nuevoValor: boolean) {
    setErrorBiometria(null);
    setCambiandoBiometria(true);
    try {
      if (nuevoValor) {
        const res = await useSesionStore.getState().activarBiometria();
        if (!res.ok) setErrorBiometria(res.motivo);
      } else {
        await useSesionStore.getState().desactivarBiometria();
      }
    } finally {
      setCambiandoBiometria(false);
    }
  }

  if (Platform.OS === 'web') return null;

  return (
    <View style={estilos.seccion}>
      <SectionHeader title="Preferencias" />
      <Card padding="zero" paddingV="xs">
        <View style={estilos.fila}>
          <View style={estilos.leading}>
            <BellIcon size={20} color={colors.brand.primary} weight="duotone" />
          </View>
          <View style={estilos.textoFila}>
            <ThemedText variant="body" weight="medium">
              Notificaciones push
            </ThemedText>
            <ThemedText
              variant="caption"
              tone="tertiary"
              style={huboError ? estilos.errorFila : undefined}>
              {huboError
                ? 'No se pudo activar (revisa permisos e Internet)'
                : 'Recibe avisos en este dispositivo'}
            </ThemedText>
          </View>
          <Switch
            accessibilityLabel="Notificaciones push"
            value={activado}
            onValueChange={(v) => {
              void cambiarPush(v);
            }}
            trackColor={{
              true: colors.brand.primary as string,
              false: colors.border.subtle,
            }}
            disabled={usuario === null}
          />
        </View>

        <SeparadorFino />

        <View style={estilos.fila}>
          <View style={estilos.leading}>
            <FingerprintIcon size={20} color={colors.brand.primary} weight="duotone" />
          </View>
          <View style={estilos.textoFila}>
            <ThemedText variant="body" weight="medium">
              Ingreso biométrico
            </ThemedText>
            <ThemedText
              variant="caption"
              tone="tertiary"
              style={errorBiometria ? estilos.errorFila : undefined}>
              {subtituloBiometria(errorBiometria)}
            </ThemedText>
          </View>
          <Switch
            accessibilityLabel="Ingreso biométrico"
            value={biometriaActiva}
            onValueChange={(v) => {
              void cambiarBiometria(v);
            }}
            trackColor={{
              true: colors.brand.primary as string,
              false: colors.border.subtle,
            }}
            disabled={usuario === null || cambiandoBiometria}
          />
        </View>
      </Card>
    </View>
  );
}

/** Sección de ayuda: manual de usuario y preguntas frecuentes según el perfil. */
function TarjetaAyuda() {
  return (
    <View style={estilos.seccion}>
      <SectionHeader title="Ayuda" />
      <Card padding="zero" paddingV="xs">
        <FilaIcono
          titulo="Preguntas frecuentes"
          descripcion="Manual de uso de la aplicación"
          icono={<QuestionIcon size={20} color={colors.brand.primary} weight="duotone" />}
          onPress={() => router.push('/ayuda' as never)}
        />
      </Card>
    </View>
  );
}

/** Cerrar sesión con confirmación. */
function TarjetaCerrarSesion() {
  const logout = useSesionStore((s) => s.logout);
  const [confirmar, setConfirmar] = useState(false);

  return (
    <>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Cerrar sesión"
        style={estilos.filaSalir}
        onPress={() => setConfirmar(true)}>
        <SignOutIcon size={20} color={colors.status.danger} weight="bold" />
        <ThemedText variant="bodySm" weight="semibold" style={estilos.salirTexto}>
          Cerrar sesión
        </ThemedText>
      </PressableScale>
      <ModalConfirmacion
        visible={confirmar}
        titulo="Cerrar sesión"
        mensaje="¿Seguro que quieres salir de UNIMAR Campus?"
        textoConfirmar="Cerrar sesión"
        destructive
        onConfirmar={() => {
          setConfirmar(false);
          void logout();
        }}
        onCancelar={() => setConfirmar(false)}
      />
    </>
  );
}

/** Fila de configuración reutilizable con icono tintado + chevron. */
function FilaIcono({
  titulo,
  descripcion,
  icono,
  onPress,
}: {
  titulo: string;
  descripcion: string;
  icono: React.ReactNode;
  onPress: () => void;
}) {
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={titulo}
      style={estilos.fila}
      onPress={onPress}>
      <View style={estilos.leading}>{icono}</View>
      <View style={estilos.textoFila}>
        <ThemedText variant="body" weight="medium">
          {titulo}
        </ThemedText>
        <ThemedText variant="caption" tone="tertiary">
          {descripcion}
        </ThemedText>
      </View>
      <CaretRightIcon size={18} color={colors.text.secondary} />
    </PressableScale>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    paddingVertical: spacing.md,
    paddingHorizontal: layout.screenPadding,
    gap: spacing.xl,
  },
  seccion: { gap: spacing.md },
  fila: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  leading: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoFila: { flex: 1 },
  errorFila: { color: colors.status.danger },
  filaSalir: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  salirTexto: { color: colors.status.danger },
});
