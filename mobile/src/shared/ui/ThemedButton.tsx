import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, elevation, radius, spacing, typography } from './theme';
import { ThemedText } from './ThemedText';

type Variant = 'primary' | 'secondary' | 'ghost' | 'tonal';
type Size = 'sm' | 'md' | 'lg';

export interface ThemedButtonProps {
  title: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  /** Icono decorativo a la izquierda; el llamador controla su color. */
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Etiqueta accesible cuando el texto visible es abreviado. */
  accessibilityLabel?: string;
}

export function ThemedButton({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  loading = false,
  disabled = false,
  style,
  accessibilityLabel,
}: ThemedButtonProps) {
  const sizeStyles = SIZE_STYLES[size];
  const variantStyles = VARIANT_STYLES[variant];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={isDisabled ? undefined : onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        sizeStyles.container,
        variantStyles.container,
        icon ? styles.conIcono : null,
        pressed && !isDisabled && styles.pressed,
        isDisabled && styles.disabled,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={variantStyles.labelColor} />
      ) : (
        <>
          {icon}
          <ThemedText
            variant={size === 'lg' ? 'bodyLg' : 'body'}
            weight="semibold"
            style={{ color: variantStyles.labelColor }}>
            {title}
          </ThemedText>
        </>
      )}
    </Pressable>
  );
}

const SIZE_STYLES: Record<Size, { container: ViewStyle }> = {
  sm: {
    container: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
  },
  md: {
    container: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
    },
  },
  lg: {
    container: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.lg,
    },
  },
};

const VARIANT_STYLES: Record<Variant, { container: ViewStyle; labelColor: string }> = {
  primary: {
    container: {
      backgroundColor: colors.brand.primary,
      ...elevation.sm,
    },
    labelColor: colors.text.onPrimary,
  },
  secondary: {
    container: {
      backgroundColor: colors.brand.surfaceBlue,
      borderWidth: 1,
      borderColor: colors.border.subtle,
    },
    labelColor: colors.text.primary,
  },
  ghost: {
    container: {
      backgroundColor: 'transparent',
    },
    labelColor: colors.brand.primary,
  },
  // Pill tonal (§1.1/§4): acción ACTIVA/retirable sobre superficie blanca —
  // se distingue por tinte (brand/surfaceBlue) sin borde ni elevación, no
  // por trazo. Caso de uso: "Quitar de mi agenda" en la HojaEvento.
  tonal: {
    container: {
      backgroundColor: colors.brand.surfaceBlue,
    },
    labelColor: colors.brand.primary,
  },
};

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conIcono: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
});

export const _internal = { radius, typography };