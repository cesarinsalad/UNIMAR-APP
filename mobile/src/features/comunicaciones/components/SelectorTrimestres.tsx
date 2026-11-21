import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  CalendarBlankIcon,
  CheckIcon,
  GraduationCapIcon,
} from 'phosphor-react-native';

import { HojaInferior } from '@/shared/ui/HojaInferior';
import { SelectTrigger } from '@/shared/ui/Select';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

import {
  etiquetaTrimestre,
  etiquetaTrimestreCorto,
  ordenarTrimestres,
} from '../helpers';
import { TRIMESTRES_SEGMENTACION, type TrimestreSegmentacion } from '../types';

const TRIMESTRES_NUMERICOS = TRIMESTRES_SEGMENTACION.filter(
  (t): t is Exclude<TrimestreSegmentacion, 'EGRESADO'> => t !== 'EGRESADO',
);

interface Props {
  /** Lista vacía `[]` = todos los trimestres y egresados. */
  seleccionados: readonly TrimestreSegmentacion[];
  onChange: (seleccion: TrimestreSegmentacion[]) => void;
  disabled?: boolean;
  descripcion?: string;
}

/**
 * Selector multi-selección para el Nivel 3 de segmentación (Trimestre 1–12 y Egresados).
 * Permite elegir uno o varios trimestres, únicamente Egresados o combinaciones.
 */
export function SelectorTrimestres({
  seleccionados,
  onChange,
  disabled = false,
  descripcion = 'Opcional · filtra por trimestre cursado o por egresados.',
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const ordenados = useMemo(() => ordenarTrimestres(seleccionados), [seleccionados]);
  const todosActivos = ordenados.length === 0;
  const egresadoActivo = ordenados.includes('EGRESADO');
  const soloNumeros = ordenados.filter((t) => t !== 'EGRESADO');

  const primero = ordenados[0];
  const resumen = todosActivos
    ? 'Todos los trimestres y egresados'
    : ordenados.length === 1 && primero
      ? etiquetaTrimestre(primero)
      : egresadoActivo
        ? `${soloNumeros.length} trim. y egresados`
        : `${soloNumeros.length} trimestres`;

  function alternarValor(valor: TrimestreSegmentacion) {
    const siguiente = seleccionados.includes(valor)
      ? seleccionados.filter((v) => v !== valor)
      : [...seleccionados, valor];
    onChange(ordenarTrimestres(siguiente));
  }

  return (
    <View style={estilos.contenedor}>
      <SelectTrigger
        etiqueta={resumen}
        placeholder={todosActivos}
        disabled={disabled}
        onPress={() => setAbierto(true)}
        accessibilityLabel={`Trimestre: ${resumen}`}
      />
      {ordenados.length > 1 ? (
        <ThemedText variant="caption" tone="secondary">
          {ordenados.map(etiquetaTrimestre).join(' · ')}
        </ThemedText>
      ) : null}

      <HojaInferior abierto={abierto} onCerrar={() => setAbierto(false)}>
        {({ cerrar }) => (
          <View style={estilos.hoja}>
            <View style={estilos.cabeceraHoja}>
              <ThemedText variant="subtitle" weight="semibold">
                Trimestre y egresados
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {descripcion}
              </ThemedText>
            </View>

            <FilaOpcion
              etiqueta="Todos los trimestres y egresados"
              icono="todos"
              activa={todosActivos}
              disabled={disabled}
              onPress={() => onChange([])}
            />

            <View style={estilos.separador} />

            <View style={estilos.bloqueTrimestres}>
              <ThemedText variant="caption" tone="secondary">
                Trimestres (I al XII)
              </ThemedText>
              <View style={estilos.grid}>
                {TRIMESTRES_NUMERICOS.map((trim) => {
                  const activo = seleccionados.includes(trim);
                  return (
                    <Pressable
                      key={trim}
                      accessibilityRole="checkbox"
                      accessibilityLabel={etiquetaTrimestre(trim)}
                      accessibilityState={{ checked: activo, disabled }}
                      disabled={disabled}
                      onPress={() => alternarValor(trim)}
                      style={({ pressed }) => [
                        estilos.celda,
                        activo && estilos.celdaActiva,
                        disabled && estilos.filaDeshabilitada,
                        pressed && !disabled && estilos.filaPresionada,
                      ]}>
                      <ThemedText
                        variant="bodySm"
                        weight={activo ? 'semibold' : 'medium'}
                        style={activo ? estilos.etiquetaActiva : undefined}>
                        {etiquetaTrimestreCorto(trim)}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <View style={estilos.separador} />

            <FilaOpcion
              etiqueta="Egresados"
              icono="egresado"
              activa={egresadoActivo}
              disabled={disabled}
              onPress={() => alternarValor('EGRESADO')}
            />

            <ThemedText variant="caption" tone="secondary" style={estilos.nota}>
              Sin selección, aplica a todos los trimestres y egresados.
            </ThemedText>

            <ThemedButton
              title="Listo"
              disabled={disabled}
              onPress={cerrar}
            />
          </View>
        )}
      </HojaInferior>
    </View>
  );
}

function FilaOpcion({
  etiqueta,
  icono,
  activa,
  disabled,
  onPress,
}: {
  etiqueta: string;
  icono: 'todos' | 'egresado';
  activa: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const Icono = icono === 'todos' ? CalendarBlankIcon : GraduationCapIcon;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={etiqueta}
      accessibilityState={{ checked: activa, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        estilos.fila,
        activa && estilos.filaActiva,
        disabled && estilos.filaDeshabilitada,
        pressed && !disabled && estilos.filaPresionada,
      ]}>
      <View style={[estilos.tile, activa && estilos.tileActiva]}>
        <Icono
          size={20}
          color={activa ? colors.brand.primary : colors.text.secondary}
          weight={activa ? 'fill' : 'regular'}
        />
      </View>
      <ThemedText
        variant="bodySm"
        weight={activa ? 'semibold' : 'medium'}
        numberOfLines={2}
        style={[estilos.etiqueta, activa && estilos.etiquetaActiva]}>
        {etiqueta}
      </ThemedText>
      <View style={[estilos.marca, activa && estilos.marcaActiva]}>
        {activa ? <CheckIcon size={14} color={colors.brand.onPrimary} weight="bold" /> : null}
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    gap: spacing.xs,
  },
  hoja: {
    gap: spacing.md,
  },
  cabeceraHoja: {
    gap: 2,
  },
  separador: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border.subtle,
  },
  bloqueTrimestres: {
    gap: spacing.xs,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  celda: {
    flexBasis: '22%',
    flexGrow: 1,
    minWidth: 0,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.input,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    backgroundColor: colors.bg.surface,
  },
  celdaActiva: {
    borderColor: colors.brand.primary,
    borderWidth: 2,
    backgroundColor: colors.brand.surfaceBlue,
  },
  nota: {
    marginTop: -spacing.xs,
  },
  fila: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.input,
  },
  filaActiva: {
    backgroundColor: colors.brand.surfaceBlue,
  },
  filaPresionada: {
    opacity: 0.75,
  },
  filaDeshabilitada: {
    opacity: 0.5,
  },
  tile: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileActiva: {
    backgroundColor: colors.bg.surface,
  },
  etiqueta: {
    flex: 1,
  },
  etiquetaActiva: {
    color: colors.brand.primary,
  },
  marca: {
    width: 22,
    height: 22,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border.strong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  marcaActiva: {
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.primary,
  },
});
