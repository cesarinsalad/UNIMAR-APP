import { Fragment, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { CaretDownIcon } from 'phosphor-react-native';

import { MOVIMIENTO } from '@/shared/ui/movimiento';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import {
  colors,
  elevation,
  highlight,
  radius,
  spacing,
  touchTarget,
} from '@/shared/ui';
import { ThemedText, ThemedView } from '@/shared/ui';
import { prelacionVisible } from '../pensum/prelaciones';
import { numeroRomano, tituloLegible } from '../pensum/texto';
import type { GrupoPensum, MateriaPensum } from '../pensum/tipos';

/**
 * Acordeón de un trimestre (o sección complementaria) del pénsum oficial.
 * Sigue la firma del historial académico (`AcordeonPeriodo`): tarjeta, caret
 * que rota 180° y fade simétrico respetando motion reducido. Se abre por
 * defecto solo el primer trimestre; el resto queda colapsado para que la
 * pantalla no arranque con 80 materias.
 *
 * Jerarquía de la fila: header 18 → nombre 16 → UC 14 + código de referencia
 * → horas y prelaciones 12. Las horas son etiqueta gris + valor medium; el
 * código no compite con los datos. Las secciones complementarias son menús
 * de opciones: se anuncian como "N opciones" y no suman UC como carga.
 */
export function GrupoPensumCard({
  grupo,
  nombresPorCodigo,
  abiertoInicial = false,
}: {
  grupo: GrupoPensum;
  /** Código → nombre del propio plan, para leer las prelaciones. */
  nombresPorCodigo?: Map<string, string>;
  abiertoInicial?: boolean;
}) {
  const [abierto, setAbierto] = useState(abiertoInicial);
  const reducido = useMovimientoReducido();

  const etiqueta =
    grupo.trimestre !== null
      ? `Trimestre ${numeroRomano(grupo.trimestre)}`
      : grupo.titulo;
  const esTrimestre = grupo.trimestre !== null;
  const unidades = grupo.totales?.uc ?? sumarUc(grupo);
  const conteo = `${grupo.materias.length} ${
    grupo.materias.length === 1 ? 'materia' : 'materias'
  }`;
  const opciones = `${grupo.materias.length} ${
    grupo.materias.length === 1 ? 'opción' : 'opciones'
  }`;
  const resumenCabecera = esTrimestre ? `${conteo} · ${unidades} UC` : opciones;

  return (
    <ThemedView variant="card" padding="zero" style={estilos.tarjeta}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}, ${resumenCabecera}`}
        accessibilityState={{ expanded: abierto }}
        style={({ pressed }) => [estilos.cabecera, pressed && estilos.presionada]}
        onPress={() => setAbierto((valor) => !valor)}>
        <View style={estilos.titulos}>
          <ThemedText variant="subtitle" weight="semibold" numberOfLines={2}>
            {etiqueta}
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            {resumenCabecera}
          </ThemedText>
        </View>
        <Animated.View
          style={[
            estilos.caret,
            !reducido && estilos.transicionCaret,
            abierto && estilos.caretAbierto,
          ]}>
          <CaretDownIcon size={14} color={colors.text.secondary} />
        </Animated.View>
      </Pressable>

      {abierto ? (
        <Animated.View
          entering={reducido ? undefined : FadeIn.duration(MOVIMIENTO.entrada)}
          exiting={reducido ? undefined : FadeOut.duration(MOVIMIENTO.salida)}
          style={estilos.contenido}>
          {grupo.materias.map((materia, indice) => (
            <Fragment key={`${materia.codigo ?? 'sin-codigo'}-${indice}`}>
              {indice > 0 ? <View style={estilos.divisor} /> : null}
              <FilaMateriaPensum
                materia={materia}
                nombresPorCodigo={nombresPorCodigo}
              />
            </Fragment>
          ))}

          {esTrimestre && grupo.totales ? (
            <View style={estilos.totales}>
              <ThemedText variant="caption" tone="secondary">
                Totales
              </ThemedText>
              <View style={estilos.totalesValores}>
                <Metrica etiqueta="HT" valor={grupo.totales.ht} fuerte />
                <Metrica etiqueta="HP" valor={grupo.totales.hp} fuerte />
                <Metrica etiqueta="THS" valor={grupo.totales.ths} fuerte />
                <Metrica etiqueta="UC" valor={grupo.totales.uc} fuerte />
              </View>
            </View>
          ) : null}
        </Animated.View>
      ) : null}
    </ThemedView>
  );
}

/** Fila de materia: nombre, horas, prelaciones y UC + código a la derecha. */
function FilaMateriaPensum({
  materia,
  nombresPorCodigo,
}: {
  materia: MateriaPensum;
  nombresPorCodigo?: Map<string, string>;
}) {
  return (
    <View style={estilos.fila}>
      <View style={estilos.titulosFila}>
        <ThemedText variant="body" weight="medium" numberOfLines={4}>
          {tituloLegible(materia.nombre)}
        </ThemedText>

        <View style={estilos.metaLinea}>
          <Metrica etiqueta="HT" valor={materia.ht} />
          <Metrica etiqueta="HP" valor={materia.hp} />
          <Metrica etiqueta="THS" valor={materia.ths} />
        </View>

        {materia.prelaciones.length > 0 ? (
          <ThemedText variant="caption">
            <ThemedText variant="caption" tone="secondary">
              Requiere:{' '}
            </ThemedText>
            <ThemedText variant="caption" weight="medium">
              {materia.prelaciones
                .map((prelacion) =>
                  prelacionVisible(prelacion, nombresPorCodigo),
                )
                .join(', ')}
            </ThemedText>
          </ThemedText>
        ) : null}
      </View>

      <View style={estilos.columnaDerecha}>
        <View style={estilos.ucLinea}>
          <ThemedText variant="bodySm" weight="semibold">
            {materia.uc}
          </ThemedText>
          <ThemedText variant="caption" tone="secondary">
            UC
          </ThemedText>
        </View>
        {materia.codigo ? (
          <ThemedText
            variant="caption"
            tone="secondary"
            numberOfLines={1}
            style={estilos.codigo}>
            {materia.codigo}
          </ThemedText>
        ) : null}
      </View>
    </View>
  );
}

function Metrica({
  etiqueta,
  valor,
  fuerte = false,
}: {
  etiqueta: string;
  valor: number;
  /** Totales del card: único lugar donde el valor sube a semibold. */
  fuerte?: boolean;
}) {
  return (
    <View style={estilos.metrica}>
      <ThemedText variant="caption" tone="secondary">
        {etiqueta}
      </ThemedText>
      <ThemedText variant="caption" weight={fuerte ? 'semibold' : 'medium'}>
        {valor}
      </ThemedText>
    </View>
  );
}

function sumarUc(grupo: GrupoPensum): number {
  return grupo.materias.reduce((total, materia) => total + materia.uc, 0);
}

const estilos = StyleSheet.create({
  tarjeta: {
    ...elevation.sm,
    ...highlight.sm,
  },
  cabecera: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    minHeight: touchTarget.min,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  presionada: { opacity: 0.85 },
  titulos: {
    flex: 1,
    gap: spacing.xs,
  },
  caret: {
    transform: [{ rotate: '0deg' }],
    marginLeft: spacing.xs,
  },
  transicionCaret: {
    transitionProperty: 'transform',
    transitionDuration: `${MOVIMIENTO.seleccion}ms`,
    transitionTimingFunction: 'ease-in-out',
  },
  caretAbierto: {
    transform: [{ rotate: '180deg' }],
  },
  contenido: {
    paddingBottom: spacing.xs,
    overflow: 'hidden',
    borderBottomLeftRadius: radius.card,
    borderBottomRightRadius: radius.card,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
  },
  titulosFila: {
    flex: 1,
    gap: spacing.xs,
  },
  metaLinea: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    rowGap: spacing.xs,
  },
  codigo: {
    letterSpacing: 0.4,
    textAlign: 'right',
  },
  metrica: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  columnaDerecha: {
    alignItems: 'flex-end',
    gap: spacing.xs,
    flexShrink: 0,
  },
  ucLinea: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  divisor: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
    marginHorizontal: spacing.xl,
  },
  totales: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border.subtle,
  },
  totalesValores: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.xs,
  },
});
