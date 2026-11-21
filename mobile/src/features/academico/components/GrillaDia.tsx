import { Pressable, StyleSheet, View } from 'react-native';

import { colors, radius, spacing } from '@/shared/ui';
import { EmptyState, ThemedText } from '@/shared/ui';
import {
  ALTO_BLOQUE_HORARIO,
  ALTO_HOJA_SIN_CLASES,
  ALTO_RECESO_HORARIO,
  ANCHO_COLUMNA_HORA,
  calcularPosicionEnGrid,
  estaEnCurso,
  formatearHora12,
  formatearRango12,
  type ClaseEnHorario,
  type FilaHorario,
} from '../horario-bloques';

export interface GrillaDiaProps {
  sesiones: readonly ClaseEnHorario[];
  /** Filas de la jornada recortada a las clases de ESTE día. */
  filas: readonly FilaHorario[];
  filaOrigen: number;
  /** Ancho disponible de la hoja (lo que suma el eje de horas + la columna). */
  ancho: number;
  nombreDelDia: string;
  esHoy: boolean;
  ahora: Date;
  onPressMateria: (materiaId: string) => void;
}

/**
 * Hoja de un día del horario: eje de horas recortado + columna única con los
 * bloques de clase posicionados en píxeles. Es una página autocontenida —
 * cada día trae su propio eje y su propio recorte — para que al deslizar se
 * pase la hoja completa, como en una agenda de papel.
 */
export function GrillaDia({
  sesiones,
  filas,
  filaOrigen,
  ancho,
  nombreDelDia,
  esHoy,
  ahora,
  onPressMateria,
}: GrillaDiaProps) {
  if (sesiones.length === 0) {
    return (
      <View style={estilos.vacio}>
        <EmptyState
          title={esHoy ? 'Sin clases hoy' : 'Sin clases este día'}
          message={`No tienes sesiones registradas para el ${nombreDelDia.toLowerCase()}.`}
        />
      </View>
    );
  }

  return (
    <View style={estilos.cuerpoGrilla}>
      <View style={estilos.ejeHoras}>
        {filas.map((fila, indice) => {
          const esUltima = indice === filas.length - 1;
          if (fila.tipo === 'bloque') {
            return (
              <View
                key={fila.id}
                style={[estilos.celdaHoraBloque, !esUltima && estilos.bordeInferior]}>
                <ThemedText
                  variant="caption"
                  weight="medium"
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={1}>
                  {formatearHora12(fila.inicio)}
                </ThemedText>
                <ThemedText
                  variant="caption"
                  tone="secondary"
                  maxFontSizeMultiplier={1.1}
                  numberOfLines={1}>
                  {formatearHora12(fila.fin)}
                </ThemedText>
              </View>
            );
          }
          return (
            <View
              key={fila.id}
              style={[estilos.celdaHoraReceso, !esUltima && estilos.bordeInferior]}>
              <ThemedText
                variant="caption"
                tone="secondary"
                maxFontSizeMultiplier={1.1}
                numberOfLines={1}>
                {fila.etiqueta}
              </ThemedText>
            </View>
          );
        })}
      </View>

      <View style={estilos.columnaDia}>
        {filas.map((fila, indice) => {
          const esUltima = indice === filas.length - 1;
          return (
            <View
              key={fila.id}
              style={[
                fila.tipo === 'bloque' ? estilos.celdaFondoBloque : estilos.celdaFondoReceso,
                !esUltima && estilos.bordeInferior,
              ]}
            />
          );
        })}

        {sesiones.map((clase) => (
          <BloqueClaseCard
            key={clase.id}
            clase={clase}
            nombreDelDia={nombreDelDia}
            anchoColumna={Math.max(0, ancho - ANCHO_COLUMNA_HORA)}
            filaOrigen={filaOrigen}
            enCurso={esHoy && estaEnCurso(clase, ahora)}
            onPress={() => onPressMateria(clase.materia.id)}
          />
        ))}
      </View>
    </View>
  );
}

