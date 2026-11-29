import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Platform,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

import { aplanarPaginas } from '@/shared/lib/paginar';
import type { TipoEventoCalendario } from '@/shared/ui';
import { useMovimientoReducido } from '@/shared/ui/useMovimientoReducido';
import {
  agruparPorDia,
  matrizMes,
  ventanaMes,
  type MesCalendario,
} from '../calendario-calculo';
import { puntosPorDia } from '../colores-evento';
import { useAgenda } from '../hooks/useAgenda';
import { GridMes } from './GridMes';

/** Silencio tras el último evento de scroll para dar el mes por asentado en web. */
const ESPERA_ASENTAR_WEB_MS = 120;
/**
 * Watchdog nativo: se rearma con cada evento de scroll y solo dispara cuando el
 * pager lleva este tiempo en silencio. Cubre un `onMomentumScrollEnd` perdido
 * (un gesto interrumpido puede no emitirlo). Nunca corre con el dedo apoyado.
 */
const ESPERA_ASENTAR_NATIVO_MS = 240;
/**
 * Suelta sin fling (el snap ya cayó en la página): se asienta casi enseguida.
 * Si arranca momentum, el watchdog largo toma el control.
 */
const ESPERA_ASENTAR_AL_SOLTAR_MS = 90;

export interface PaginadorMesesHandle {
  /** Viaja a un mes del rango. Devuelve false si el pager aún no está medido. */
  irAIndice: (indice: number, opciones?: { animated?: boolean }) => boolean;
}

export interface PaginadorMesesProps {
  meses: readonly MesCalendario[];
  /** Índice del mes de hoy en `meses` (posición inicial del pager). */
  indiceInicial: number;
  /** Índice del mes visible (fuente de verdad del header y la sección del día). */
  indiceActual: number;
  seleccion: string | null;
  tipoDestacado: TipoEventoCalendario | null;
  hoy: Date;
  onCambiarMes: (mes: MesCalendario) => void;
  onSeleccionar: (clave: string) => void;
  /** Gesto manual sobre el pager: cancela saltos pendientes del toque. */
  onInicioArrastre?: () => void;
}

/**
 * Pager horizontal de meses de la Agenda: una página = la cuadrícula de un mes
 * (siempre 6 semanas, así que la altura no baila). Cada página consulta su
 * mes con `useAgenda` — la query ya está cacheada por clave-mes, de modo que
 * volver a un mes no recarga y los vecinos se precargan al deslizar.
 *
 * La página es solo el grid: la cabecera del mes, el filtro de tipos y la
 * sección del día quedan fijos en la pantalla y siguen al mes asentado.
 */
