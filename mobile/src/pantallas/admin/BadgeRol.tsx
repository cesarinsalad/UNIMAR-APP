import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { etiquetaRol } from '@/features/identidad/etiquetas-rol';
import type { Rol } from '@/features/identidad/types';
import {
  PALETA_CALENDARIO_UNIMAR,
  PALETA_ESTADO_PUBLICACION,
  ThemedText,
  colors,
  radius,
  spacing,
} from '@/shared/ui';

export interface BadgeRolProps {
  rol: Rol;
  /** Sustituye la etiqueta larga (columnas estrechas de la matriz). */
  etiqueta?: string;
  style?: StyleProp<ViewStyle>;
}

const ESTILOS_ROL: Record<Rol, { bg: string; border: string; texto: string }> = {
  ADMIN_SISTEMA: {
    bg: colors.brand.surfaceBlue,
    border: PALETA_ESTADO_PUBLICACION.PENDIENTE.border,
    texto: colors.brand.primary,
  },
  ADMIN: {
    bg: PALETA_ESTADO_PUBLICACION.PUBLICADO.bgLight,
    border: PALETA_ESTADO_PUBLICACION.PUBLICADO.border,
    texto: PALETA_ESTADO_PUBLICACION.PUBLICADO.color,
  },
  COMUNICADOR: {
    bg: PALETA_CALENDARIO_UNIMAR.PERSONAL.bgLight,
    border: PALETA_CALENDARIO_UNIMAR.PERSONAL.border,
    texto: PALETA_CALENDARIO_UNIMAR.PERSONAL.textoResaltado,
  },
  PROFESOR: {
    bg: PALETA_CALENDARIO_UNIMAR.DECANATO.bgLight,
    border: PALETA_CALENDARIO_UNIMAR.DECANATO.border,
    texto: PALETA_CALENDARIO_UNIMAR.DECANATO.textoResaltado,
  },
  PERSONAL: {
    bg: PALETA_ESTADO_PUBLICACION.ARCHIVADO.bgLight,
    border: PALETA_ESTADO_PUBLICACION.ARCHIVADO.border,
    texto: PALETA_ESTADO_PUBLICACION.ARCHIVADO.color,
  },
  ESTUDIANTE: {
    bg: '#FFEDD5',
    border: '#FDBA74',
    texto: '#C2410C',
  },
};

export function BadgeRol({ rol, etiqueta, style }: BadgeRolProps) {
  const paleta = ESTILOS_ROL[rol];
  return (
    <View
      style={[
        styles.base,
        { backgroundColor: paleta.bg, borderColor: paleta.border },
        style,
      ]}>
      <ThemedText
        variant="caption"
        weight="semibold"
        numberOfLines={1}
        style={{ color: paleta.texto }}>
        {etiqueta ?? etiquetaRol(rol)}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    alignSelf: 'flex-start',
  },
});
