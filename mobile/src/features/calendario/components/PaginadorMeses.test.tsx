import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { rangoMeses, type MesCalendario } from '../calendario-calculo';
import { PaginadorMeses } from './PaginadorMeses';

jest.mock('../hooks/useAgenda', () => ({
  useAgenda: () => ({ data: undefined }),
}));

const HOY = new Date(2026, 10, 21);
const ANCHO = 260;
const MESES = rangoMeses({ year: 2026, mesLocal: 10 }, 1, 1);

function montar() {
  const onCambiarMes = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <PaginadorMeses
        meses={MESES}
        indiceInicial={1}
        indiceActual={1}
        seleccion={null}
        tipoDestacado={null}
        hoy={HOY}
        onCambiarMes={onCambiarMes}
        onSeleccionar={jest.fn()}
      />,
    );
  });

  act(() => {
    for (const nodo of arbol.root.findAll((n) => typeof n.props.onLayout === 'function')) {
      nodo.props.onLayout({ nativeEvent: { layout: { width: ANCHO } } });
    }
  });

  return { arbol, onCambiarMes };
}

/** Nodo del pager: el FlatList (el primero con `data` y `onScroll` en el árbol). */
function pager(arbol: ReactTestRenderer): ReactTestInstance {
  const encontrado = arbol.root.findAll(
    (nodo) => Array.isArray(nodo.props.data) && typeof nodo.props.onScroll === 'function',
  )[0];
  if (!encontrado) throw new Error('No se encontró el pager de meses');
  return encontrado;
}

describe('PaginadorMeses — asentamiento por gesto', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  it('no cambia de mes con el dedo abajo; asienta al quedar quieto', () => {
    jest.useFakeTimers();
    const { arbol, onCambiarMes } = montar();
    const meses = pager(arbol);

    act(() => {
      meses.props.onScrollBeginDrag({ nativeEvent: { contentOffset: { x: 0, y: 0 } } });
    });
    act(() => {
      meses.props.onScroll({ nativeEvent: { contentOffset: { x: ANCHO * 1.6, y: 0 } } });
    });
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(onCambiarMes).not.toHaveBeenCalled();

    act(() => {
      meses.props.onScrollEndDrag({
        nativeEvent: { contentOffset: { x: ANCHO * 1.6, y: 0 } },
      });
    });
    act(() => {
      jest.advanceTimersByTime(2000);
    });
    expect(onCambiarMes).toHaveBeenCalledTimes(1);
    expect(onCambiarMes.mock.calls[0]?.[0]).toEqual<MesCalendario>(MESES[2]!);

    act(() => arbol.unmount());
  });

  it('en nativo el fin del momentum asienta al instante', () => {
    const { arbol, onCambiarMes } = montar();
    const meses = pager(arbol);

    act(() => {
      meses.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 0, y: 0 } } });
    });
    expect(onCambiarMes).toHaveBeenCalledWith(MESES[0]);

    act(() => arbol.unmount());
  });

  it('dos asentamientos en el mismo lote conservan el último mes', () => {
    const { arbol, onCambiarMes } = montar();
    const meses = pager(arbol);

    // Pasa al siguiente mes y vuelve al actual: el segundo asentamiento no
    // puede descartarse por coincidir con el índice que aún no se re-renderizó.
    act(() => {
      meses.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: ANCHO * 2, y: 0 } } });
      meses.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: ANCHO * 1, y: 0 } } });
    });
    expect(onCambiarMes).toHaveBeenCalledTimes(2);
    expect(onCambiarMes).toHaveBeenLastCalledWith(MESES[1]);

    act(() => arbol.unmount());
  });
});