export const PaginadorMeses = forwardRef<PaginadorMesesHandle, PaginadorMesesProps>(
  function PaginadorMeses(
    {
      meses,
      indiceInicial,
      indiceActual,
      seleccion,
      tipoDestacado,
      hoy,
      onCambiarMes,
      onSeleccionar,
      onInicioArrastre,
    },
    ref,
  ) {
    const [anchoPagina, setAnchoPagina] = useState(0);
    const listaRef = useRef<FlatList<MesCalendario>>(null);
    /** Debounce del asentamiento (web) / watchdog (nativo). */
    const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);
    const ultimoOffset = useRef(0);
    /** True mientras el dedo está apoyado: en ese lapso no se asienta nada. */
    const arrastrando = useRef(false);
    const anchoPrevio = useRef(0);
    // El handler de scroll se recrea en cada render; el índice vigente se lee
    // del ref para no depender del closure.
    const indiceActualRef = useRef(indiceActual);
    indiceActualRef.current = indiceActual;
    const mesesRef = useRef(meses);
    mesesRef.current = meses;
    const cambiarMesRef = useRef(onCambiarMes);
    cambiarMesRef.current = onCambiarMes;
    const reducido = useMovimientoReducido();

    useImperativeHandle(ref, () => ({
      irAIndice(indice, opciones) {
        const lista = listaRef.current;
        if (!lista || mesesRef.current.length === 0) return false;
        const destino = Math.max(0, Math.min(mesesRef.current.length - 1, indice));
        lista.scrollToIndex({
          index: destino,
          animated: opciones?.animated ?? !reducido,
        });
        return true;
      },
    }), [reducido]);

    useEffect(
      () => () => {
        if (temporizador.current) clearTimeout(temporizador.current);
      },
      [],
    );

    // Rotación / resize: los offsets de página cambian de ancho, así que el
    // pager vuelve al mes visible en la nueva métrica.
    useEffect(() => {
      if (anchoPagina <= 0) return;
      const previo = anchoPrevio.current;
      anchoPrevio.current = anchoPagina;
      if (previo <= 0 || previo === anchoPagina) return;
      listaRef.current?.scrollToIndex({
        index: indiceActualRef.current,
        animated: false,
      });
    }, [anchoPagina]);

    function medirPagina(evento: LayoutChangeEvent) {
      const ancho = evento.nativeEvent.layout.width;
      if (ancho > 0 && Math.abs(ancho - anchoPagina) > 1) {
        setAnchoPagina(ancho);
      }
    }

    /**
     * El mes se asienta cuando el gesto se detiene de verdad: así un fling
     * largo no dispara una query por cada mes que cruza (solo la del
     * destino). Con el dedo apoyado no se asienta nunca; en web manda el
     * debounce (react-native-web no emite eventos de momentum ni de drag).
     * Si el snap quedó entre dos páginas, se corrige al múltiplo exacto antes
     * de dar el mes por asentado.
     */
    function alDesplazar(evento: NativeSyntheticEvent<NativeScrollEvent>) {
      if (anchoPagina <= 0) return;
      ultimoOffset.current = evento.nativeEvent.contentOffset.x;
      if (Platform.OS !== 'web' && arrastrando.current) return;
      programarAsentamiento(ultimoOffset.current);
    }

    /** Programa el asentamiento para cuando el pager quede quieto. */
    function programarAsentamiento(
      offset: number,
      espera = Platform.OS === 'web' ? ESPERA_ASENTAR_WEB_MS : ESPERA_ASENTAR_NATIVO_MS,
    ) {
      ultimoOffset.current = offset;
      // Cualquier evento de scroll invalida el asentamiento pendiente: si el
      // usuario vuelve a la página actual, el timer viejo no debe ganar.
      cancelarAsentamiento();
      temporizador.current = setTimeout(asentar, espera);
    }

    function cancelarAsentamiento() {
      if (temporizador.current) {
        clearTimeout(temporizador.current);
        temporizador.current = null;
      }
    }

    /** Dedos fuera: sin fling asienta enseguida; si lo hay, manda el watchdog. */
    function alTerminarArrastre(evento: NativeSyntheticEvent<NativeScrollEvent>) {
      arrastrando.current = false;
      programarAsentamiento(evento.nativeEvent.contentOffset.x, ESPERA_ASENTAR_AL_SOLTAR_MS);
    }

    /**
     * Arrancó el fling: se cancela el asentamiento corto de la suelta (no puede
     * ganar a mitad de vuelo) y queda armado el watchdog por si el evento final
     * nunca llega.
     */
    function alEmpezarMomento() {
      // El momentum solo existe con el dedo fuera: si la suelta se perdió, aquí
      // se recupera el estado.
      arrastrando.current = false;
      cancelarAsentamiento();
      programarAsentamiento(ultimoOffset.current);
    }

    /** En nativo el momentum termina con el snap: asentamiento inmediato. */
    function alTerminarMomento(evento: NativeSyntheticEvent<NativeScrollEvent>) {
      arrastrando.current = false;
      cancelarAsentamiento();
      ultimoOffset.current = evento.nativeEvent.contentOffset.x;
      asentar();
    }

    function asentar() {
      temporizador.current = null;
      if (anchoPagina <= 0) return;
      const total = mesesRef.current.length;
      if (total === 0) return;
      const indice = Math.max(
        0,
        Math.min(total - 1, Math.round(ultimoOffset.current / anchoPagina)),
      );
      const objetivo = indice * anchoPagina;
      if (Math.abs(ultimoOffset.current - objetivo) > 1) {
        listaRef.current?.scrollToOffset({ offset: objetivo, animated: !reducido });
      }
      if (indice === indiceActualRef.current) return;
      const mes = mesesRef.current[indice];
      if (!mes) return;
      // Write-through: si dos asentamientos caen en el mismo batch, el segundo
      // ya ve el índice que dejó el primero y el último mes no se descarta.
      indiceActualRef.current = indice;
      cambiarMesRef.current(mes);
    }

    const mesFallback = meses[indiceActual];

    return (
      <View style={estilos.contenedor} onLayout={medirPagina}>
        {anchoPagina > 0 && mesFallback ? (
          <FlatList
            ref={listaRef}
            horizontal
            data={meses}
            keyExtractor={(mes) => mes.clave}
            extraData={`${indiceActual}|${seleccion ?? ''}|${tipoDestacado ?? ''}|${anchoPagina}`}
            renderItem={({ item, index }) => (
              <PaginaMes
                mes={item}
                activa={index === indiceActual}
                ancho={anchoPagina}
                hoy={hoy}
                seleccion={seleccion}
                tipoDestacado={tipoDestacado}
                onSeleccionar={onSeleccionar}
              />
            )}
            // Ancho medido: offsets exactos → scrollToIndex/initialScrollIndex
            // nunca dependen de estimaciones de RN.
            getItemLayout={(_dato, index) => ({
              length: anchoPagina,
              offset: anchoPagina * index,
              index,
            })}
            initialScrollIndex={indiceInicial}
            pagingEnabled={Platform.OS === 'web'}
            snapToInterval={anchoPagina}
            disableIntervalMomentum={Platform.OS !== 'web'}
            decelerationRate="fast"
            bounces={false}
            showsHorizontalScrollIndicator={false}
            onScroll={alDesplazar}
            onScrollBeginDrag={() => {
              arrastrando.current = true;
              cancelarAsentamiento();
              onInicioArrastre?.();
            }}
            onScrollEndDrag={alTerminarArrastre}
            onMomentumScrollBegin={alEmpezarMomento}
            onMomentumScrollEnd={alTerminarMomento}
            scrollEventThrottle={16}
            initialNumToRender={2}
            maxToRenderPerBatch={3}
            windowSize={3}
          />
        ) : mesFallback ? (
          // Primer frame (o web sin medir): el mes visible se pinta en flujo
          // normal para que el card no parpadee en alto cero.
          <PaginaMes
            mes={mesFallback}
            activa
            ancho={null}
            hoy={hoy}
            seleccion={seleccion}
            tipoDestacado={tipoDestacado}
            onSeleccionar={onSeleccionar}
          />
        ) : null}
      </View>
    );
  },
);

