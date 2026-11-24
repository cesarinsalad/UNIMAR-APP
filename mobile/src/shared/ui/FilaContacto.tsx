import {
  CaretRightIcon,
  EnvelopeSimpleIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from 'phosphor-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from './ThemedText';
import { colors, radius, spacing } from './theme';

export interface ContactoDirecto {
  etiqueta: string;
  tipo: 'email' | 'telefono' | 'whatsapp';
  /** Texto visible (correo o número). */
  valor: string;
  /** URI que abre `Linking.openURL`: mailto:, tel: o https://wa.me/… */
  destino: string;
}

/**
 * Fila de contacto institucional: abre correo, teléfono o WhatsApp con la
 * app del sistema. Se usa en fichas de servicios y decanatos.
 */
export function FilaContacto({
  contacto,
  onPress,
}: {
  contacto: ContactoDirecto;
  onPress: () => void;
}) {
  const icono =
    contacto.tipo === 'email' ? (
      <EnvelopeSimpleIcon size={18} color={colors.brand.primary} weight="duotone" />
    ) : contacto.tipo === 'telefono' ? (
      <PhoneIcon size={18} color={colors.brand.primary} weight="duotone" />
    ) : (
      <WhatsappLogoIcon size={18} color={colors.brand.primary} weight="duotone" />
    );

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${contacto.etiqueta}: ${contacto.valor}`}
      accessibilityHint="Abre tu aplicación de correo o teléfono"
      android_ripple={{ color: colors.brand.surfaceBlue }}
      onPress={onPress}
      style={({ pressed }) => [estilos.fila, pressed && estilos.presionada]}>
      <View style={estilos.tile}>{icono}</View>
      <View style={estilos.texto}>
        <ThemedText variant="caption" tone="secondary" numberOfLines={1}>
          {contacto.etiqueta}
        </ThemedText>
        <ThemedText variant="bodySm" weight="medium" numberOfLines={2}>
          {contacto.valor}
        </ThemedText>
      </View>
      <CaretRightIcon size={16} color={colors.text.secondary} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fila: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  presionada: { backgroundColor: colors.brand.surfaceBlue },
  tile: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { flex: 1, gap: 1 },
});
