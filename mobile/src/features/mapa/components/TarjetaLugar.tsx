import { Pressable, StyleSheet, View } from 'react-native';
import { MapPinIcon, StairsIcon, XIcon } from 'phosphor-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { colors, elevation, radius, spacing } from '@/shared/ui';
import { CURVA_SALIDA, MOVIMIENTO } from '@/shared/ui/movimiento';
import { ThemedText } from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';

import { ETIQUETA_PISO, ETIQUETA_TIPO_SINGULAR, rotuloCodigo } from '../catalogo';
import { PALETA_LUGAR } from '../paleta';
import type { Lugar, UbicacionResuelta } from '../types';

/**
 * Tarjeta flotante del lugar seleccionado. No es una hoja modal a
 * propósito: el plano con el resaltado debe seguir visible y manipulable
 * detrás. Si se llegó por un código de aula (desde una clase), el código
 * encabeza la tarjeta y el bloque físico va de subtítulo.
 */
export function TarjetaLugar({
  lugar,
  ubicacion,
  onCerrar,
}: {
  lugar: Lugar;
  /** Presente si se llegó resolviendo un código de aula. */
  ubicacion?: UbicacionResuelta | null;
  onCerrar: () => void;
}) {
  const reducido = useMovimientoReducido();
  const paleta = PALETA_LUGAR[lugar.tipo];
  const deAula = ubicacion && ubicacion.lugar.id === lugar.id ? ubicacion : null;
  const titulo = deAula ? rotuloCodigo(deAula.codigo) : lugar.nombre;
  const subtitulo =
    deAula && rotuloCodigo(deAula.codigo) !== lugar.nombre ? `Bloque ${lugar.nombre}` : null;
  const piso = deAula ? deAula.piso : lugar.piso;
  const infoPiso =
    piso !== undefined
      ? `${ETIQUETA_PISO[piso]}${lugar.pisos && lugar.pisos > 1 ? ` · Edificio de ${lugar.pisos} pisos` : ''}`
      : (lugar.notaPisos ??
        (lugar.pisos && lugar.pisos > 1 ? `Edificio de ${lugar.pisos} pisos` : null));

  return (
    <Animated.View
      entering={
        reducido
          ? undefined
          : FadeIn.duration(MOVIMIENTO.flotante).easing(CURVA_SALIDA)
      }
      style={estilos.tarjeta}
      accessibilityLiveRegion="polite">
      <View style={[estilos.icono, { backgroundColor: paleta.relleno }]}>
        <MapPinIcon size={20} color={paleta.tinta} weight="fill" />
      </View>
      <View style={estilos.cuerpo}>
        <ThemedText variant="caption" weight="semibold" style={{ color: paleta.tinta }}>
          {ETIQUETA_TIPO_SINGULAR[lugar.tipo]}
        </ThemedText>
        <ThemedText variant="subtitle" weight="semibold" numberOfLines={2}>
          {titulo}
        </ThemedText>
        {subtitulo ? (
          <ThemedText variant="bodySm" tone="secondary" numberOfLines={1}>
            {subtitulo}
          </ThemedText>
        ) : null}
        {infoPiso ? (
          <View style={estilos.filaPiso}>
            <StairsIcon size={14} color={colors.text.secondary} />
            <ThemedText variant="caption" tone="secondary">
              {infoPiso}
            </ThemedText>
          </View>
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        onPress={onCerrar}
        hitSlop={8}
        style={estilos.cerrar}>
        <XIcon size={18} color={colors.text.secondary} weight="bold" />
      </Pressable>
    </Animated.View>
  );
}

/** Aviso cuando el código de aula no está en el catálogo del mapa. */
export function TarjetaSinUbicar({ aula, onCerrar }: { aula: string; onCerrar: () => void }) {
  const reducido = useMovimientoReducido();

  return (
    <Animated.View
      entering={
        reducido
          ? undefined
          : FadeIn.duration(MOVIMIENTO.flotante).easing(CURVA_SALIDA)
      }
      style={estilos.tarjeta}
      accessibilityLiveRegion="polite">
      <View style={[estilos.icono, { backgroundColor: colors.bg.sunken }]}>
        <MapPinIcon size={20} color={colors.text.secondary} />
      </View>
      <View style={estilos.cuerpo}>
        <ThemedText variant="subtitle" weight="semibold">
          No ubicamos el aula {aula}
        </ThemedText>
        <ThemedText variant="bodySm" tone="secondary">
          Aún no está registrada en el mapa. Puedes buscarla por nombre arriba.
        </ThemedText>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Cerrar"
        onPress={onCerrar}
        hitSlop={8}
        style={estilos.cerrar}>
        <XIcon size={18} color={colors.text.secondary} weight="bold" />
      </Pressable>
    </Animated.View>
  );
}

const estilos = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    ...elevation.md,
  },
  icono: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuerpo: { flex: 1, gap: 2 },
  filaPiso: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.xs },
  cerrar: { padding: spacing.xs },
});
