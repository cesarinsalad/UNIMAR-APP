import { Platform } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { BotonMapa } from './BotonMapa';

const mockPush = jest.fn();

jest.mock('expo-router', () => ({
  router: { push: (...args: unknown[]) => mockPush(...args) },
}));

jest.mock('phosphor-react-native', () => ({
  MapTrifoldIcon: () => null,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

describe('BotonMapa', () => {
  const originalOS = Platform.OS;

  afterEach(() => {
    Platform.OS = originalOS;
    mockPush.mockReset();
  });

  it('no se pinta en web: el mapa es solo móvil', () => {
    Platform.OS = 'web';

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<BotonMapa />);
    });

    expect(arbol.toJSON()).toBeNull();
    act(() => arbol.unmount());
  });

  it('en móvil abre el mapa del campus', () => {
    Platform.OS = 'android';

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<BotonMapa />);
    });

    const boton = arbol.root.findByProps({ accessibilityLabel: 'Mapa del campus' });
    act(() => boton.props.onPress());

    expect(mockPush).toHaveBeenCalledWith('/mapa');
    act(() => arbol.unmount());
  });
});
