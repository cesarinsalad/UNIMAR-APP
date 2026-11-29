import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { CampanaConBadge } from './CampanaConBadge';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

jest.mock('phosphor-react-native', () => ({
  BellIcon: () => null,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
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

describe('CampanaConBadge', () => {
  afterEach(() => {
    mockPush.mockReset();
  });

  it('en la barra (compacto) muestra la cifra, no solo un punto', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<CampanaConBadge total={7} compacto />);
    });

    expect(textoCompleto(arbol)).toContain('7');
    expect(
      arbol.root.findByProps({ accessibilityLabel: 'Notificaciones, 7 sin leer' }),
    ).toBeDefined();

    act(() => arbol.unmount());
  });

  it('formatea el excedente como 99+ y sin no leídas no pinta badge', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<CampanaConBadge total={120} compacto />);
    });
    expect(textoCompleto(arbol)).toContain('99+');
    act(() => arbol.unmount());

    act(() => {
      arbol = create(<CampanaConBadge total={0} compacto />);
    });
    expect(textoCompleto(arbol)).toBe('');
    expect(
      arbol.root.findByProps({ accessibilityLabel: 'Notificaciones' }),
    ).toBeDefined();
    act(() => arbol.unmount());
  });

  it('abre la bandeja al pulsar', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<CampanaConBadge total={3} compacto />);
    });

    const boton = arbol.root.findByProps({
      accessibilityLabel: 'Notificaciones, 3 sin leer',
    });
    act(() => boton.props.onPress());

    expect(mockPush).toHaveBeenCalledWith('/notificaciones');
    act(() => arbol.unmount());
  });
});
