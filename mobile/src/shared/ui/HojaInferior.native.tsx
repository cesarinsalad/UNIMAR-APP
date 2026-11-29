import { useCallback, useEffect, useRef } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { TrueSheet } from '@lodev09/react-native-true-sheet';

import type { HojaInferiorProps } from './HojaInferior';
import { colors, radius, spacing, layout } from './theme';
import { useMovimientoReducido } from './useMovimientoReducido';

/**
 * Hoja inferior genérica del sistema, VARIANTE NATIVA: hoja del sistema
 * con @lodev09/react-native-true-sheet (detents, arrastre continuo,
 * grabber y dim). Cero reanimated: la incompatibilidad reanimated-4 que
 * mató a @gorhom/bottom-sheet no aplica. La variante WEB vive en
 * HojaInferior.tsx (Modal slide); Metro la resuelve por sufijo, por eso
 * ambas comparten la MISMA API — las pantallas solo hablan
 * abierto/onCerrar/cerrar.
 *
 * Control declarativo: el efecto presenta/desliza según `abierto`. Los
 * contenidos cierran por cuenta propia con `cerrar()` (animado); el cierre
 * definitivo baja por `onDidDismiss` → `onCerrar` — así la pantalla que la
 * montó limpia su estado (o `router.back()`, en el anfitrión /eventos/[id])
 * DESPUÉS de la animación, nunca con desmontaje brusco.
 */
export function HojaInferior({ abierto, onCerrar, children }: HojaInferiorProps) {
  // Ref tipada a la clase: los métodos (present/dismiss/resize) viven ahí.
  const hoja = useRef<TrueSheet>(null);
  // Conexión del scrollable: el detent 'auto' mide este ScrollView.
  const scrollRef = useRef<ScrollView>(null);
  const reducido = useMovimientoReducido();
  // La preferencia puede cambiar en caliente, pero el efecto de presentación
  // solo debe reaccionar a `abierto`; si no, un cambio de accesibilidad
  // volvería a presentar una hoja ya visible.
  const reducidoRef = useRef(reducido);
  reducidoRef.current = reducido;

  /**
   * Guard de presentación: marca el ciclo present→dismiss de la hoja.
   * - true: la hoja fue presentada y AÚN no se confirma su cierre nativo.
   * - false: nada presentado, o el nativo YA confirmó el cierre.
   *
   * El cierre nativo también baja por onDidDismiss → onCerrar → estado
   * null → flip de `abierto` → efecto: sin este guard el efecto repetiría
   * dismiss() sobre una hoja ya cerrada y el módulo devolvía el rechazo
   * VIEW_NOT_FOUND (uncaught) / el warn "already dismissed"
   * (TrueSheetView.kt loguea RNLog.w en ese caso).
   */
  const presentada = useRef(false);

  const onDidDismiss = useCallback(() => {
    // El nativo YA confirmó el cierre: declarar el ciclo terminado ANTES
    // de propagar onCerrar, así el flip de `abierto` que sigue no repite
    // el dismiss (fuente del warn "already dismissed").
    presentada.current = false;
    onCerrar();
  }, [onCerrar]);
  const cerrar = useCallback(() => {
    hoja.current?.dismiss(!reducidoRef.current).catch(() => undefined);
  }, []);

  useEffect(() => {
    if (abierto) {
      presentada.current = true;
      hoja.current?.present(0, !reducidoRef.current).catch(() => undefined);
    } else if (presentada.current) {
      presentada.current = false;
      hoja.current?.dismiss(!reducidoRef.current).catch(() => undefined);
    }
  }, [abierto]);

  return (
    // detents: ['auto'] — altura natural = medida del contenido, sin segundo
    // detent a pantalla completa que estire hojas cortas con espacio vacío.
    // `scrollableRef` conecta el ScrollView interno: así el auto detent mide
    // el contenido y habilita scroll si rebasa la pantalla, manteniendo el
    // gesto hacia abajo para cerrar. Safe-area la maneja la hoja con
    // `insetAdjustment` default — sin padding manual (guía v4).
    <TrueSheet
      ref={hoja}
      detents={['auto']}
      dimmed
      dimColor="rgba(0,0,0,0.45)"
      grabber
      cornerRadius={radius.card}
      backgroundColor={colors.bg.surface}
      maxContentWidth={layout.maxContentWidth}
      scrollableRef={scrollRef}
      onDidDismiss={onDidDismiss}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={estilos.contenido}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {children?.({ cerrar })}
      </ScrollView>
    </TrueSheet>
  );
}

const estilos = StyleSheet.create({
  /** Padding del contenido: aire xl (24) al tope — entre el grabber y el
   *  primer bloque (barra de acciones); lateral/bajado a lg. El cierre
   *  seguro inferior lo suma el `insetAdjustment` nativo de la hoja. */
  contenido: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
  },
});
