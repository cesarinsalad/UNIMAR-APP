import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { FlatList } from 'react-native';

import type { Comunicado } from '../types';
import { CarruselNoticias } from './CarruselNoticias';

const mockReducido = jest.fn(() => false);

jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return { __esModule: true, default: { View } };
});

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => mockReducido(),
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('expo-router', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  return {
    useFocusEffect: (efecto: () => void | (() => void)) => {
      React.useEffect(efecto, [efecto]);
    },
  };
});

jest.mock('./NoticiaDestacada', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text: RNText } = require('react-native');
  return {
    NoticiaDestacada: ({ comunicado }: { comunicado: Comunicado }) =>
      React.createElement(RNText, null, comunicado.titulo),
  };
});

function comunicados(): Comunicado[] {
  return [
    { id: 'com-1', titulo: 'Primera' },
    { id: 'com-2', titulo: 'Segunda' },
  ] as Comunicado[];
}

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<CarruselNoticias comunicados={comunicados()} />);
  });
  return arbol;
}

function boton(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findAll(
    (nodo) =>
      nodo.props.accessibilityRole === 'button' &&
      nodo.props.accessibilityLabel === etiqueta,
  );
}

describe('CarruselNoticias — avance automático', () => {
  let desplazar: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    mockReducido.mockReturnValue(false);
    desplazar = jest
      .spyOn(FlatList.prototype, 'scrollToIndex')
      .mockImplementation(() => undefined);
  });

  afterEach(() => {
    desplazar.mockRestore();
    jest.clearAllMocks();
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  it('no ofrece control de pausa/reanudar', () => {
    const arbol = montar();

    expect(boton(arbol, 'Pausar avance automático de noticias')).toHaveLength(0);
    expect(boton(arbol, 'Reanudar avance automático de noticias')).toHaveLength(0);
    expect(boton(arbol, 'Ir a la noticia 1').length).toBeGreaterThan(0);

    act(() => arbol.unmount());
  });

  it('avanza al siguiente item cada 6 s', () => {
    const arbol = montar();

    act(() => {
      jest.advanceTimersByTime(6000);
    });

    expect(desplazar).toHaveBeenCalledWith({ index: 1, animated: true });
    act(() => arbol.unmount());
  });

  it('un gesto manual retrasa el avance hasta 3 s después', () => {
    const arbol = montar();

    act(() => {
      jest.advanceTimersByTime(5000);
    });
    act(() => {
      arbol.root.findByType(FlatList).props.onScrollBeginDrag();
      jest.advanceTimersByTime(1000);
    });

    expect(desplazar).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(6000);
    });

    expect(desplazar).toHaveBeenCalledWith({ index: 1, animated: true });
    act(() => arbol.unmount());
  });

  it('con movimiento reducido no programa avance automático', () => {
    mockReducido.mockReturnValue(true);
    const arbol = montar();

    act(() => {
      jest.advanceTimersByTime(18000);
    });

    expect(desplazar).not.toHaveBeenCalled();
    act(() => arbol.unmount());
  });
});
