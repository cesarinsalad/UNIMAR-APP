import { useMemo, useRef, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { CaretLeftIcon, CaretRightIcon, PlusIcon, XIcon } from 'phosphor-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import {
  agruparPorDia,
  claveDia,
  desdeClave,
  indiceDeMes,
  matrizMes,
  rangoMeses,
  ventanaMes,
  type GrupoDia,
  type MesCalendario,
} from '@/features/calendario/calendario-calculo';
import {
  contarDiasPorTipo,
  filtrarGruposPorTipo,
  puntosPorDia,
} from '@/features/calendario/colores-evento';
import { aplanarPaginas } from '@/shared/lib/paginar';
import { useAgenda } from '@/features/calendario/hooks/useAgenda';
import { EventosDelDia } from '@/features/calendario/components/EventosDelDia';
import { FiltroTiposCalendario } from '@/features/calendario/components/FiltroTiposCalendario';
import {
  PaginadorMeses,
  type PaginadorMesesHandle,
} from '@/features/calendario/components/PaginadorMeses';
import { HojaEvento } from '@/features/calendario/components/HojaEvento';
import {
  SkeletonListaProximos,
  SkeletonProximoEvento,
} from '@/features/calendario/components/SkeletonProximoEvento';
import { TarjetaProximoEvento } from '@/features/calendario/components/TarjetaProximoEvento';
import { colors, layout, radius, spacing, type TipoEventoCalendario } from '@/shared/ui';
import { CURVA_SALIDA, MOVIMIENTO } from '@/shared/ui/movimiento';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import {
  Card,
  EmptyState,
  EstadoCentrado,
  HeaderTab,
  PALETA_CALENDARIO_UNIMAR,
  PressableScale,
  SectionHeader,
  SkeletonGroup,
  ThemedButton,
  ThemedText,
} from '@/shared/ui';

/** Rango del pager de meses: seis años atrás y seis adelante del mes actual. */
const MESES_ATRAS = 72;
const MESES_ADELANTE = 72;

/**
 * Tab Agenda con la voz del calendario académico institucional: header de
 * impacto (badge azul del número de mes + nombre en mayúsculas), cápsula
 * gris del membrete semanal y grid infográfico donde el DATO vive en PUNTOS
 * de color (uno por naturaleza presente: institucional/campus/decanato/
 * feriado/personal — clasificación visual en colores-evento.ts) y la ACCIÓN
 * en el anillo de selección. Agenda opt-in: tus PERSONAL + los OFICIALES
 * que agregaste desde la pantalla de eventos + INSTITUCIONAL/FERIADO.
 */
