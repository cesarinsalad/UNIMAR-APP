import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';
import { ActivityIndicator, StyleSheet } from 'react-native';

import { ALTO_HOJA_SIN_CLASES } from '../horario-bloques';
import type { MateriaActualDTO } from '../types';
import { SeccionHorario } from './SeccionHorario';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

// El pager envuelve la grilla en Animated.View: el mock debe renderizar el
// View real (devolver null dejaría las 7 hojas invisibles al test) y resolver
// los hooks de animación de forma síncrona.
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
  useSharedValue: (valor: unknown) => ({ value: valor }),
  useAnimatedStyle: (estilo: () => unknown) => estilo(),
  cancelAnimation: jest.fn(),
  withTiming: (valor: unknown) => valor,
  Easing: { out: (fn: unknown) => fn, cubic: () => 0 },
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('../helpers', () => ({
  ...jest.requireActual('../helpers'),
  diaIsoHoy: () => 4,
}));

function materia(id: string, nombre: string, franjas: MateriaActualDTO['franjas']) {
  return {
    id,
    codigo: `COD-${id}`,
    nombre,
    creditos: 3,
    es_actual: true as const,
    profesor: 'Prof. Prueba',
    aula: 'A01',
    horario: '',
    cortes: [],
    franjas,
  };
}

const MATERIAS: MateriaActualDTO[] = [
  materia('auditoria', 'Auditoría de Sistemas', [
    { dia_semana: 4, aula: 'A40', hora_inicio: '11:50', hora_fin: '13:35' },
  ]),
  materia('simulacion', 'Simulación y Optimización', [
    { dia_semana: 4, aula: 'L04', hora_inicio: '10:20', hora_fin: '11:50' },
  ]),
  materia('investigacion', 'Trabajo de Investigación II', [
    { dia_semana: 1, aula: 'L05', hora_inicio: '11:50', hora_fin: '14:20' },
  ]),
];

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <SeccionHorario
        actuales={MATERIAS}
        isPending={false}
        isError={false}
        isRefetching={false}
        onRefetch={jest.fn()}
        paddingBottom={104}
      />,
    );
  });

  const medibles = arbol.root.findAll((nodo) => typeof nodo.props.onLayout === 'function');
  act(() => {
    for (const nodo of medibles) {
      nodo.props.onLayout({ nativeEvent: { layout: { width: 260 } } });
    }
  });
  return arbol;
}

function pestanasDia(arbol: ReactTestRenderer): ReactTestInstance[] {
  return arbol.root.findAll(
    (nodo) =>
      nodo.props.accessibilityRole === 'tab' && typeof nodo.props.onPress === 'function',
  );
}

function pestanaPorDia(arbol: ReactTestRenderer, prefijo: string): ReactTestInstance {
  const encontrada = pestanasDia(arbol).find((nodo) =>
    String(nodo.props.accessibilityLabel).startsWith(prefijo),
  );
  if (!encontrada) throw new Error(`No se encontró la pestaña para "${prefijo}"`);
  return encontrada;
}

function cabeceraDia(arbol: ReactTestRenderer): string {
  return String(
    arbol.root.find((nodo) => nodo.props.accessibilityRole === 'header').props.children,
  );
}

function contieneTexto(
  nodo: ReactTestInstance | ReactTestRenderer,
  texto: string,
): boolean {
  const raiz = 'root' in nodo ? nodo.root : nodo;
  return raiz.findAll((hijo) => hijo.props.children === texto).length > 0;
}

/**
 * Hoja visible del pager: las 7 páginas están montadas (necesarias para que el
 * swipe muestre la vecina), así que las aserciones de contenido se acotan a la
 * hoja que NO está oculta a accesibilidad.
 */
function paginaActiva(arbol: ReactTestRenderer): ReactTestInstance {
  const paginas = arbol.root.findAll(
    (nodo) =>
      typeof nodo.props.testID === 'string' &&
      nodo.props.testID.startsWith('hoja-dia-') &&
      nodo.props.accessibilityElementsHidden === false,
  );
  if (paginas.length === 0) throw new Error('No hay hoja activa en el pager');
  return paginas[0]!;
}

