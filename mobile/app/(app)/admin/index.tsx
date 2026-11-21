import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import {
  ShieldCheckIcon,
  SignOutIcon,
  UsersThreeIcon,
} from 'phosphor-react-native';

import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import type { Rol } from '@/features/identidad/types';
import { RolesSeccion } from '@/pantallas/admin/RolesSeccion';
import {
  UsuariosSeccion,
  type ModoUsuarios,
} from '@/pantallas/admin/UsuariosSeccion';
import {
  ThemedText,
  ThemedView,
  colors,
  radius,
  spacing,
  touchTarget,
  useBreakpoint,
} from '@/shared/ui';

type Seccion = 'usuarios' | 'roles';

const NAV: { clave: Seccion; etiqueta: string; icono: typeof UsersThreeIcon }[] = [
  { clave: 'usuarios', etiqueta: 'Usuarios', icono: UsersThreeIcon },
  { clave: 'roles', etiqueta: 'Roles', icono: ShieldCheckIcon },
];

export default function ConsolaAdminSistemaScreen() {
  const permisos = usePermisos();
  const usuario = useSesionStore((s) => s.usuario);
  const logout = useSesionStore((s) => s.logout);
  const breakpoint = useBreakpoint();
  const esEscritorio = breakpoint === 'escritorio';

  const [seccion, setSeccion] = useState<Seccion>('usuarios');
  const [rolFiltro, setRolFiltro] = useState<Rol | ''>('');
  const [modo, setModo] = useState<ModoUsuarios>({ vista: 'lista' });

  if (!permisos.esAdminSistema) {
    return <Redirect href="/" />;
  }

  function verUsuariosPorRol(rol: Rol) {
    setRolFiltro(rol);
    setModo({ vista: 'lista' });
    setSeccion('usuarios');
  }

  const seccionActiva =
    seccion === 'usuarios' ? (
      <UsuariosSeccion
        rolFiltro={rolFiltro}
        onRolFiltro={setRolFiltro}
        modo={modo}
        onModo={setModo}
      />
    ) : (
      <RolesSeccion onVerUsuarios={verUsuariosPorRol} />
    );

  if (esEscritorio) {
    return (
      <View style={estilos.fila}>
        <ThemedView variant="base" style={estilos.sidebar}>
          <View style={estilos.sidebarCabecera}>
            <ThemedText variant="title" weight="semibold">
              Administración
            </ThemedText>
            <ThemedView variant="elevated" style={estilos.pillRol}>
              <ThemedText variant="caption" weight="semibold" style={estilos.pillRolTexto}>
                {etiquetaRol(usuario?.rol)}
              </ThemedText>
            </ThemedView>
          </View>
          <ThemedText variant="caption" tone="secondary" style={estilos.subtituloSidebar}>
            Usuarios y roles
          </ThemedText>

          <View style={estilos.nav}>
            {NAV.map(({ clave, etiqueta, icono: Icono }) => {
              const activo = seccion === clave;
              return (
                <Pressable
                  key={clave}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activo }}
                  onPress={() => setSeccion(clave)}>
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

          <View style={estilos.accionesSidebar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar sesión"
              onPress={() => {
                void logout();
              }}>
              <View style={estilos.salirFila}>
                <SignOutIcon size={16} color={colors.status.danger} />
                <ThemedText variant="bodySm" weight="medium" style={estilos.salirTexto}>
                  Cerrar sesión
                </ThemedText>
              </View>
            </Pressable>
          </View>
        </ThemedView>

        <View style={estilos.contenido}>{seccionActiva}</View>
      </View>
    );
  }

  return (
    <View style={estilos.col}>
      <View style={estilos.cabeceraCap}>
        <View style={estilos.cabeceraMovil}>
          <View style={estilos.cabeceraTexto}>
            <ThemedText variant="title" weight="semibold" numberOfLines={1}>
              Administración
            </ThemedText>
            <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
              {etiquetaRol(usuario?.rol)}
            </ThemedText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar sesión"
            onPress={() => {
              void logout();
            }}
            style={estilos.botonSalirMovil}>
            <SignOutIcon size={16} color={colors.status.danger} />
            <ThemedText variant="caption" weight="semibold" style={estilos.salirTexto}>
              Cerrar sesión
            </ThemedText>
          </Pressable>
        </View>

        <SegmentoNavegacion seccion={seccion} onSelect={setSeccion} />
      </View>
      <View style={estilos.contenido}>{seccionActiva}</View>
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
    gap: spacing.sm,
  },
  subtituloSidebar: {
    marginTop: spacing.xs,
  },
  pillRol: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  pillRolTexto: { color: colors.brand.primary },
  nav: { gap: spacing.xs, marginTop: spacing.xl },
  itemNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  accionesSidebar: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  salirFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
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
  cabeceraTexto: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  botonSalirMovil: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border.subtle,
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
});
