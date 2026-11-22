import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { ProximaClase } from '../proxima-clase';
import { ProximaClaseCard } from './ProximaClaseCard';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => true,
}));

function textoCompleto(arbol: ReactTestRenderer): string {
  const partes: string[] = [];
  function recorrer(nodo: unknown) {
    if (typeof nodo === 'string' || typeof nodo === 'number') {
      partes.push(String(nodo));
      return;
    }
    if (Array.isArray(nodo)) {
      for (const hijo of nodo) recorrer(hijo);
      return;
    }
    if (nodo && typeof nodo === 'object' && 'children' in nodo) {
      recorrer((nodo as { children?: unknown }).children);
    }
  }
  recorrer(arbol.toJSON());
  return partes.join(' ');
}

function crearClase(overrides: Partial<ProximaClase> = {}): ProximaClase {
  return {
    materia: {
      id: 'mat-tri',
      codigo: 'TRI1206441',
      nombre: 'Trabajo de Investigación II',
      creditos: 3,
      es_actual: true,
      profesor: 'Raimond Rivas',
      aula: 'L05',
      horario: '',
      cortes: [],
    },
    inicio: new Date(2026, 9, 8, 11, 50, 0, 0),
    fin: new Date(2026, 9, 8, 13, 35, 0, 0),
    minutosRestantes: 1440,
    enCurso: false,
    aula: 'L05',
    ...overrides,
  };
}

describe('ProximaClaseCard', () => {
  beforeEach(() => {
    mockPush.mockClear();
  });

  it('muestra clase próxima de mañana con un solo pill, rango 12h y atajos de navegación', () => {
    const ahora = new Date(2026, 9, 7, 11, 50, 0, 0);
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<ProximaClaseCard clase={crearClase()} ahora={ahora} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Mañana');
    expect(texto).not.toContain('En 1 día');
    expect(texto).not.toContain('Mañana ·');
    expect(texto).toContain('Trabajo de Investigación II');
    expect(texto).toContain('11:50 am – 01:35 pm');
    expect(texto).not.toContain('TRI1206441');
    expect(texto).not.toContain('3 créditos');
    expect(texto).toContain('Raimond Rivas');
    expect(texto).toContain('L05');

    const enlaceAula = arbol.root.findByProps({
      accessibilityRole: 'link',
      accessibilityLabel: 'Ver aula L05 en el mapa',
    });
    const stopPropagation = jest.fn();
    act(() => {
      enlaceAula.props.onPress({ stopPropagation });
    });
    expect(stopPropagation).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/mapa?aula=L05');

    mockPush.mockClear();
    const botonCard = arbol.root.find(
      (nodo) =>
        nodo.props.accessibilityRole === 'button' &&
        typeof nodo.props.onPress === 'function',
    );
    act(() => {
      botonCard.props.onPress();
    });
    expect(mockPush).toHaveBeenCalledTimes(1);
    expect(mockPush).toHaveBeenCalledWith('/academico/materias/mat-tri');

    act(() => arbol.unmount());
  });

  it('usa cuenta regresiva cuando la clase es hoy y el nombre del día cuando falta más de un día', () => {
    const ahora = new Date(2026, 9, 7, 11, 5, 0, 0);
    let hoy!: ReactTestRenderer;
    act(() => {
      hoy = create(
        <ProximaClaseCard
          clase={crearClase({
            inicio: new Date(2026, 9, 7, 11, 50, 0, 0),
            fin: new Date(2026, 9, 7, 13, 35, 0, 0),
            minutosRestantes: 45,
          })}
          ahora={ahora}
        />,
      );
    });
    expect(textoCompleto(hoy)).toContain('En 45 min');
    expect(textoCompleto(hoy)).not.toContain('Hoy ·');
    expect(textoCompleto(hoy)).toContain('11:50 am – 01:35 pm');
    act(() => hoy.unmount());

    let viernes!: ReactTestRenderer;
    act(() => {
      viernes = create(
        <ProximaClaseCard
          clase={crearClase({
            inicio: new Date(2026, 9, 9, 11, 50, 0, 0),
            fin: new Date(2026, 9, 9, 13, 35, 0, 0),
            minutosRestantes: 2925,
          })}
          ahora={ahora}
        />,
      );
    });
    expect(textoCompleto(viernes)).toContain('Viernes');
    expect(textoCompleto(viernes)).not.toContain('En 2 días');
    expect(textoCompleto(viernes)).toContain('11:50 am – 01:35 pm');
    act(() => viernes.unmount());
  });

  it('muestra estado en curso con rango horario y tiempo restante', () => {
    const ahora = new Date(2026, 9, 7, 10, 50, 0, 0);
    const claseEnCurso = crearClase({
      inicio: new Date(2026, 9, 7, 10, 20, 0, 0),
      fin: new Date(2026, 9, 7, 11, 20, 0, 0),
      minutosRestantes: 0,
      enCurso: true,
    });

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<ProximaClaseCard clase={claseEnCurso} ahora={ahora} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('En curso');
    expect(texto).not.toContain('Hasta ');
    expect(texto).toContain('10:20 am – 11:20 am');
    expect(texto).toContain('Quedan 30 min');

    act(() => arbol.unmount());
  });

  it('muestra variantes vacía y de error con acción opcional', () => {
    const onAgenda = jest.fn();
    let vacia!: ReactTestRenderer;
    act(() => {
      vacia = create(
        <ProximaClaseCard
          clase={null}
          mensajeVacio="Sin clases próximas"
          accionVacio={{ etiqueta: 'Ir a Agenda', onPress: onAgenda }}
        />,
      );
    });

    expect(textoCompleto(vacia)).toContain('Sin clases próximas');
    expect(textoCompleto(vacia)).toContain('Tu horario no registra clases en los próximos días.');
    const btnAgenda = vacia.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Ir a Agenda',
    });
    act(() => {
      btnAgenda.props.onPress();
    });
    expect(onAgenda).toHaveBeenCalledTimes(1);
    act(() => vacia.unmount());

    const onReintentar = jest.fn();
    let error!: ReactTestRenderer;
    act(() => {
      error = create(
        <ProximaClaseCard
          clase={null}
          esError
          mensajeVacio="No se pudo cargar tu horario"
          descripcionVacio="Revisa tu conexión e intenta de nuevo."
          accionVacio={{ etiqueta: 'Reintentar', onPress: onReintentar }}
        />,
      );
    });

    const textoErr = textoCompleto(error);
    expect(textoErr).toContain('No se pudo cargar tu horario');
    expect(textoErr).toContain('Revisa tu conexión e intenta de nuevo.');
    const btnReintentar = error.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Reintentar',
    });
    act(() => {
      btnReintentar.props.onPress();
    });
    expect(onReintentar).toHaveBeenCalledTimes(1);
    act(() => error.unmount());
  });
});