export default function CalendarioScreen() {
  const insets = useSafeAreaInsets();
  const reducido = useMovimientoReducido();
  const hoy = useMemo(() => new Date(), []);
  const [posicion, setPosicion] = useState<[number, number]>([hoy.getFullYear(), hoy.getMonth()]);
  const [diaSeleccionado, setDiaSeleccionado] = useState<string | null>(null);
  const [tipoDestacado, setTipoDestacado] = useState<TipoEventoCalendario | null>(null);
  /** Evento de la hoja inferior: null = cerrada. El id persiste durante la
   *  animación de salida (onDismiss→aquí) para que la hoja no parpadee. */
  const [eventoIdHoja, setEventoIdHoja] = useState<string | null>(null);

  const pagerRef = useRef<PaginadorMesesHandle>(null);
  /**
   * Día tocado en un mes vecino: la selección se aplica cuando el pager
   * asienta el mes destino (no en el camino).
   */
  const seleccionPendiente = useRef<string | null>(null);
  /** Índice destino de un salto en curso: dos flechas rápidas suman, no compiten. */
  const indiceObjetivo = useRef<number | null>(null);

  /** El rango se calcula UNA vez: cambiar de mes no debe remontar el pager. */
  const meses = useMemo(
    () =>
      rangoMeses(
        { year: hoy.getFullYear(), mesLocal: hoy.getMonth() },
        MESES_ATRAS,
        MESES_ADELANTE,
      ),
    [hoy],
  );
  const indiceInicial = useMemo(
    () => Math.max(0, indiceDeMes(meses, hoy.getFullYear(), hoy.getMonth())),
    [meses, hoy],
  );
  const indiceActual = Math.max(0, indiceDeMes(meses, posicion[0], posicion[1]));

  const ventana = useMemo(() => ventanaMes(posicion[0], posicion[1]), [posicion]);
  const agenda = useAgenda({ desde: ventana.desde, hasta: ventana.hasta, clave: ventana.clave });

  const matriz = useMemo(() => matrizMes(posicion[0], posicion[1], hoy), [posicion, hoy]);

  const eventosMes = aplanarPaginas(agenda.data?.pages);
  const grupos = useMemo(() => agruparPorDia(eventosMes), [eventosMes]);

  // Puntos del mes visible: alimentan el contador del filtro de tipos. Cada
  // hoja del pager calcula los suyos con la misma query cacheada por mes.
  const puntos = useMemo(() => puntosPorDia(grupos), [grupos]);

  const proximos = useMemo(() => {
    const claveHoy = claveDia(hoy);
    return grupos.filter((g) => g.clave >= claveHoy);
  }, [grupos, hoy]);

  const diasCoincidentes = useMemo(
    () => (tipoDestacado ? contarDiasPorTipo(puntos, tipoDestacado) : 0),
    [puntos, tipoDestacado],
  );

  const proximosFiltrados = useMemo(
    () => filtrarGruposPorTipo(proximos, tipoDestacado),
    [proximos, tipoDestacado],
  );

  // Selección por defecto: hoy si está en este mes, si no el primer día.
  const seleccion = diaSeleccionado ?? diaInicialDeMatriz(matriz, hoy);

  function navegar(delta: -1 | 1) {
    const base = indiceObjetivo.current ?? indiceActual;
    const destino = base + delta;
    if (destino < 0 || destino >= meses.length) return; // borde del rango
    seleccionPendiente.current = null;
    // Las flechas pasan página con la misma animación que el dedo; si el
    // pager aún no está medido (primer frame), el estado es la verdad.
    if (pagerRef.current?.irAIndice(destino)) {
      indiceObjetivo.current = destino;
      return;
    }
    const mes = meses[destino];
    if (!mes) return;
    setPosicion([mes.year, mes.mesLocal]);
    setDiaSeleccionado(null);
  }

  /** El pager asentó un mes: la pantalla entera sigue a la página visible. */
  function cambiarMes(mes: MesCalendario) {
    indiceObjetivo.current = null;
    setPosicion([mes.year, mes.mesLocal]);
    const pendiente = seleccionPendiente.current;
    if (!pendiente) {
      setDiaSeleccionado(null);
      return;
    }
    const fecha = desdeClave(pendiente);
    if (fecha.getFullYear() === mes.year && fecha.getMonth() === mes.mesLocal) {
      setDiaSeleccionado(pendiente);
      seleccionPendiente.current = null;
    }
  }

  /**
   * Tocar un celda: del mes mostrado → selección directa; de otro mes →
   * viaja a esa página del pager y deja el día seleccionado al asentar (la
   * agenda de ese mes ya viene precargada por la hoja).
   */
  function seleccionar(clave: string) {
    const fecha = desdeClave(clave);
    if (fecha.getFullYear() === posicion[0] && fecha.getMonth() === posicion[1]) {
      setDiaSeleccionado(clave);
      return;
    }
    const indice = indiceDeMes(meses, fecha.getFullYear(), fecha.getMonth());
    if (indice < 0) return; // borde del rango del pager
    seleccionPendiente.current = clave;
    if (pagerRef.current?.irAIndice(indice)) {
      indiceObjetivo.current = indice;
      return;
    }
    seleccionPendiente.current = null;
    setPosicion([fecha.getFullYear(), fecha.getMonth()]);
    setDiaSeleccionado(clave);
  }

  return (
    // View plano (no SafeAreaView): el inset superior es de la
    // BarraInstitucional fuera del Stack — SafeAreaView lo duplicaría
    // como franja canvas fija bajo la barra azul. El inferior se suma
    // manual al scroll como en el resto de las tabs.
    <View style={estilos.safe}>
      <ScrollView
        contentContainerStyle={[
          estilos.scroll,
          {
            paddingTop: spacing.lg,
            paddingBottom: insets.bottom + layout.bottomTabInset + spacing.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={agenda.isRefetching}
            onRefresh={() => {
              void agenda.refetch();
            }}
            colors={[colors.brand.primary]}
            tintColor={colors.brand.primary}
          />
        }>
        <HeaderTab
          titulo="Agenda"
        />

        <View style={estilos.cabeceraMes}>
          <View style={estilos.identidadMes}>
            <View style={estilos.badgeMes}>
              <ThemedText variant="subtitle" weight="semibold" style={estilos.textoBadgeMes}>
                {String(posicion[1] + 1).padStart(2, '0')}
              </ThemedText>
            </View>
            <View>
              <ThemedText variant="title" weight="semibold" style={estilos.nombreMes}>
                {nombreMes(posicion[0], posicion[1])}
              </ThemedText>
              <ThemedText variant="caption" tone="secondary">
                {posicion[0]}
              </ThemedText>
            </View>
          </View>
          <View style={estilos.navegacionMes}>
            <View style={estilos.flechasMes}>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Mes anterior"
                hitSlop={12}
                onPress={() => navegar(-1)}>
                <CaretLeftIcon size={22} color={colors.brand.primary} />
              </PressableScale>
              <PressableScale
                accessibilityRole="button"
                accessibilityLabel="Siguiente mes"
                hitSlop={12}
                onPress={() => navegar(1)}>
                <CaretRightIcon size={22} color={colors.brand.primary} />
              </PressableScale>
            </View>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Agregar evento personal"
              hitSlop={6}
              style={estilos.botonCrear}
              onPress={() => router.push('/eventos/nuevo')}>
              <PlusIcon size={18} color={colors.brand.primary} weight="bold" />
            </PressableScale>
          </View>
        </View>

        <Card style={estilos.tarjetaCalendario} paddingV="md">
          <PaginadorMeses
            ref={pagerRef}
            meses={meses}
            indiceInicial={indiceInicial}
            indiceActual={indiceActual}
            seleccion={seleccion}
            tipoDestacado={tipoDestacado}
            hoy={hoy}
            onCambiarMes={cambiarMes}
            onSeleccionar={seleccionar}
            onInicioArrastre={() => {
              // Un gesto manual cancela el salto pendiente de un toque.
              seleccionPendiente.current = null;
              indiceObjetivo.current = null;
            }}
          />
          <FiltroTiposCalendario
            seleccionado={tipoDestacado}
            diasCoincidentes={diasCoincidentes}
            onCambiar={setTipoDestacado}
          />
        </Card>

      <Animated.View
        key={seleccion}
        entering={
          reducido
            ? undefined
            : FadeIn.duration(MOVIMIENTO.seleccion).easing(CURVA_SALIDA)
        }
        style={estilos.seccionDia}>
        <View style={estilos.cabeceraDia}>
          <View style={estilos.marcoDia}>
            <ThemedText
              variant="subtitle"
              weight="semibold"
              accessibilityLabel={`Día ${desdeClave(seleccion).getDate()} de ${mesYAno(seleccion).toLowerCase()}`}
              style={estilos.numeroDia}>
              {String(desdeClave(seleccion).getDate()).padStart(2, '0')}
            </ThemedText>
          </View>
          <View style={estilos.identidadDia}>
            <ThemedText
              variant="subtitle"
              weight="semibold"
              accessibilityRole="header"
              style={estilos.nombreDia}>
              {nombreDiaSemana(seleccion)}
            </ThemedText>
            <ThemedText variant="caption" tone="secondary">
              {mesYAno(seleccion)}
            </ThemedText>
          </View>
          {seleccion === claveDia(hoy) ? (
            <View style={estilos.pillHoy}>
              <ThemedText variant="caption" weight="semibold" style={estilos.pillHoyTexto}>
                HOY
              </ThemedText>
            </View>
          ) : null}
        </View>
        <EventosDelDia
          eventos={eventosDelDia(grupos, seleccion)}
          onPresionar={(evento) => setEventoIdHoja(evento.id)}
        />
      </Animated.View>

        <SectionHeader
          title="Próximos eventos"
          action={
            <PressableScale
              accessibilityRole="link"
              accessibilityLabel="Explorar eventos del campus"
              hitSlop={12}
              onPress={() => router.push('/eventos/listado')}>
              <ThemedText variant="bodySm" weight="semibold" style={estilos.enlaceSeccion}>
                Explorar campus
              </ThemedText>
            </PressableScale>
          }
          style={estilos.seccionProximos}
        />
        {tipoDestacado !== null ? (
          <View style={estilos.filaChipFiltro}>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel={`Quitar filtro ${PALETA_CALENDARIO_UNIMAR[tipoDestacado].nombre}`}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              onPress={() => setTipoDestacado(null)}
              style={[
                estilos.chipFiltroProximos,
                {
                  backgroundColor: PALETA_CALENDARIO_UNIMAR[tipoDestacado].bgResaltado,
                  borderColor: PALETA_CALENDARIO_UNIMAR[tipoDestacado].color,
                },
              ]}>
              <View
                style={[
                  estilos.puntoFiltroProximos,
                  { backgroundColor: PALETA_CALENDARIO_UNIMAR[tipoDestacado].color },
                ]}
              />
              <ThemedText
                variant="caption"
                weight="semibold"
                style={{ color: PALETA_CALENDARIO_UNIMAR[tipoDestacado].textoResaltado }}>
                {`Filtrado: ${PALETA_CALENDARIO_UNIMAR[tipoDestacado].nombre}`}
              </ThemedText>
              <XIcon
                size={12}
                color={PALETA_CALENDARIO_UNIMAR[tipoDestacado].textoResaltado}
                weight="bold"
              />
            </PressableScale>
          </View>
        ) : null}
        {agenda.isPending ? (
          <SkeletonListaProximos filas={3} style={estilos.listaProximos} />
        ) : agenda.isError && !agenda.data ? (
          <EstadoCentrado gap>
            <ThemedText tone="secondary">No se pudo cargar la agenda.</ThemedText>
            <ThemedButton
              title="Reintentar"
              variant="tonal"
              size="sm"
              onPress={() => void agenda.refetch()}
            />
          </EstadoCentrado>
        ) : proximosFiltrados.length > 0 ? (
          <View style={estilos.listaProximos}>
            {proximosFiltrados.map((grupo: GrupoDia) =>
              grupo.eventos.map((evento) => (
                <TarjetaProximoEvento
                  key={evento.id}
                  evento={evento}
                  onPresionar={(e) => setEventoIdHoja(e.id)}
                />
              )),
            )}
          </View>
        ) : tipoDestacado !== null ? (
          <EmptyState
            title="Sin próximos eventos"
            message={`No hay próximos eventos de tipo ${PALETA_CALENDARIO_UNIMAR[tipoDestacado].nombre} en este mes.`}
            action={
              <ThemedButton
                title="Ver todos"
                variant="tonal"
                size="sm"
                onPress={() => setTipoDestacado(null)}
              />
            }
          />
        ) : (
          <EmptyState
            title="Sin próximos eventos"
            message="Tus eventos personales, los oficiales que agregues y las fechas institucionales aparecerán aquí."
          />
        )}

        {agenda.isFetchingNextPage ? (
          <SkeletonGroup label="Cargando más eventos" style={estilos.pie}>
            <SkeletonProximoEvento compacta />
          </SkeletonGroup>
        ) : null}
      </ScrollView>

      {/* Hoja de detalle fuera del scroll: portal del modal provider. */}
      <HojaEvento eventoId={eventoIdHoja} onCerrar={() => setEventoIdHoja(null)} />
    </View>
  );
}

/** Nombre del mes es-VE para el rótulo en mayúsculas del header. */
function nombreMes(year: number, mesLocal: number): string {
  return new Date(year, mesLocal, 1)
    .toLocaleDateString('es-VE', { month: 'long' })
    .toUpperCase();
}

/** Día de la semana es-VE en Title Case para subordinar el día al mes. */
function nombreDiaSemana(clave: string): string {
  const dia = desdeClave(clave).toLocaleDateString('es-VE', { weekday: 'long' });
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}`;
}

/** "Noviembre de 2026": caption del header del día — el espejo del caption
 *  de año que acompaña al nombre del mes. */
function mesYAno(clave: string): string {
  const fecha = desdeClave(clave);
  const mes = fecha.toLocaleDateString('es-VE', { month: 'long' });
  return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} de ${fecha.getFullYear()}`;
}

/** Hoy si está en la matriz visible; si no, el primer día del mes. */
function diaInicialDeMatriz(
  matriz: ReturnType<typeof matrizMes>,
  _hoy: Date,
): string {
  const planas = matriz.flat();
  const deHoy = planas.find((c) => c.esHoy);
  return (deHoy ?? planas.find((c) => c.delMes) ?? planas[0])!.clave;
}

function eventosDelDia(grupos: GrupoDia[], clave: string) {
  return grupos.find((g) => g.clave === clave)?.eventos ?? [];
}

const estilos = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg.canvas,
  },
  scroll: {
    paddingVertical: spacing.lg,
    paddingHorizontal: layout.screenPadding,
  },
  cabeceraMes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    // Respiro entre el "Agenda" del HeaderTab y la fila del mes: sin él
    // el headline y el badge quedan amontonados.
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  identidadMes: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  badgeMes: {
    width: 44,
    height: 44,
    borderRadius: radius.button,
    backgroundColor: colors.brand.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoBadgeMes: {
    color: colors.text.onPrimary,
  },
  nombreMes: {
    color: colors.brand.primary,
    letterSpacing: 0.5,
  },
  navegacionMes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  flechasMes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  botonCrear: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tarjetaCalendario: {
    gap: spacing.xs,
  },
  seccionProximos: {
    marginTop: spacing.xl,
  },
  filaChipFiltro: {
    flexDirection: 'row',
    marginTop: spacing.sm,
  },
  chipFiltroProximos: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  puntoFiltroProximos: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  enlaceSeccion: {
    color: colors.brand.primary,
  },
  listaProximos: {
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  seccionDia: {
    marginTop: spacing.lg,
  },
  /** Header de identidad del día (subsección): marco cuadrado curvo con
   *  surfaceBlue + día de semana en Title Case subtitle para subordinarlo al mes. */
  cabeceraDia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  marcoDia: {
    width: 42,
    height: 42,
    borderRadius: radius.button,
    borderWidth: 1.5,
    borderColor: colors.brand.primary,
    backgroundColor: colors.brand.surfaceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numeroDia: {
    color: colors.brand.primary,
  },
  identidadDia: {
    flex: 1,
  },
  nombreDia: {
    color: colors.text.primary,
  },
  pillHoy: {
    backgroundColor: colors.brand.surfaceBlue,
    borderRadius: radius.pill,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  pillHoyTexto: {
    color: colors.brand.primary,
    letterSpacing: 0.8,
  },
  footer: {
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  pie: {
    paddingVertical: spacing.lg,
  },
});
