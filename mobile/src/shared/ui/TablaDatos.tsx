import { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, spacing } from './theme';
import { ThemedText } from './ThemedText';
import { SeparadorFino } from './EstadosBasicos';

export interface ColumnaTabla {
  /** Título visible en la cabecera. */
  titulo: string;
  /** Peso relativo de la columna dentro de la fila (default 1). */
  flex?: number;
  /** Ancho fijo en px; gana sobre `flex` (columnas de dato corto). */
  width?: number;
  align?: 'left' | 'right';
}

export interface TablaDatosProps<T> {
  columnas: ColumnaTabla[];
  items: T[];
  keyExtractor: (item: T) => string;
  /**
   * Contenido de LAS CELDAS de la fila (los bordes/acciones los pone el
   * caller). Envolver cada celda en <Celda columna={...}> mantiene el
   * layout alineado con la cabecera sin duplicar estilos.
   */
  renderFila: (item: T) => React.ReactNode;
  /**
   * Tap en la fila. Se aplica SOLO en nativo: en web la fila es una `row`
   * semántica (lectores de pantalla anuncian cada celda) y la acción vive
   * en un control real dentro de la celda.
   */
  onFila?: (item: T) => void;
  /**
   * Alto máximo: habilita scroll propio con cabecera fija. En escritorio
   * evita que la cabecera se pierda al recorrer páginas largas.
   */
  maxAlto?: number;
}

/**
 * Tabla de datos de escritorio/tablet: cabecera de columnas, filas con
 * hover de tinte institucional (web) y la retícula compartida con la
 * llamada (Celda/estiloColumna).
 *
 * Semántica web: `table` → `row` → `columnheader`/`cell`. La fila NO es un
 * botón (un `aria-label` de fila ocultaba cédula, roles y decanato a los
 * lectores de pantalla); la acción explícita va en la última celda.
 */
export function TablaDatos<T>({
  columnas,
  items,
  keyExtractor,
  renderFila,
  onFila,
  maxAlto,
}: TablaDatosProps<T>) {
  const cabecera = (
    <View key="__cabecera" style={styles.cabecera} role="row">
      {columnas.map((c, indice) => (
        <View key={`${c.titulo}-${indice}`} style={estiloColumna(c)} role="columnheader">
          <ThemedText variant="caption" tone="tertiary">
            {c.titulo}
          </ThemedText>
        </View>
      ))}
    </View>
  );

  const filas = items.map((item, indice) => (
    <View key={keyExtractor(item)}>
      {indice > 0 ? <SeparadorFino /> : null}
      <Fila onFila={onFila ? () => onFila(item) : undefined}>
        {renderFila(item)}
      </Fila>
    </View>
  ));

  if (maxAlto !== undefined) {
    return (
      <View role="table">
        <ScrollView
          style={{ maxHeight: maxAlto }}
          stickyHeaderIndices={[0]}
          showsVerticalScrollIndicator
          nestedScrollEnabled>
          {[cabecera, ...filas]}
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.raiz} role="table">
      {cabecera}
      {filas}
    </View>
  );
}

/** Una fila: botón en nativo, fila semántica con hover en web. */
function Fila({
  onFila,
  children,
}: {
  onFila?: () => void;
  children: React.ReactNode;
}) {
  const [enHover, setEnHover] = useState(false);
  const conHover = Platform.OS === 'web' && enHover;

  if (Platform.OS === 'web') {
    return (
      <Pressable
        role="row"
        focusable={false}
        onHoverIn={() => setEnHover(true)}
        onHoverOut={() => setEnHover(false)}
        style={[estilosFila.fila, conHover && estilosFila.filaHover]}>
        {children}
      </Pressable>
    );
  }

  if (!onFila) {
    return (
      <View role="row" style={estilosFila.fila}>
        {children}
      </View>
    );
  }

  return (
    <Pressable accessibilityRole="button" onPress={onFila}>
      <View role="row" style={estilosFila.fila}>
        {children}
      </View>
    </Pressable>
  );
}

/**
 * Celda de una fila. `columna` replica la geometría que TablaDatos usa en
 * la cabecera, así el caller no duplica estilos ni desalinea columnas.
 */
export function Celda({
  columna,
  children,
  style,
}: {
  columna: ColumnaTabla;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  // `overflow: hidden` es la segunda barrera: aunque un hijo se desborde
  // (texto `numberOfLines={1}` con nowrap, un badge ancho), queda recortado
  // en el borde de la columna y nunca pinta sobre la vecina. Si algún día
  // una celda necesita un popover/menú flotante, ese contenido va fuera de
  // la celda (Portal/capa superior), no dentro.
  return (
    <View
      role="cell"
      style={[estiloColumna({ flex: 1, ...columna }), estilosCelda.recorte, style]}>
      {children}
    </View>
  );
}

export function estiloColumna({ flex, width, align }: ColumnaTabla): ViewStyle {
  // La celda es un flex en COLUMNA: el eje horizontal es `alignItems`;
  // `justifyContent` ahí movería el eje vertical y el `align: 'right'`
  // no alinearía el texto (dejaba el rótulo pegado a la izquierda).
  //
  // `minWidth: 0` vence al mínimo automático de flexbox (`min-content`, que
  // en un `Text` de una línea es la cadena completa): sin él la columna se
  // ensancha más de su parte proporcional, desalinea cabecera y filas y el
  // texto invade la columna siguiente.
  const base: ViewStyle = {
    alignItems: align === 'right' ? 'flex-end' : 'flex-start',
    minWidth: 0,
  };
  // `width` GANA sobre flex (dato corto: fecha, badge): evita que el flex
  // comprima la columna en pantallas tablet angostas.
  if (width !== undefined) {
    return { ...base, width };
  }
  return { ...base, flex: flex ?? 1 };
}

const styles = StyleSheet.create({
  raiz: {
    borderRadius: 12,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.bg.canvas,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: 8,
  },
});

const estilosCelda = StyleSheet.create({
  recorte: {
    overflow: 'hidden',
  },
});

const estilosFila = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  filaHover: { backgroundColor: colors.brand.surfaceBlue },
});
