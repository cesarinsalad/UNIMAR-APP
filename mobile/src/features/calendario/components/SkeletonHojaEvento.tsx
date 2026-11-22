import { StyleSheet, View } from 'react-native';

import {
  Skeleton,
  SkeletonGroup,
  SkeletonTexto,
} from '@/shared/ui/skeletons';
import { spacing } from '@/shared/ui/theme';

/**
 * Silueta del contenido de la hoja de evento: cabecera con fecha + barra +
 * título, meta, sección de descripción y cluster de acciones.
 */
export function SkeletonHojaEvento() {
  return (
    <SkeletonGroup label="Cargando evento" style={estilos.cuerpo}>
      <View style={estilos.headerFila}>
        <View style={estilos.fecha}>
          <Skeleton style={estilos.dia} />
          <Skeleton style={estilos.mes} />
        </View>
        <View style={estilos.barra} />
        <View style={estilos.headerCuerpo}>
          <SkeletonTexto lineas={2} alto={18} />
          <Skeleton style={estilos.meta} />
          <Skeleton style={estilos.metaCorta} />
        </View>
      </View>

      <View style={estilos.seccion}>
        <Skeleton style={estilos.tituloSeccion} />
        <SkeletonTexto lineas={3} alto={13} />
      </View>

      <View style={estilos.cluster}>
        <Skeleton style={estilos.accion} />
        <Skeleton style={estilos.nota} />
      </View>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  cuerpo: {
    gap: spacing.xl,
  },
  headerFila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  fecha: {
    alignItems: 'center',
    minWidth: 44,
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
  barra: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: 999,
  },
  headerCuerpo: {
    flex: 1,
    gap: spacing.sm,
  },
  meta: {
    width: '55%',
    height: 11,
  },
  metaCorta: {
    width: '38%',
    height: 11,
  },
  seccion: {
    gap: spacing.sm,
  },
  tituloSeccion: {
    width: '34%',
    height: 14,
  },
  cluster: {
    gap: spacing.sm,
  },
  accion: {
    width: '100%',
    height: 48,
    borderRadius: 16,
  },
  nota: {
    width: '62%',
    height: 11,
  },
});
