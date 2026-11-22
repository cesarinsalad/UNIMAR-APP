import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '../theme';
import { Skeleton } from './Skeleton';
import { SkeletonGroup } from './SkeletonGroup';

/**
 * Silueta de formulario/pantalla de edición: título + tarjetas con campos.
 * La usan los asistentes que esperan el detalle a editar.
 */
export function SkeletonFormulario({
  campos = 3,
  tarjetas = 1,
  label = 'Cargando formulario',
  style,
}: {
  campos?: number;
  tarjetas?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const totalTarjetas = Math.max(1, tarjetas);
  const totalCampos = Math.max(1, campos);
  return (
    <SkeletonGroup label={label} style={[estilos.formulario, style]}>
      <Skeleton style={estilos.titulo} />
      {Array.from({ length: totalTarjetas }, (_, indiceTarjeta) => (
        <View key={indiceTarjeta} style={estilos.tarjeta}>
          <Skeleton style={estilos.etiqueta} />
          {Array.from({ length: totalCampos }, (_, indiceCampo) => (
            <Skeleton key={indiceCampo} style={estilos.campo} />
          ))}
        </View>
      ))}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  formulario: {
    gap: spacing.lg,
  },
  titulo: {
    width: '45%',
    height: 24,
  },
  tarjeta: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border.subtle,
  },
  etiqueta: {
    width: '32%',
    height: 12,
  },
  campo: {
    height: 48,
    borderRadius: radius.input,
  },
});
