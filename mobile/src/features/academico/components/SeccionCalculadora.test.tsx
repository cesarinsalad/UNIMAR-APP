import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Platform, TextInput } from 'react-native';

import { spacing } from '@/shared/ui/theme';

import { useCalculadoraStore } from '../store/calculadora.store';
import { SeccionCalculadora } from './SeccionCalculadora';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<SeccionCalculadora paddingBottom={104} />);
  });
  return arbol;
}

describe('SeccionCalculadora', () => {
  const OS_ORIGINAL = Platform.OS;

  beforeEach(() => {
    act(() => {
      useCalculadoraStore.getState().limpiar();
    });
  });

  afterEach(() => {
    (Platform as { OS: string }).OS = OS_ORIGINAL;
  });

  it.each(['android', 'ios'] as const)(
    'usa KeyboardAwareScrollView en %s manteniendo los campos de nota y porcentaje',
    (os) => {
      (Platform as { OS: string }).OS = os;
      const arbol = montar();

      const scrollNativo = arbol.root.findByProps({ testID: 'calculadora-scroll-nativo' });
      expect(scrollNativo.props.bottomOffset).toBe(spacing.xl);
      expect(scrollNativo.props.extraKeyboardSpace).toBe(0);
      expect(scrollNativo.props.keyboardShouldPersistTaps).toBe('handled');
      expect(arbol.root.findAllByProps({ testID: 'calculadora-scroll-web' })).toHaveLength(0);

      // El resumen es el primer bloque del scroll, no una banda fija fuera
      // de él: así el teclado puede desplazarlo y dejar los campos visibles.
      const resumen = scrollNativo.findAllByProps({ testID: 'calculadora-resumen' });
      expect(resumen.length).toBeGreaterThan(0);
      const orden = scrollNativo.findAll(
        (nodo) => nodo.props.testID === 'calculadora-resumen' || nodo.type === TextInput,
      );
      expect(orden[0]?.props.testID).toBe('calculadora-resumen');

      const inputs = arbol.root.findAllByType(TextInput);
      expect(inputs).toHaveLength(4);
      expect(inputs.map((i) => i.props.accessibilityLabel)).toEqual([
        'Nota de Evaluación 1',
        'Ponderación de Evaluación 1',
        'Nota de Evaluación 2',
        'Ponderación de Evaluación 2',
      ]);

      act(() => arbol.unmount());
    },
  );

  it('usa ScrollView plano en web para evitar el crash de keyboard-controller', () => {
    (Platform as { OS: string }).OS = 'web';
    const arbol = montar();

    const scrollWeb = arbol.root.findByProps({ testID: 'calculadora-scroll-web' });
    expect(scrollWeb.props.keyboardShouldPersistTaps).toBe('handled');
    expect(arbol.root.findAllByProps({ testID: 'calculadora-scroll-nativo' })).toHaveLength(0);
    expect(
      scrollWeb.findAllByProps({ testID: 'calculadora-resumen' }).length,
    ).toBeGreaterThan(0);

    act(() => arbol.unmount());
  });
});
