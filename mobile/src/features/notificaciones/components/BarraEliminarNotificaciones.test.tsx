import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { BarraEliminarNotificaciones } from './BarraEliminarNotificaciones';

jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  const transicion = { duration: () => transicion, easing: () => transicion };
  return {
    __esModule: true,
    default: { View },
    FadeInDown: transicion,
    FadeOutDown: transicion,
  };
});

// El barrel de shared/ui arrastra Select → HojaInferior (TrueSheet ESM que
// Jest no transforma).
jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 16, left: 0 }),
}));

function montar(
  overrides: Partial<Parameters<typeof BarraEliminarNotificaciones>[0]> = {},
): {
  arbol: ReactTestRenderer;
  props: Parameters<typeof BarraEliminarNotificaciones>[0];
} {
  const props: Parameters<typeof BarraEliminarNotificaciones>[0] = {
    cantidad: 0,
    pendiente: false,
    error: null,
    onEliminar: jest.fn(),
    ...overrides,
  };
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<BarraEliminarNotificaciones {...props} />);
  });
  return { arbol, props };
}

function buscarBoton(arbol: ReactTestRenderer): ReactTestInstance {
  return arbol.root.find((n) => n.props.accessibilityRole === 'button');
}

describe('BarraEliminarNotificaciones', () => {
  it('con cantidad 0 muestra "Eliminar" deshabilitado y no dispara onEliminar', () => {
    const { arbol, props } = montar({ cantidad: 0 });
    const boton = buscarBoton(arbol);

    expect(boton.props.accessibilityLabel).toBe('Eliminar');
    expect(boton.props.disabled).toBe(true);
    expect(boton.props.onPress).toBeUndefined();
    expect(props.onEliminar).not.toHaveBeenCalled();
  });

  it('con cantidad 1 muestra singular y dispara onEliminar al presionar', () => {
    const { arbol, props } = montar({ cantidad: 1 });
    const boton = buscarBoton(arbol);

    expect(boton.props.accessibilityLabel).toBe('Eliminar 1 notificación');
    expect(boton.props.disabled).toBe(false);

    act(() => {
      boton.props.onPress();
    });
    expect(props.onEliminar).toHaveBeenCalledTimes(1);
  });

  it('con cantidad 3 muestra plural habilitado', () => {
    const { arbol } = montar({ cantidad: 3 });
    const boton = buscarBoton(arbol);

    expect(boton.props.accessibilityLabel).toBe('Eliminar 3 notificaciones');
    expect(boton.props.disabled).toBe(false);
  });

  it('muestra el mensaje de error cuando existe', () => {
    const { arbol } = montar({ cantidad: 2, error: 'Sin conexión' });
    const textoError = arbol.root.find(
      (n) => typeof n.props.children === 'string' && n.props.children === 'Sin conexión',
    );
    expect(textoError).toBeDefined();
  });

  it('en estado pendiente deshabilita el botón y marca busy=true', () => {
    const { arbol } = montar({ cantidad: 2, pendiente: true });
    const boton = buscarBoton(arbol);

    expect(boton.props.disabled).toBe(true);
    expect(boton.props.accessibilityState).toEqual({ disabled: true, busy: true });
  });
});