function clasesDeLaHoja(arbol: ReactTestRenderer): string[] {
  return paginaActiva(arbol)
    .findAll(
      (nodo) =>
        nodo.props.accessibilityRole === 'button' &&
        typeof nodo.props.onPress === 'function' &&
        String(nodo.props.accessibilityLabel).includes('aula'),
    )
    .map((nodo) => String(nodo.props.accessibilityLabel));
}

function pager(arbol: ReactTestRenderer): ReactTestInstance {
  return arbol.root.find(
    (nodo) => nodo.props.horizontal === true && typeof nodo.props.onScroll === 'function',
  );
}

/** Alto que el pager pide para la hoja activa (el `Animated.View` que la recorta). */
function altoDeLaHoja(arbol: ReactTestRenderer): number {
  const nodo = arbol.root.find((n) => {
    if (!n.props.style) return false;
    const plano = StyleSheet.flatten(n.props.style) as
      | { overflow?: string; height?: number }
      | undefined;
    return plano?.overflow === 'hidden' && typeof plano.height === 'number';
  });
  const plano = StyleSheet.flatten(nodo.props.style) as { height: number };
  return plano.height;
}

describe('SeccionHorario — tira semanal y jornada recortada', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('abre hoy (Jueves), muestra metadata de aula + profesor y oculta la cabecera Día', () => {
    const arbol = montar();

    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, 'HOY')).toBe(true);
    expect(contieneTexto(arbol, 'Día')).toBe(false);
    expect(contieneTexto(arbol, 'Hora')).toBe(false);
    // Solo la hoja de hoy está visible a los lectores de pantalla.
    expect(contieneTexto(paginaActiva(arbol), 'Aula L04 · Prof. Prueba')).toBe(true);
    expect(contieneTexto(paginaActiva(arbol), 'Aula A40 · Prof. Prueba')).toBe(true);
    expect(clasesDeLaHoja(arbol)).toEqual([
      'Simulación y Optimización, Jueves, 10:20 am – 11:50 am, aula L04',
      'Auditoría de Sistemas, Jueves, 11:50 am – 01:35 pm, aula A40',
    ]);
    // El cuerpo es un pager horizontal (siete hojas, una por día).
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.horizontal === true && typeof nodo.props.onScroll === 'function',
      ).length,
    ).toBeGreaterThanOrEqual(1);
    const idsHojas = new Set(
      arbol.root
        .findAll(
          (nodo) =>
            typeof nodo.props.testID === 'string' &&
            nodo.props.testID.startsWith('hoja-dia-'),
        )
        .map((nodo) => String(nodo.props.testID)),
    );
    expect(idsHojas.size).toBe(7);

    act(() => arbol.unmount());
  });

  it('muestra las 7 pestañas (LUN–DOM) y salta en 1 toque a Lunes, Viernes y de vuelta a Hoy', () => {
    const arbol = montar();
    const tabs = pestanasDia(arbol);

    expect(tabs).toHaveLength(7);
    expect(tabs.map((t) => t.props.accessibilityState?.selected)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);

    act(() => pestanaPorDia(arbol, 'Lunes').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Lunes');
    expect(contieneTexto(arbol, 'HOY')).toBe(false);
    expect(clasesDeLaHoja(arbol)).toEqual([
      'Trabajo de Investigación II, Lunes, 11:50 am – 02:20 pm, aula L05',
    ]);

    act(() => pestanaPorDia(arbol, 'Viernes').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Viernes');
    expect(clasesDeLaHoja(arbol)).toEqual([]);
    expect(contieneTexto(paginaActiva(arbol), 'Sin clases este día')).toBe(true);

    act(() => pestanaPorDia(arbol, 'Jueves').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, 'HOY')).toBe(true);
    expect(clasesDeLaHoja(arbol)).toHaveLength(2);

    act(() => arbol.unmount());
  });

  it('solo cambia de día cuando el pager asienta, no a mitad del gesto', () => {
    const arbol = montar();
    const pagerHorario = pager(arbol);
    const ANCHO = 260;

    // Mitad del gesto: ni cabecera ni chips se mueven (el alto tampoco).
    act(() => {
      pagerHorario.props.onScroll({
        nativeEvent: { contentOffset: { x: ANCHO * 1.4, y: 0 } },
      });
    });
    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(pestanasDia(arbol).map((t) => t.props.accessibilityState?.selected)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);

    // Asentamiento en la página 1 → Martes (sin clases en el fixture).
    act(() => {
      pagerHorario.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: ANCHO, y: 0 } },
      });
    });
    expect(cabeceraDia(arbol)).toBe('Martes');
    expect(clasesDeLaHoja(arbol)).toEqual([]);

    // Asentamiento en la página 3 → Jueves.
    act(() => {
      pagerHorario.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: ANCHO * 3, y: 0 } },
      });
    });
    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(clasesDeLaHoja(arbol)).toHaveLength(2);

    // Un offset entre dos páginas resuelve a la más cercana.
    act(() => {
      pagerHorario.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: ANCHO * 0.6, y: 0 } },
      });
    });
    expect(cabeceraDia(arbol)).toBe('Martes');

    act(() => arbol.unmount());
  });

  it('no asienta con el dedo abajo: espera a que el pager quede quieto', () => {
    jest.useFakeTimers();
    const arbol = montar();
    const pagerHorario = pager(arbol);
    const ANCHO = 260;

    act(() => {
      pagerHorario.props.onScrollBeginDrag({
        nativeEvent: { contentOffset: { x: 0, y: 0 } },
      });
    });
    act(() => {
      pagerHorario.props.onScroll({
        nativeEvent: { contentOffset: { x: ANCHO * 1.4, y: 0 } },
      });
    });
    // Aunque pase de sobra el watchdog, el dedo sigue apoyado: nada se asienta.
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(cabeceraDia(arbol)).toBe('Jueves');

    // Suelta el dedo: asienta el día donde la página quedó de verdad.
    act(() => {
      pagerHorario.props.onScrollEndDrag({
        nativeEvent: { contentOffset: { x: ANCHO * 1.4, y: 0 } },
      });
    });
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(cabeceraDia(arbol)).toBe('Martes');

    act(() => arbol.unmount());
  });

  it('si varios asentamientos caen en el mismo lote, gana el último', () => {
    const arbol = montar();
    const pagerHorario = pager(arbol);
    const ANCHO = 260;

    // El pager pasa por Martes y vuelve a Jueves (el día que ya estaba
    // pintado). Descartar el segundo por "es el actual" dejaría la tarjeta en
    // Martes con la hoja de Jueves a la vista.
    act(() => {
      pagerHorario.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: ANCHO, y: 0 } },
      });
      pagerHorario.props.onMomentumScrollEnd({
        nativeEvent: { contentOffset: { x: ANCHO * 3, y: 0 } },
      });
    });
    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(
      pestanasDia(arbol).map((t) => t.props.accessibilityState?.selected),
    ).toEqual([false, false, false, true, false, false, false]);

    act(() => arbol.unmount());
  });

  it('el alto de la tarjeta sigue al día asentado, no a un día intermedio', () => {
    const arbol = montar();
    expect(altoDeLaHoja(arbol)).toBeGreaterThan(ALTO_HOJA_SIN_CLASES);

    act(() => pestanaPorDia(arbol, 'Martes').props.onPress());
    expect(altoDeLaHoja(arbol)).toBe(ALTO_HOJA_SIN_CLASES);

    act(() => pestanaPorDia(arbol, 'Jueves').props.onPress());
    expect(altoDeLaHoja(arbol)).toBeGreaterThan(ALTO_HOJA_SIN_CLASES);

    act(() => arbol.unmount());
  });
});

describe('SeccionHorario — carga inicial', () => {
  it('pinta la silueta del horario y no un spinner', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <SeccionHorario
          actuales={[]}
          isPending
          isError={false}
          isRefetching={false}
          onRefetch={jest.fn()}
          paddingBottom={104}
        />,
      );
    });

    expect(
      arbol.root.findAll(
        (nodo) =>
          typeof nodo.type === 'string' &&
          nodo.props.accessibilityLabel === 'Cargando tu horario',
      ),
    ).toHaveLength(1);
    expect(arbol.root.findAllByType(ActivityIndicator)).toHaveLength(0);

    act(() => arbol.unmount());
  });
});
