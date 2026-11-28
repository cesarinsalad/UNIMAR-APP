import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { BooksIcon, CheckIcon, GraduationCapIcon } from 'phosphor-react-native';

import { HojaInferior } from '@/shared/ui/HojaInferior';
import { SelectTrigger } from '@/shared/ui/Select';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

export interface PensumAudiencia {
  id: number;
  carreraId: number;
  codigo: string;
  nombre: string;
}

interface Props {
  /** IDs de pensums elegidos; `[]` = todos los planes disponibles. */
  seleccionados: readonly number[];
  pensumsDisponibles: readonly PensumAudiencia[];
  carreras?: readonly { id: number; nombre: string }[];
  onChange: (seleccion: number[]) => void;
  disabled?: boolean;
  descripcion?: string;
}

/**
 * Selector multi-selección para el filtro opcional de pensum.
 * Misma piel que `SelectorCarreras` (SelectTrigger + HojaInferior).
 * Lista vacía `[]` significa "Todos los pensums" del alcance activo.
 */
export function SelectorPensums({
  seleccionados,
  pensumsDisponibles,
  carreras = [],
  onChange,
  disabled = false,
  descripcion = 'Opcional · elige planes específicos o deja todos.',
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const todosActivos = seleccionados.length === 0;

  const grupos = useMemo(() => {
    const nombresCarrera = new Map(carreras.map((c) => [c.id, c.nombre]));
    const porCarrera = new Map<number, PensumAudiencia[]>();
    for (const pensum of pensumsDisponibles) {
      const lista = porCarrera.get(pensum.carreraId) ?? [];
      lista.push(pensum);
      porCarrera.set(pensum.carreraId, lista);
    }
    return [...porCarrera.entries()].map(([carreraId, lista]) => ({
      carreraId,
      carreraNombre: nombresCarrera.get(carreraId) ?? `Carrera ${carreraId}`,
      pensums: lista,
    }));
  }, [pensumsDisponibles, carreras]);

  function nombreDe(id: number): string {
    return (
      pensumsDisponibles.find((p) => p.id === id)?.nombre ?? `Pensum ${id}`
    );
  }

  const primero = seleccionados[0];
  const resumen = todosActivos
    ? 'Todos los pensums'
    : seleccionados.length === 1
      ? nombreDe(primero ?? 0)
      : `${seleccionados.length} pensums`;

  function alternarPensum(id: number) {
    const siguiente = seleccionados.includes(id)
      ? seleccionados.filter((pensumId) => pensumId !== id)
      : [...seleccionados, id];
    onChange(siguiente);
  }

  const mostrarEncabezadoGrupo = grupos.length > 1;

  return (
    <View style={estilos.contenedor}>
      <SelectTrigger
        etiqueta={resumen}
        placeholder={todosActivos}
        disabled={disabled}
        onPress={() => setAbierto(true)}
        accessibilityLabel={`Pensum: ${resumen}`}
      />
      {seleccionados.length > 1 ? (
        <ThemedText variant="caption" tone="secondary">
          {seleccionados.map(nombreDe).join(' · ')}
        </ThemedText>
      ) : null}

      <HojaInferior abierto={abierto} onCerrar={() => setAbierto(false)}>
        {({ cerrar }) => (
          <View style={estilos.hoja}>
            <View style={estilos.cabeceraHoja}>
              <ThemedText variant="subtitle" weight="semibold">
                Pensum
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {descripcion}
              </ThemedText>
            </View>

            <FilaOpcion
              etiqueta="Todos los pensums"
              icono={BooksIcon}
              activa={todosActivos}
              disabled={disabled}
              onPress={() => onChange([])}
            />

            <View style={estilos.separador} />

            {grupos.map((grupo) => (
              <View key={grupo.carreraId} style={estilos.grupo}>
                {mostrarEncabezadoGrupo ? (
                  <ThemedText variant="caption" tone="secondary">
                    {grupo.carreraNombre}
                  </ThemedText>
                ) : null}
                <View style={estilos.opciones}>
                  {grupo.pensums.map((pensum) => (
                    <FilaOpcion
                      key={pensum.id}
                      etiqueta={pensum.nombre}
                      detalle={pensum.codigo}
                      icono={GraduationCapIcon}
                      activa={seleccionados.includes(pensum.id)}
                      disabled={disabled}
                      onPress={() => alternarPensum(pensum.id)}
                    />
                  ))}
                </View>
              </View>
            ))}

            <ThemedText variant="caption" tone="secondary" style={estilos.nota}>
              Sin pensum seleccionado, se incluye a todos los planes del alcance
              elegido.
            </ThemedText>

            <ThemedButton title="Listo" disabled={disabled} onPress={cerrar} />
          </View>
        )}
      </HojaInferior>
    </View>
  );
}

function FilaOpcion({
  etiqueta,
  detalle,
  icono: Icono,
  activa,
  disabled,
  onPress,
}: {
  etiqueta: string;
  detalle?: string;
  icono: typeof GraduationCapIcon;
  activa: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={detalle ? `${etiqueta} (${detalle})` : etiqueta}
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
      <View style={estilos.textos}>
        <ThemedText
          variant="bodySm"
          weight={activa ? 'semibold' : 'medium'}
          numberOfLines={2}
          style={[estilos.etiqueta, activa && estilos.etiquetaActiva]}>
          {etiqueta}
        </ThemedText>
        {detalle ? (
          <ThemedText variant="caption" tone="secondary">
            {detalle}
          </ThemedText>
        ) : null}
      </View>
      <View style={[estilos.marca, activa && estilos.marcaActiva]}>
        {activa ? (
          <CheckIcon size={14} color={colors.brand.onPrimary} weight="bold" />
        ) : null}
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
  grupo: {
    gap: spacing.xs,
  },
  opciones: {
    gap: spacing.xs,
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
  textos: {
    flex: 1,
    gap: 1,
  },
  etiqueta: {
    flexShrink: 1,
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
