import { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { XIcon } from 'phosphor-react-native';

import { PressableScale } from '@/shared/ui/PressableScale';
import { ThemedText } from '@/shared/ui/ThemedText';
import {
  PALETA_CALENDARIO_UNIMAR,
  colors,
  radius,
  spacing,
  type TipoEventoCalendario,
} from '@/shared/ui/theme';
import { ORDEN_PUNTOS, etiquetaResumenFiltro } from '../colores-evento';

interface Props {
  seleccionado: TipoEventoCalendario | null;
  diasCoincidentes: number;
  onCambiar: (tipo: TipoEventoCalendario | null) => void;
}

/**
 * Leyenda interactiva al pie del calendario: cada píldora permite resaltar
 * en el grid las fechas con eventos de esa naturaleza y filtrar la lista de
 * próximos eventos, con franja de resumen y salida "Ver todos".
 */
export function FiltroTiposCalendario({
  seleccionado,
  diasCoincidentes,
  onCambiar,
}: Props) {
  const [anchoContenedor, setAnchoContenedor] = useState(0);
  const [anchoContenido, setAnchoContenido] = useState(0);
  const [desplazamientoX, setDesplazamientoX] = useState(0);

  const puedeDesplazar = anchoContenido > anchoContenedor + 2;
  const mostrarFadeIzq = puedeDesplazar && desplazamientoX > 2;
  const mostrarFadeDer =
    puedeDesplazar && desplazamientoX + anchoContenedor < anchoContenido - 2;

  function alMedirContenedor(e: LayoutChangeEvent) {
    setAnchoContenedor(e.nativeEvent.layout.width);
  }

  function alDesplazar(e: NativeSyntheticEvent<NativeScrollEvent>) {
    setDesplazamientoX(e.nativeEvent.contentOffset.x);
  }

  return (
    <View>
      <View style={estilos.separador} />
      <View style={estilos.contenedorCarrusel} onLayout={alMedirContenedor}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          onContentSizeChange={(w) => setAnchoContenido(w)}
          onScroll={alDesplazar}
          contentContainerStyle={estilos.filaPildoras}>
          {ORDEN_PUNTOS.map((tipo) => {
            const paleta = PALETA_CALENDARIO_UNIMAR[tipo];
            const esActivo = seleccionado === tipo;
            const otroActivo = seleccionado !== null && !esActivo;

            return (
              <PressableScale
                key={tipo}
                accessibilityRole="button"
                accessibilityState={{ selected: esActivo }}
                accessibilityLabel={
                  esActivo
                    ? `Quitar resaltado de ${paleta.nombre}`
                    : `Resaltar eventos de ${paleta.nombre}`
                }
                hitSlop={{ top: 6, bottom: 6, left: 2, right: 2 }}
                onPress={() => onCambiar(esActivo ? null : tipo)}
                style={[
                  estilos.pildora,
                  esActivo
                    ? { backgroundColor: paleta.bgResaltado, borderColor: paleta.color }
                    : estilos.pildoraInactiva,
                  otroActivo && estilos.pildoraAtenuada,
                ]}>
                <View style={[estilos.punto, { backgroundColor: paleta.color }]} />
                <ThemedText
                  variant="caption"
                  weight={esActivo ? 'semibold' : 'medium'}
                  style={{ color: esActivo ? paleta.textoResaltado : colors.text.primary }}>
                  {paleta.nombre}
                </ThemedText>
                {esActivo ? (
                  <XIcon size={12} color={paleta.textoResaltado} weight="bold" />
                ) : null}
              </PressableScale>
            );
          })}
        </ScrollView>
        {mostrarFadeIzq ? (
          <LinearGradient
            pointerEvents="none"
            colors={[colors.bg.surface, 'rgba(255,255,255,0)']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[estilos.fade, estilos.fadeIzq]}
          />
        ) : null}
        {mostrarFadeDer ? (
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(255,255,255,0)', colors.bg.surface]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[estilos.fade, estilos.fadeDer]}
          />
        ) : null}
      </View>

      {seleccionado !== null ? (
        <View style={estilos.franjaEstado}>
          <ThemedText variant="caption" tone="secondary" style={estilos.textoResumen}>
            {etiquetaResumenFiltro(seleccionado, diasCoincidentes)}
          </ThemedText>
          <PressableScale
            accessibilityRole="button"
            accessibilityLabel="Ver todos los tipos de evento"
            hitSlop={10}
            onPress={() => onCambiar(null)}>
            <ThemedText variant="caption" weight="semibold" style={estilos.enlaceVerTodos}>
              Ver todos
            </ThemedText>
          </PressableScale>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  separador: {
    height: 1,
    backgroundColor: colors.border.subtle,
  },
  contenedorCarrusel: {
    position: 'relative',
    marginTop: spacing.sm,
  },
  filaPildoras: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  fade: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 16,
  },
  fadeIzq: {
    left: 0,
  },
  fadeDer: {
    right: 0,
  },
  pildora: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  pildoraInactiva: {
    backgroundColor: colors.bg.canvas,
    borderColor: colors.border.subtle,
  },
  pildoraAtenuada: {
    opacity: 0.55,
  },
  punto: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  franjaEstado: {
    marginTop: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  textoResumen: {
    flex: 1,
  },
  enlaceVerTodos: {
    color: colors.brand.primary,
  },
});
