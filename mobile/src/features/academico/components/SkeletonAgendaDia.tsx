import { StyleSheet, View } from 'react-native';

import { Card } from '@/shared/ui/Card';
import { Skeleton, SkeletonGroup } from '@/shared/ui/skeletons';
import { colors, radius, spacing } from '@/shared/ui/theme';

/**
 * Silueta de `AgendaDia`: una tarjeta con filas de hora + materia separadas
 * por hairline. Replica la espina lateral para conservar el ritmo visual.
 */
export function SkeletonAgendaDia({ filas = 3 }: { filas?: number }) {
  return (
    <SkeletonGroup label="Cargando agenda de hoy">
      <Card paddingH="lg" paddingV="sm">
        {Array.from({ length: Math.max(1, filas) }, (_, indice) => (
          <View key={indice}>
            {indice > 0 ? <View style={estilos.divisor} /> : null}
            <View style={estilos.fila}>
              <View style={estilos.espina} />
              <View style={estilos.hora}>
                <Skeleton style={estilos.horaPrincipal} />
                <Skeleton style={estilos.horaSecundaria} />
              </View>
              <View style={estilos.info}>
                <Skeleton style={estilos.nombre} />
                <Skeleton style={estilos.meta} />
              </View>
            </View>
          </View>
        ))}
      </Card>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
    marginHorizontal: -spacing.sm,
  },
  fila: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
  },
  espina: {
    width: 3,
    alignSelf: 'stretch',
    borderRadius: radius.pill,
    backgroundColor: colors.border.subtle,
  },
  hora: {
    width: 52,
    marginLeft: spacing.md,
    gap: 2,
  },
  horaPrincipal: {
    width: 40,
    height: 14,
  },
  horaSecundaria: {
    width: 30,
    height: 10,
  },
  info: {
    flex: 1,
    marginLeft: spacing.md,
    gap: spacing.xs,
  },
  nombre: {
    width: '72%',
    height: 14,
  },
  meta: {
    width: '52%',
    height: 11,
  },
});
