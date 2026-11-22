import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Redirect, Stack, usePathname, useRouter } from 'expo-router';
import {
  ShieldCheckIcon,
  SignOutIcon,
  UserCircleIcon,
  UserPlusIcon,
  UsersThreeIcon,
} from 'phosphor-react-native';

import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import {
  HojaInferior,
  ThemedButton,
  ThemedText,
  ThemedView,
  colors,
  radius,
  spacing,
  touchTarget,
  useBreakpoint,
} from '@/shared/ui';

type Seccion = 'usuarios' | 'roles';

const NAV: { clave: Seccion; etiqueta: string; icono: typeof UsersThreeIcon; ruta: string }[] = [
  { clave: 'usuarios', etiqueta: 'Usuarios', icono: UsersThreeIcon, ruta: '/admin/usuarios' },
  { clave: 'roles', etiqueta: 'Roles', icono: ShieldCheckIcon, ruta: '/admin/roles' },
];

/**
 * Shell de la consola ADMIN_SISTEMA. Las secciones y el formulario son rutas
 * reales dentro de un Stack anidado: el sidebar/segmento persiste y el
 * historial del navegador (o el back de Android) funciona.
 */
export default function AdminLayout() {
  const permisos = usePermisos();
  const usuario = useSesionStore((s) => s.usuario);
  const logout = useSesionStore((s) => s.logout);
  const breakpoint = useBreakpoint();
  const esEscritorio = breakpoint === 'escritorio';
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();

  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const [confirmandoSalida, setConfirmandoSalida] = useState(false);

  if (!permisos.esAdminSistema) {
    return <Redirect href="/" />;
  }

  const seccionActiva: Seccion = pathname.startsWith('/admin/roles') ? 'roles' : 'usuarios';
  // Crear/editar ocupa la pantalla: el segmento sobra y el formulario ya
  // trae su propio "Volver". La lista (`/admin/usuarios`, con o sin barra
  // final) no cuenta como formulario.
  const enFormulario =
    pathname.startsWith('/admin/usuarios/') &&
    !/^\/admin\/usuarios\/?$/.test(pathname);

  function irASeccion(seccion: Seccion) {
    if (seccion === seccionActiva) return;
    const destino = NAV.find((n) => n.clave === seccion)?.ruta ?? '/admin/usuarios';
    router.replace(destino as never);
  }

  function abrirCuenta() {
    setConfirmandoSalida(false);
    setCuentaAbierta(true);
  }

  function cerrarCuenta() {
    setCuentaAbierta(false);
    setConfirmandoSalida(false);
  }

  const hojaCuenta = (
    <HojaInferior abierto={cuentaAbierta} onCerrar={cerrarCuenta}>
      {({ cerrar }) =>
        confirmandoSalida ? (
          <View style={estilos.hojaCuenta}>
            <ThemedText variant="subtitle" weight="semibold">
              ¿Cerrar sesión?
            </ThemedText>
            <ThemedText variant="bodySm" tone="secondary">
              Volverás a la pantalla de inicio de sesión.
            </ThemedText>
            <View style={estilos.botonesHoja}>
              <ThemedButton
                title="Cancelar"
                variant="ghost"
                size="md"
                onPress={() => setConfirmandoSalida(false)}
              />
              <ThemedButton
                title="Cerrar sesión"
                size="md"
                style={estilos.botonSalirConfirmado}
                onPress={() => {
                  cerrar();
                  void logout();
                }}
              />
            </View>
          </View>
        ) : (
          <View style={estilos.hojaCuenta}>
            <ThemedText variant="subtitle" weight="semibold">
              Tu cuenta
            </ThemedText>
            <View style={estilos.cuentaFila}>
              <ThemedText variant="body" weight="semibold">
                {usuario?.nombre}
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {etiquetaRol(usuario?.rol)}
              </ThemedText>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              onPress={() => setConfirmandoSalida(true)}
              style={estilos.salirHoja}>
              <SignOutIcon size={18} color={colors.status.danger} />
              <ThemedText variant="body" weight="medium" style={estilos.salirTexto}>
                Cerrar sesión
              </ThemedText>
            </Pressable>
          </View>
        )
      }
    </HojaInferior>
  );

  if (esEscritorio) {
    return (
      <View style={estilos.fila}>
        <ThemedView
          variant="base"
          style={[estilos.sidebar, { paddingTop: insets.top + spacing.lg }]}>
          <View style={estilos.sidebarCabecera}>
            <ThemedText variant="title" weight="semibold">
              Administración
            </ThemedText>
            <ThemedText variant="caption" tone="secondary">
              Usuarios y roles
            </ThemedText>
          </View>

          <View style={estilos.nav}>
            {NAV.map(({ clave, etiqueta, icono: Icono }) => {
              const activo = seccionActiva === clave;
              return (
                <Pressable
                  key={clave}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activo }}
                  onPress={() => irASeccion(clave)}>
                  <ThemedView variant={activo ? 'elevated' : 'base'} style={estilos.itemNav}>
                    <Icono
                      size={20}
                      color={activo ? colors.brand.primary : colors.text.secondary}
                      weight={activo ? 'duotone' : 'regular'}
                    />
                    <ThemedText
                      variant="bodySm"
                      weight={activo ? 'semibold' : 'medium'}
                      style={activo ? { color: colors.brand.primary } : undefined}>
                      {etiqueta}
                    </ThemedText>
                  </ThemedView>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir menú de cuenta"
            onPress={abrirCuenta}
            style={estilos.cuentaSidebar}>
            <View style={estilos.cuentaSidebarTexto}>
              <ThemedText variant="bodySm" weight="semibold" numberOfLines={1}>
                {usuario?.nombre}
              </ThemedText>
              <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
                {etiquetaRol(usuario?.rol)}
              </ThemedText>
            </View>
            <UserCircleIcon size={24} color={colors.brand.primary} weight="duotone" />
          </Pressable>
        </ThemedView>

        <View style={[estilos.contenido, { paddingTop: insets.top }]}>
          <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
        </View>
        {hojaCuenta}
      </View>
    );
  }

  return (
    <View style={estilos.col}>
      <View style={[estilos.cabeceraCap, { paddingTop: insets.top }]}>
        <View style={estilos.cabeceraMovil}>
          <ThemedText
            variant="title"
            weight="semibold"
            numberOfLines={1}
            style={estilos.tituloShell}>
            Administración
          </ThemedText>
          <View style={estilos.accionesCabecera}>
            {seccionActiva === 'usuarios' && !enFormulario ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Nuevo usuario"
                hitSlop={spacing.xs}
                onPress={() => router.push('/admin/usuarios/nuevo' as never)}
                style={estilos.botonCuenta}>
                <UserPlusIcon size={24} color={colors.brand.primary} weight="bold" />
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Tu cuenta: ${etiquetaRol(usuario?.rol)}`}
              hitSlop={spacing.xs}
              onPress={abrirCuenta}
              style={estilos.botonCuenta}>
              <UserCircleIcon size={26} color={colors.brand.primary} weight="duotone" />
            </Pressable>
          </View>
        </View>

        {enFormulario ? null : (
          <SegmentoNavegacion seccion={seccionActiva} onSelect={irASeccion} />
        )}
      </View>
      <View style={estilos.contenido}>
        <Stack screenOptions={{ headerShown: false, animation: 'none' }} />
      </View>
      {hojaCuenta}
    </View>
  );
}

function SegmentoNavegacion({
  seccion,
  onSelect,
}: {
  seccion: Seccion;
  onSelect: (seccion: Seccion) => void;
}) {
  return (
    <View style={estilos.segmentoWrap}>
      <View style={estilos.segmento}>
        {NAV.map(({ clave, etiqueta }) => {
          const activo = seccion === clave;
          return (
            <Pressable
              key={clave}
              accessibilityRole="tab"
              accessibilityState={{ selected: activo }}
              onPress={() => onSelect(clave)}
              style={estilos.segmentoOpcion}>
              <ThemedView variant={activo ? 'elevated' : 'base'} style={estilos.segmentoPieza}>
                <ThemedText
                  variant="caption"
                  weight={activo ? 'semibold' : 'medium'}
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.2}
                  style={activo ? { color: colors.brand.primary } : undefined}>
                  {etiqueta}
                </ThemedText>
              </ThemedView>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  col: { flex: 1 },
  sidebar: {
    width: 252,
    borderRightWidth: 1,
    borderRightColor: colors.border.subtle,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  sidebarCabecera: {
    gap: spacing.xs,
  },
  nav: { gap: spacing.xs, marginTop: spacing.xl },
  itemNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  cuentaSidebar: {
    marginTop: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
    minHeight: touchTarget.min,
  },
  cuentaSidebarTexto: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  salirTexto: { color: colors.status.danger },
  contenido: { flex: 1 },

  cabeceraCap: {
    backgroundColor: colors.bg.surface,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  cabeceraMovil: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  tituloShell: { flex: 1 },
  accionesCabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  botonCuenta: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  segmentoWrap: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  segmento: {
    flexDirection: 'row',
    backgroundColor: colors.bg.surface,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radius.pill,
    padding: spacing.xs,
    gap: spacing.xs,
  },
  segmentoOpcion: { flex: 1 },
  segmentoPieza: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
  hojaCuenta: {
    gap: spacing.md,
  },
  cuentaFila: {
    gap: 2,
  },
  salirHoja: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: touchTarget.min,
    borderTopWidth: 1,
    borderTopColor: colors.border.subtle,
    paddingTop: spacing.md,
  },
  botonesHoja: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  botonSalirConfirmado: {
    backgroundColor: colors.status.danger,
  },
});
