import type { ReactNode } from 'react';
import {
  Platform,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  CalendarBlankIcon,
  GraduationCapIcon,
  HouseIcon,
  MegaphoneIcon,
  UserCircleIcon,
} from 'phosphor-react-native';

import { usePermisos } from '@/features/identidad/hooks/usePermisos';
import { esTabVisiblePorRol } from '@/features/identidad/tabs-por-rol';
import { colors, elevation, radius, spacing } from '@/shared/ui/theme';
import { PressableScale } from '@/shared/ui/PressableScale';
import { ThemedText } from '@/shared/ui/ThemedText';

/** Contrato mínimo que consume el bar (evita deep-imports de internals). */
interface TabBarProps {
  state: { index: number; routes: { key: string; name: string }[] };
  descriptors: Record<
    string,
    {
      options: {
        title?: string;
        tabBarIcon?: (props: { focused: boolean; color: string; size: number }) => ReactNode;
        /** `href: null` se traduce aquí en display none (bar propio). */
        tabBarItemStyle?: StyleProp<ViewStyle>;
      };
    }
  >;
  navigation: { dispatch: (action: { type: string; payload?: object }) => void };
}

/** Tab bar flotante estilo Figma, 100% propia:
 *  pill blanca con márgenes e insets controlados, items centrados con
 *  Phosphor icons + label Montserrat. Reemplaza el bar default.
 *  Los iconos viven en el `tabBarIcon` de cada Tabs.Screen; el texto, en su
 *  `title`, de modo que el bar no depende del naming de rutas anidadas. */
function TabBarFlotante({ state, descriptors, navigation }: TabBarProps) {
  const insets = useSafeAreaInsets();
  const permisos = usePermisos();
  // El tab bar es propio: `href: null` termina en tabBarItemStyle display:none.
  // Usamos esa señal y, como segunda barrera, el nombre normalizado de la ruta
  // (Expo Router puede entregar `academico/index` en vez de `academico`).
  const rutasVisibles = state.routes.filter((route) => {
    const opciones = descriptors[route.key]?.options;
    const ocultaPorHref =
      StyleSheet.flatten(opciones?.tabBarItemStyle)?.display === 'none';
    return !ocultaPorHref && esTabVisiblePorRol(route.name, permisos.esEstudiante);
  });
  const rutaActiva = state.routes[state.index]?.key;
  // Posición vertical: iOS conserva su aire aprobado (24px fijos; el
  // home-indicator ya vive con su aire). Android consume el inset REAL:
  // gesture-nav ≈ 24px de aire, 3-button nav ≈ 48px — la pill SIEMPRE
  // flota encima de los botones del sistema, nunca compite por su zona.
  const bottom = Platform.OS === 'ios'
    ? spacing.xl
    : Math.max(insets.bottom, spacing.lg) + spacing.xs;

  return (
    <View style={[styles.tabBar, { bottom }]}>
      {rutasVisibles.map((route) => {
        const { options } = descriptors[route.key] ?? {};
        const activo = route.key === rutaActiva;
        const color = activo ? colors.brand.primary : colors.text.primary;
        const titulo = options?.title ?? route.name;
        return (
          <PressableScale
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: activo }}
            accessibilityLabel={titulo}
            onPress={() => navigation.dispatch({ type: 'JUMP_TO', payload: { name: route.name } })}
            containerStyle={styles.item}
            style={styles.contenidoItem}>
            {options?.tabBarIcon?.({ focused: activo, color, size: 22 })}
            <ThemedText
              variant="caption"
              weight={activo ? 'semibold' : 'medium'}
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={{ color }}>
              {titulo}
            </ThemedText>
          </PressableScale>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  const permisos = usePermisos();
  return (
    <Tabs
      tabBar={(props) => <TabBarFlotante {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: colors.brand.primary },
        headerTintColor: colors.text.onPrimary,
        headerTitleStyle: { fontWeight: '600' },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <HouseIcon
              size={22}
              color={focused ? colors.brand.primary : colors.text.primary}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="comunicados"
        options={{
          title: 'Noticias',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <MegaphoneIcon
              size={22}
              color={focused ? colors.brand.primary : colors.text.primary}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="academico"
        options={{
          title: 'Clases',
          // Lo académico es exclusivo del perfil ESTUDIANTE. `href: null`
          // conserva la ruta file-based pero la retira de la tab bar.
          href: permisos.esEstudiante ? '/academico' : null,
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <GraduationCapIcon
              size={22}
              color={focused ? colors.brand.primary : colors.text.primary}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="calendario"
        options={{
          title: 'Agenda',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <CalendarBlankIcon
              size={22}
              color={focused ? colors.brand.primary : colors.text.primary}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          headerShown: false,
          tabBarIcon: ({ focused }) => (
            <UserCircleIcon
              size={22}
              color={focused ? colors.brand.primary : colors.text.primary}
              weight={focused ? 'fill' : 'regular'}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: spacing.sm,
    right: spacing.sm,
    height: 60,
    paddingHorizontal: spacing.md,
    flexDirection: 'row',
    borderRadius: radius.pill,
    backgroundColor: colors.bg.surface,
    overflow: 'hidden',
    ...elevation.md,
  },
  item: {
    flex: 1,
  },
  contenidoItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
});
