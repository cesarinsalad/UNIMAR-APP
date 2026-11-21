import { useMemo, useState, type ComponentType } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  AirplaneTiltIcon,
  BooksIcon,
  BrainIcon,
  BriefcaseIcon,
  BroadcastIcon,
  CalculatorIcon,
  ChalkboardTeacherIcon,
  CheckIcon,
  CpuIcon,
  FactoryIcon,
  GraduationCapIcon,
  PenNibIcon,
  ScalesIcon,
  TranslateIcon,
} from 'phosphor-react-native';

import { HojaInferior } from '@/shared/ui/HojaInferior';
import { SelectTrigger } from '@/shared/ui/Select';
import { ThemedButton } from '@/shared/ui/ThemedButton';
import { ThemedText } from '@/shared/ui/ThemedText';
import { colors, radius, spacing } from '@/shared/ui/theme';

export interface CarreraAudiencia {
  id: number;
  decanatoId: number;
  nombre: string;
}

type IconoCarrera = ComponentType<{
  size?: number;
  color?: string;
  weight?: 'regular' | 'fill' | 'duotone';
}>;

function normalizar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLocaleLowerCase('es');
}

/**
 * Icono representativo de cada carrera según su nombre, con fallback genérico
 * a birrete para carreras nuevas o no catalogadas.
 */
export function iconoDeCarrera(nombre: string): IconoCarrera {
  const clave = normalizar(nombre);
  if (clave.includes('diseno') || clave.includes('artes')) return PenNibIcon;
  if (clave.includes('idioma')) return TranslateIcon;
  if (clave.includes('psicolog')) return BrainIcon;
  if (clave.includes('educacion')) return ChalkboardTeacherIcon;
  if (clave.includes('comunicacion')) return BroadcastIcon;
  if (clave.includes('turismo')) return AirplaneTiltIcon;
  if (clave.includes('derecho')) return ScalesIcon;
  if (clave.includes('administracion')) return BriefcaseIcon;
  if (clave.includes('contaduria') || clave.includes('contabilidad')) return CalculatorIcon;
  if (
    clave.includes('sistemas') ||
    clave.includes('informatica') ||
    clave.includes('computacion')
  ) {
    return CpuIcon;
  }
  if (clave.includes('industrial')) return FactoryIcon;
  return GraduationCapIcon;
}

interface Props {
  /** IDs de carreras elegidas; `[]` = todas las carreras de los decanatos activos. */
  seleccionadas: readonly number[];
  carrerasDisponibles: readonly CarreraAudiencia[];
  decanatos?: readonly { id: number; nombre: string }[];
  onChange: (seleccion: number[]) => void;
  disabled?: boolean;
  descripcion?: string;
}

/**
 * Selector multi-selección para el Nivel 2 de segmentación (Carreras).
 * Misma piel visual que `SelectorAudiencia` (SelectTrigger + HojaInferior).
 * Lista vacía `[]` significa "Todas las carreras" de los decanatos elegidos.
 */
export function SelectorCarreras({
  seleccionadas,
  carrerasDisponibles,
  decanatos = [],
  onChange,
  disabled = false,
  descripcion = 'Opcional · elige carreras específicas o deja todas las del decanato.',
}: Props) {
  const [abierto, setAbierto] = useState(false);

  const todasActivas = seleccionadas.length === 0;

  const grupos = useMemo(() => {
    const nombresDecanato = new Map(decanatos.map((d) => [d.id, d.nombre]));
    const porDecanato = new Map<number, CarreraAudiencia[]>();
    for (const carrera of carrerasDisponibles) {
      const lista = porDecanato.get(carrera.decanatoId) ?? [];
      lista.push(carrera);
      porDecanato.set(carrera.decanatoId, lista);
    }
    return [...porDecanato.entries()].map(([decanatoId, lista]) => ({
      decanatoId,
      decanatoNombre: nombresDecanato.get(decanatoId) ?? `Decanato ${decanatoId}`,
      carreras: lista,
    }));
  }, [carrerasDisponibles, decanatos]);

  function nombreDe(id: number): string {
    return carrerasDisponibles.find((c) => c.id === id)?.nombre ?? `Carrera ${id}`;
  }

  const primero = seleccionadas[0];
  const resumen = todasActivas
    ? 'Todas las carreras'
    : seleccionadas.length === 1
      ? nombreDe(primero ?? 0)
      : `${seleccionadas.length} carreras`;

  function alternarCarrera(id: number) {
    const siguiente = seleccionadas.includes(id)
      ? seleccionadas.filter((carreraId) => carreraId !== id)
      : [...seleccionadas, id];
    onChange(siguiente);
  }

  const mostrarEncabezadoGrupo = grupos.length > 1;

  return (
    <View style={estilos.contenedor}>
      <SelectTrigger
        etiqueta={resumen}
        placeholder={todasActivas}
        disabled={disabled}
        onPress={() => setAbierto(true)}
        accessibilityLabel={`Carreras: ${resumen}`}
      />
      {seleccionadas.length > 1 ? (
        <ThemedText variant="caption" tone="secondary">
          {seleccionadas.map(nombreDe).join(' · ')}
        </ThemedText>
      ) : null}

      <HojaInferior abierto={abierto} onCerrar={() => setAbierto(false)}>
        {({ cerrar }) => (
          <View style={estilos.hoja}>
            <View style={estilos.cabeceraHoja}>
              <ThemedText variant="subtitle" weight="semibold">
                Carreras
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {descripcion}
              </ThemedText>
            </View>

            <FilaOpcion
              etiqueta="Todas las carreras"
              icono={BooksIcon}
              activa={todasActivas}
              disabled={disabled}
              onPress={() => onChange([])}
            />

            <View style={estilos.separador} />

            {grupos.map((grupo) => (
              <View key={grupo.decanatoId} style={estilos.grupo}>
                {mostrarEncabezadoGrupo ? (
                  <ThemedText variant="caption" tone="secondary">
                    {grupo.decanatoNombre}
                  </ThemedText>
                ) : null}
                <View style={estilos.opciones}>
                  {grupo.carreras.map((carrera) => (
                    <FilaOpcion
                      key={carrera.id}
                      etiqueta={carrera.nombre}
                      icono={iconoDeCarrera(carrera.nombre)}
                      activa={seleccionadas.includes(carrera.id)}
                      disabled={disabled}
                      onPress={() => alternarCarrera(carrera.id)}
                    />
                  ))}
                </View>
              </View>
            ))}

            <ThemedText variant="caption" tone="secondary" style={estilos.nota}>
              Sin carreras seleccionadas, se incluye a toda la población del decanato.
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
  icono: Icono,
  activa,
  disabled,
  onPress,
}: {
  etiqueta: string;
  icono: IconoCarrera;
  activa: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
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
