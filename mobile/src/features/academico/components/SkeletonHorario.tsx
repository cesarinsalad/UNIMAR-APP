import { StyleSheet, View } from 'react-native';

import { Card } from '@/shared/ui/Card';
import { Skeleton, SkeletonGroup } from '@/shared/ui/skeletons';
import { colors, radius, spacing } from '@/shared/ui/theme';
import { ALTO_BLOQUE_HORARIO } from '../horario-bloques';

const DIAS = [0, 1, 2, 3, 4, 5, 6];

/**
 * Silueta de la tarjeta de horario: título del día + tira de 7 días +
 * bloques de clase. Replica el andamiaje del documento para que el alto
 * final no sorprenda al cargar.
 */
export function SkeletonHorario() {
  return (
    <SkeletonGroup label="Cargando tu horario">
      <Card padding="zero">
        <View style={estilos.recorte}>
          <View style={estilos.cabecera}>
            <Skeleton style={estilos.tituloDia} />
            <View style={estilos.tiraDias}>
              {DIAS.map((dia) => (
                <View key={dia} style={estilos.chipDia}>
                  <Skeleton redondo style={estilos.circuloDia} />
                </View>
              ))}
            </View>
          </View>
          <View style={estilos.divisor} />
          <View style={estilos.hoja}>
            {[0, 1, 2].map((fila) => (
              <View key={fila} style={estilos.fila}>
                <View style={estilos.hora}>
                  <Skeleton style={estilos.horaTexto} />
                </View>
                <Skeleton style={estilos.bloque} />
              </View>
            ))}
          </View>
        </View>
      </Card>
    </SkeletonGroup>
  );
}

const estilos = StyleSheet.create({
  recorte: {
    borderRadius: radius.card,
    overflow: 'hidden',
  },
  cabecera: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    gap: spacing.md,
  },
  tituloDia: {
    width: '42%',
    height: 22,
  },
  tiraDias: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  chipDia: {
    flex: 1,
    alignItems: 'center',
  },
  circuloDia: {
    width: 32,
    height: 32,
  },
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
  },
  hoja: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  fila: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  hora: {
    width: 52,
    justifyContent: 'center',
  },
  horaTexto: {
    width: 44,
    height: 12,
  },
  bloque: {
    flex: 1,
    height: ALTO_BLOQUE_HORARIO,
    borderRadius: radius.md,
  },
});
