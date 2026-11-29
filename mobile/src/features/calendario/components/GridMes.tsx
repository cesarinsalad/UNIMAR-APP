import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { MOVIMIENTO } from '@/shared/ui/movimiento';
import {
  PALETA_CALENDARIO_UNIMAR,
  colors,
  radius,
  spacing,
  type TipoEventoCalendario,
} from '@/shared/ui/theme';
import { ThemedText } from '@/shared/ui/ThemedText';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import { type CeldaDia, type InfoDia, desdeClave } from '../calendario-calculo';

const DIAS_SEMANA = ['LUN', 'MAR', 'MIE', 'JUE', 'VIE', 'SAB', 'DOM'];

/** Re-export del contrato del grid (definido en el cálculo puro). */
export type { InfoDia };

interface Props {
  semanas: CeldaDia[][];
  /** Info por día: los tipos presentes (un punto de color por tipo). */
  puntos: ReadonlyMap<string, InfoDia>;
  seleccionado: string | null;
  /** Tipo activo en el filtro visual ("spotlight"); null = vista general. */
  tipoDestacado?: TipoEventoCalendario | null;
  onSeleccionar: (clave: string) => void;
}

/** Grid mensual de celdas (FlexWrap de 7 columnas), lunes primero. */
export function GridMes({
  semanas,
  puntos,
  seleccionado,
  tipoDestacado = null,
  onSeleccionar,
}: Props) {
  const reducido = useMovimientoReducido();

  return (
    <View>
      <View style={estilos.capsulaSemana}>
        {DIAS_SEMANA.map((letra) => (
          <View key={letra} style={estilos.celdaSemana}>
            <ThemedText variant="caption" weight="semibold" style={estilos.etiquetaSemana}>
              {letra}
            </ThemedText>
          </View>
        ))}
      </View>
      <View style={estilos.semanas}>
        {semanas.map((semana, indice) => (
          <View key={`semana-${indice}`} style={estilos.fila}>
            {semana.map((celda) => (
              <Celda
                key={celda.clave}
                celda={celda}
                puntos={puntos}
                seleccionado={seleccionado}
                tipoDestacado={tipoDestacado}
                onSeleccionar={onSeleccionar}
                reducido={reducido}
              />
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

/** "14 de octubre de 2026" (+ ", hoy" / ", 2 eventos" / tipos / ", resaltado") para VoiceOver. */
function etiquetaDia(
  celda: CeldaDia,
  info: InfoDia | undefined,
  coincideFiltro = false,
): string {
  const fecha = desdeClave(celda.clave).toLocaleDateString('es-VE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const partes = [fecha];
  if (celda.esHoy) partes.push('hoy');
  if (info) {
    partes.push(info.cantidad === 1 ? '1 evento' : `${info.cantidad} eventos`);
    if (info.tipos.length > 0) partes.push(nombresTipos(info.tipos));
  }
  if (coincideFiltro) partes.push('resaltado');
  return partes.join(', ');
}

/** "institucional y personal" / "campus, decanato y personal". */
function nombresTipos(tipos: TipoEventoCalendario[]): string {
  const nombres = tipos.map((t) => PALETA_CALENDARIO_UNIMAR[t].nombre.toLowerCase());
  if (nombres.length <= 2) return nombres.join(' y ');
  return `${nombres.slice(0, -1).join(', ')} y ${nombres[nombres.length - 1]}`;
}

function Celda({
  celda,
  puntos,
  seleccionado,
  tipoDestacado,
  onSeleccionar,
  reducido,
}: {
  celda: CeldaDia;
  puntos: ReadonlyMap<string, InfoDia>;
  seleccionado: string | null;
  tipoDestacado: TipoEventoCalendario | null;
  onSeleccionar: (clave: string) => void;
  reducido: boolean;
}) {
  const esSeleccionado = celda.clave === seleccionado;
  const info = puntos.get(celda.clave);
  // Semántica de la celda: el círculo es el HALO del dígito (base blanca,
  // tinte de "hoy", relleno AA+ del filtro activo y borde de selección
  // comparten esa misma forma) y los tipos hablan por PUNTOS en la banda
  // inferior de la celda — FUERA de la circunferencia. Los días de otro mes
  // son tocables igual (saltan a su mes) y no muestran puntos ni resaltado
  // porque la agenda solo trae datos del mes mostrado.
  const atenuado = !celda.delMes;
  const filtroActivo = tipoDestacado != null;
  const coincideFiltro =
    filtroActivo && !atenuado && (info?.tipos.includes(tipoDestacado) ?? false);
  const paletaFiltro = tipoDestacado ? PALETA_CALENDARIO_UNIMAR[tipoDestacado] : null;

  let fondoEstilo: { backgroundColor: string } | null = null;
  if (coincideFiltro && paletaFiltro) {
    fondoEstilo = { backgroundColor: paletaFiltro.bgResaltado };
  } else if (celda.esHoy) {
    fondoEstilo = {
      backgroundColor: filtroActivo ? colors.bg.sunken : colors.brand.surfaceBlue,
    };
  }

  let colorTexto: string = colors.text.primary;
  let pesoTexto: 'regular' | 'medium' | 'bold' = 'bold';
  if (atenuado) {
    colorTexto = colors.border.strong;
    pesoTexto = 'regular';
  } else if (coincideFiltro && paletaFiltro) {
    colorTexto = paletaFiltro.textoResaltado;
    pesoTexto = 'bold';
  } else if (filtroActivo) {
    if (esSeleccionado) {
      colorTexto = colors.text.primary;
      pesoTexto = 'bold';
    } else if (celda.esHoy) {
      colorTexto = colors.text.secondary;
      pesoTexto = 'bold';
    } else {
      colorTexto = colors.text.placeholder;
      pesoTexto = 'medium';
    }
  } else if (celda.esHoy) {
    colorTexto = colors.brand.primary;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: esSeleccionado }}
      accessibilityLabel={etiquetaDia(celda, info, coincideFiltro)}
      style={({ pressed }) => [
        estilos.celda,
        pressed && estilos.celdaPresionada,
      ]}
      onPress={() => onSeleccionar(celda.clave)}>
      {/* Círculo-halo del dígito: la selección es el BORDE del propio
          círculo. El borde existe siempre (transparente) para que cambiar
          de día solo cruce el color, sin mover el dígito ni el layout. */}
      <Animated.View
        style={[
          estilos.circulo,
          fondoEstilo,
          !reducido && estilos.transicionSeleccion,
          esSeleccionado && estilos.bordeSeleccion,
        ]}>
        <ThemedText
          variant="body"
          // Cifras del mes en bold por defecto (el estatus lo cargan los puntos
          // de color debajo); con filtro activo, los días coincidentes destacan
          // con tinte + bold y los no coincidentes retroceden a medium/placeholder.
          weight={pesoTexto}
          style={[{ color: colorTexto }, atenuado && filtroActivo && estilos.textoAtenuadoFiltro]}>
          {String(celda.dia).padStart(2, '0')}
        </ThemedText>
      </Animated.View>
      {/* Puntos en la banda inferior de la celda, por fuera del halo —
          como hijos del Pressable (no del círculo) no los recorta el radio.
          Se mantiene el contenedor siempre montado para igualar alturas. */}
      <View style={estilos.filaPuntos} pointerEvents="none">
        {!atenuado
          ? (info?.tipos ?? []).map((tipo) => (
              <View
                key={tipo}
                style={[
                  estilos.punto,
                  { backgroundColor: PALETA_CALENDARIO_UNIMAR[tipo].color },
                  filtroActivo && tipo !== tipoDestacado && estilos.puntoAtenuado,
                ]}
              />
            ))
          : null}
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  semanas: {
    gap: 3,
  },
  fila: {
    flexDirection: 'row',
  },
  // Cápsula gris muy suave que corona el mes: el membrete de la semana.
  capsulaSemana: {
    flexDirection: 'row',
    backgroundColor: colors.bg.sunken,
    borderRadius: radius.pill,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  celda: {
    flex: 1,
    marginHorizontal: 2,
    paddingVertical: 2,
  },
  celdaPresionada: {
    opacity: 0.7,
  },
  // Celdas del membrete: mismas 7 columnas (flex igual al grid) sin altura
  // cuadrada — la cápsula manda en la altura, las letras quedan centradas
  // sobre las columna de cifras de abajo.
  celdaSemana: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // El círculo es el HALO del dígito (~88% de la celda, cuadrado por
  // aspectRatio → circunferencia perfecta): base blanca real, tinte de
  // "hoy" y borde de selección comparten esta misma forma. Abraza al
  // dígito con aire, sin amontonarlo.
  circulo: {
    width: '88%',
    aspectRatio: 1,
    alignSelf: 'center',
    // En flujo normal sobre la banda de puntos (marginTop: 5 debajo):
    // conserva el tamaño del halo y evita que el anillo de selección se
    // traslape con los indicadores.
    alignItems: 'center',
    justifyContent: 'center',
    // BASE BLANCA real (no transparente): invisible sobre el card blanco,
    // pero Android solo dibuja el borde del círculo POR LA RUTA REDONDEADA
    // cuando la vista tiene (o tuvo) un color de fondo — sin drawable,
    // border + radio máximo dibuja el contorno CUADRADO (verificado en el
    // dispositivo). La base garantiza el drawable y el borde circular.
    backgroundColor: colors.bg.surface,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  transicionSeleccion: {
    transitionProperty: 'background-color, border-color',
    transitionDuration: `${MOVIMIENTO.seleccion}ms`,
    transitionTimingFunction: 'ease-out',
  },
  etiquetaSemana: {
    color: colors.text.primary,
    letterSpacing: 0.5,
  },
  // La selección es el borde del propio círculo (un solo elemento, sin
  // capas que alinear): día normal seleccionado → halo blanco con borde
  // azul; "hoy" seleccionado → tinte + borde en el mismo bloque. Si el
  // borde cuadrado reapareciera, el fallback documentado es el overlay
  // dedicado (probadamente redondo).
  bordeSeleccion: {
    borderColor: colors.brand.primary,
  },
  // Puntos en la banda inferior de la celda en flujo normal — FUERA de la
  // circunferencia del halo (hijos del Pressable, sin clip): marginTop: 5
  // separa el trazo del anillo de selección de los puntos, mientras que
  // paddingVertical: 2 en celda + semanas.gap: 3 dejan 7px hasta la fila
  // de abajo (5px dentro del día < 7px entre semanas).
  filaPuntos: {
    height: 4,
    marginTop: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  textoAtenuadoFiltro: {
    opacity: 0.6,
  },
  // Punto de naturaleza del evento: 4px redondo en el color de la paleta
  // (5 colores = 28px, caben holgado en el ancho completo de la banda).
  punto: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  puntoAtenuado: {
    opacity: 0.25,
  },
});