function PaginaMes({
  mes,
  activa,
  ancho,
  hoy,
  seleccion,
  tipoDestacado,
  onSeleccionar,
}: {
  mes: MesCalendario;
  activa: boolean;
  ancho: number | null;
  hoy: Date;
  seleccion: string | null;
  tipoDestacado: TipoEventoCalendario | null;
  onSeleccionar?: (clave: string) => void;
}) {
  const ventana = useMemo(() => ventanaMes(mes.year, mes.mesLocal), [mes.year, mes.mesLocal]);
  const agenda = useAgenda(ventana);
  const semanas = useMemo(
    () => matrizMes(mes.year, mes.mesLocal, hoy),
    [mes.year, mes.mesLocal, hoy],
  );
  const puntos = useMemo(
    () => puntosPorDia(agruparPorDia(aplanarPaginas(agenda.data?.pages))),
    [agenda.data],
  );

  return (
    <View
      testID={`pagina-mes-${mes.clave}`}
      style={ancho != null ? { width: ancho } : undefined}
      accessibilityElementsHidden={!activa}
      importantForAccessibility={activa ? 'auto' : 'no-hide-descendants'}>
      <GridMes
        semanas={semanas}
        puntos={puntos}
        seleccionado={seleccion}
        tipoDestacado={tipoDestacado}
        onSeleccionar={(clave) => onSeleccionar?.(clave)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: {
    width: '100%',
  },
});
