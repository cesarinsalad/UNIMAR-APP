import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Skeleton, SkeletonGroup } from '@/shared/ui/skeletons';
import {
  colors,
  elevation,
  highlight,
  radius,
  spacing,
} from '@/shared/ui/theme';

/**
 * Silueta de `TarjetaProximoEvento`: columna de fecha/hora, barra de color
 * por tipo, título y meta. `compacta` replica la variante de una línea.
 */
export function SkeletonProximoEvento({
  compacta = false,
  style,
}: {
  compacta?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[estilos.tarjeta, style]}>
      <View style={compacta ? estilos.fechaCompacta : estilos.fecha}>
        <Skeleton style={compacta ? estilos.hora : estilos.dia} />
        <Skeleton style={compacta ? estilos.horaFin : estilos.mes} />
      </View>
      <View style={estilos.barra} />
      <View style={estilos.cuerpo}>
        <Skeleton style={estilos.titulo} />
        <Skeleton style={estilos.meta} />
      </View>
    </View>
  );
}

/** Lista de eventos con su región accesible (Agenda, listados, Home). */
export function SkeletonListaProximos({
  filas = 3,
  compacta = false,
  label = 'Cargando eventos',
  style,
}: {
  filas?: number;
  compacta?: boolean;
  label?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <SkeletonGroup label={label} style={[estilos.lista, style]}>
      {Array.from({ length: Math.max(1, filas) }, (_, indice) => (
        <SkeletonProximoEvento key={indice} compacta={compacta} />
      ))}
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  lista: {
    gap: spacing.sm,
  },
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.bg.surface,
    ...elevation.sm,
    ...highlight.sm,
  },
  fecha: {
    alignItems: 'center',
    minWidth: 44,
    gap: 2,
  },
  fechaCompacta: {
    width: 52,
    alignItems: 'flex-start',
    gap: 2,
  },
  dia: {
    width: 28,
    height: 24,
  },
  mes: {
    width: 26,
    height: 10,
  },
  hora: {
    width: 42,
    height: 14,
  },
  horaFin: {
    width: 30,
    height: 10,
  },
  barra: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
    backgroundColor: colors.border.strong,
  },
  cuerpo: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xs,
  },
  titulo: {
    width: '74%',
    height: 14,
  },
  meta: {
    width: '48%',
    height: 11,
  },
});