function BloqueClaseCard({
  clase,
  nombreDelDia,
  anchoColumna,
  filaOrigen,
  enCurso,
  onPress,
}: {
  clase: ClaseEnHorario;
  nombreDelDia: string;
  anchoColumna: number;
  filaOrigen: number;
  enCurso: boolean;
  onPress: () => void;
}) {
  const pos = calcularPosicionEnGrid(
    clase.filaInicio,
    clase.filaFin,
    ALTO_BLOQUE_HORARIO,
    ALTO_RECESO_HORARIO,
    filaOrigen,
  );
  const margenH = 6;
  const margenV = 4;
  const anchoDisponible = anchoColumna - margenH * 2;
  const anchoCarril = anchoDisponible / clase.totalCarriles;
  const left = margenH + clase.carril * anchoCarril;
  const width = Math.max(24, anchoCarril - (clase.totalCarriles > 1 ? 4 : 0));
  const rango = formatearRango12(clase.horaInicio, clase.horaFin);

  const metaLinea =
    clase.totalCarriles > 1
      ? clase.aula
        ? `Aula ${clase.aula}`
        : undefined
      : [clase.aula ? `Aula ${clase.aula}` : null, clase.materia.profesor]
          .filter(Boolean)
          .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${clase.materia.nombre}, ${nombreDelDia}, ${rango}${clase.aula ? `, aula ${clase.aula}` : ''}${enCurso ? ', en curso' : ''}`}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.bloqueClase,
        {
          top: pos.top + margenV,
          left,
          width,
          height: Math.max(24, pos.height - margenV * 2),
          backgroundColor: clase.paleta.fondo,
          borderColor: clase.paleta.borde,
        },
        pressed && { opacity: 0.85 },
      ]}>
      <View style={[estilos.espinaClase, { backgroundColor: clase.paleta.acento }]} />
      <View
        style={[
          estilos.contenidoClase,
          { paddingVertical: clase.cantidadBloques >= 2 ? spacing.sm : spacing.xs + 2 },
        ]}>
        <View style={estilos.filaTituloClase}>
          <ThemedText
            variant="bodySm"
            weight="semibold"
            numberOfLines={clase.cantidadBloques >= 2 ? 2 : 1}
            maxFontSizeMultiplier={1.15}
            style={[estilos.tituloClase, { color: clase.paleta.texto }]}>
            {clase.materia.nombre}
          </ThemedText>
          {enCurso ? (
            <View style={estilos.pillAhora}>
              <ThemedText
                variant="caption"
                weight="semibold"
                maxFontSizeMultiplier={1.1}
                style={{ color: clase.paleta.texto }}>
                Ahora
              </ThemedText>
            </View>
          ) : null}
        </View>
        {metaLinea ? (
          <ThemedText
            variant="caption"
            weight="medium"
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}
            style={estilos.metaClase}>
            {metaLinea}
          </ThemedText>
        ) : null}
        {clase.cantidadBloques >= 2 && clase.totalCarriles === 1 ? (
          <ThemedText
            variant="caption"
            tone="secondary"
            numberOfLines={1}
            maxFontSizeMultiplier={1.1}>
            {rango}
          </ThemedText>
        ) : null}
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  vacio: {
    height: ALTO_HOJA_SIN_CLASES,
    justifyContent: 'center',
  },
  cuerpoGrilla: {
    flexDirection: 'row',
  },
  ejeHoras: {
    width: ANCHO_COLUMNA_HORA,
    backgroundColor: colors.bg.surface,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.border.subtle,
  },
  bordeInferior: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border.subtle,
  },
  celdaHoraBloque: {
    height: ALTO_BLOQUE_HORARIO,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  celdaHoraReceso: {
    height: ALTO_RECESO_HORARIO,
    paddingHorizontal: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg.sunken,
  },
  columnaDia: {
    flex: 1,
    minWidth: 0,
    position: 'relative',
  },
  celdaFondoBloque: {
    height: ALTO_BLOQUE_HORARIO,
    backgroundColor: colors.bg.surface,
  },
  celdaFondoReceso: {
    height: ALTO_RECESO_HORARIO,
    backgroundColor: colors.bg.sunken,
  },
  bloqueClase: {
    position: 'absolute',
    flexDirection: 'row',
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: 'hidden',
  },
  espinaClase: {
    width: 3,
    alignSelf: 'stretch',
  },
  contenidoClase: {
    flex: 1,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
  filaTituloClase: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.xs,
  },
  tituloClase: {
    flex: 1,
  },
  pillAhora: {
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
  },
  metaClase: {
    color: colors.text.primary,
  },
});
