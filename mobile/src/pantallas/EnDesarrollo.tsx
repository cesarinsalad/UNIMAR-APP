import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  ArrowsLeftRightIcon,
  HourglassMediumIcon,
  SignOutIcon,
} from 'phosphor-react-native';

import { SelectorPerfilSheet } from '@/features/identidad/components/SelectorPerfilSheet';
import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import { useSesionStore } from '@/features/identidad/store/sesion.store';
import type { Rol } from '@/features/identidad/types';
import { colors, radius, spacing } from '@/shared/ui';
import { ThemedButton, ThemedText, ThemedView } from '@/shared/ui';

function copyPorRol(rol: Rol): string {
  switch (rol) {
    case 'PROFESOR':
      return 'Tu espacio docente estará disponible en una próxima versión de UNIMAR Campus.';
    case 'PERSONAL':
      return 'Tu espacio de personal estará disponible en una próxima versión de UNIMAR Campus.';
    default:
      return 'Esta sección estará disponible en una próxima versión de UNIMAR Campus.';
  }
}

/**
 * Pantalla única para roles cuyas funciones todavía no existen (PROFESOR y
 * PERSONAL). Reemplaza por completo a las tabs para no montar pantallas ni
 * disparar consultas académicas que no aplican, conservando el selector de
 * perfil cuando la persona tiene otros roles asignados.
 */
export function EnDesarrollo({ rol, nombre }: { rol: Rol; nombre: string }) {
  const insets = useSafeAreaInsets();
  const logout = useSesionStore((s) => s.logout);
  const perfiles = useSesionStore((s) => s.perfiles);
  const [selectorAbierto, setSelectorAbierto] = useState(false);

  const tieneVariosPerfiles = perfiles.length > 1;

  return (
    <ThemedView
      variant="base"
      style={[
        estilos.pantalla,
        {
          paddingTop: insets.top + spacing.xxl,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}>
      <View style={estilos.contenido}>
        <View style={estilos.icono}>
          <HourglassMediumIcon size={32} color={colors.brand.primary} weight="duotone" />
        </View>

        <ThemedText variant="headline" weight="bold" style={estilos.centrado}>
          En desarrollo
        </ThemedText>
        <ThemedText variant="body" tone="secondary" style={estilos.centrado}>
          {copyPorRol(rol)}
        </ThemedText>

        <View style={estilos.tarjeta}>
          <ThemedText variant="body" weight="semibold" style={estilos.centrado}>
            {nombre}
          </ThemedText>
          <ThemedText variant="caption" tone="tertiary" style={estilos.centrado}>
            {etiquetaRol(rol)}
          </ThemedText>
        </View>

        {tieneVariosPerfiles ? (
          <ThemedButton
            title="Cambiar perfil"
            variant="primary"
            icon={<ArrowsLeftRightIcon size={18} color={colors.text.onPrimary} weight="bold" />}
            onPress={() => setSelectorAbierto(true)}
            style={estilos.botonPrincipal}
          />
        ) : null}

        <ThemedButton
          title="Cerrar sesión"
          variant="secondary"
          icon={<SignOutIcon size={18} color={colors.brand.primary} weight="bold" />}
          onPress={() => void logout()}
          style={tieneVariosPerfiles ? estilos.botonSecundario : estilos.botonPrincipal}
        />
      </View>

      {tieneVariosPerfiles ? (
        <SelectorPerfilSheet
          abierto={selectorAbierto}
          onCerrar={() => setSelectorAbierto(false)}
        />
      ) : null}
    </ThemedView>
  );
}

const estilos = StyleSheet.create({
  pantalla: {
    flex: 1,
    paddingHorizontal: spacing.xl,
  },
  contenido: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  icono: {
    width: 64,
    height: 64,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  centrado: { textAlign: 'center' },
  tarjeta: {
    alignSelf: 'stretch',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    gap: spacing.xs,
  },
  botonPrincipal: { marginTop: spacing.xl, alignSelf: 'stretch' },
  botonSecundario: { alignSelf: 'stretch' },
});
