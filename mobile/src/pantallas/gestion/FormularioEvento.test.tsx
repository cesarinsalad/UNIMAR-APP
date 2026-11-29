import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import { Platform } from 'react-native';

import { useSelectorWeb } from '@/shared/ui/useSelectorWeb';
import type { Usuario } from '@/features/identidad/types';
import { FormularioEvento } from './FormularioEvento';

const mockDecanatos = [
  { id: 1, nombre: 'Estudios Generales' },
  { id: 5, nombre: 'Ingeniería y Afines' },
];

const ADMIN: Usuario = {
  id: 'u-admin',
  cedula: '20123456',
  nombre: 'Ana Admin',
  rol: 'ADMIN',
  decanato_id: null,
};

const COMUNICADOR: Usuario = {
  id: 'u-com',
  cedula: '17420667',
  nombre: 'Flavio Rosales',
  rol: 'COMUNICADOR',
  decanato_id: 5,
};

let mockUsuarioActual: Usuario | null = ADMIN;
const mockMutateAsync = jest.fn();

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

jest.mock('@/shared/ui/HojaInferior', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    HojaInferior: ({
      abierto,
      onCerrar,
      children,
    }: {
      abierto: boolean;
      onCerrar: () => void;
      children?: (hoja: { cerrar: () => void }) => React.ReactNode;
    }) =>
      abierto
        ? React.createElement(
            View,
            null,
            typeof children === 'function'
              ? children({ cerrar: onCerrar })
              : children,
          )
        : null,
  };
});

jest.mock('@/features/identidad/store/sesion.store', () => ({
  useSesionStore: (selector: (s: { usuario: Usuario | null }) => unknown) =>
    selector({ usuario: mockUsuarioActual }),
}));

jest.mock('@/features/identidad/hooks/useDecanatos', () => ({
  useDecanatos: () => ({ data: mockDecanatos }),
}));

jest.mock('@/features/calendario/hooks/useEventoDetalle', () => ({
  useEventoDetalle: () => ({ data: undefined, isPending: false, isError: false }),
}));

jest.mock('@/features/calendario/hooks/useMutacionEvento', () => ({
  useMutacionEvento: () => ({ mutateAsync: mockMutateAsync, isPending: false }),
}));

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return (
    arbol.root.findAll(
      (nodo) => typeof nodo.type === 'string' && nodo.props.children === texto,
    ).length > 0
  );
}

function boton(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findByProps({
    accessibilityRole: 'button',
    accessibilityLabel: etiqueta,
  });
}

function montar(usuario: Usuario = ADMIN): { arbol: ReactTestRenderer; onCerrar: jest.Mock } {
  mockUsuarioActual = usuario;
  const onCerrar = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<FormularioEvento eventoId={null} onCerrar={onCerrar} />);
  });
  return { arbol, onCerrar };
}

describe('FormularioEvento', () => {
  beforeEach(() => {
    mockMutateAsync.mockReset();
  });

  it('no muestra el error de título requerido al abrir y valida al guardar', () => {
    const { arbol } = montar(ADMIN);

    expect(contieneTexto(arbol, 'Escribe un título para el evento.')).toBe(false);

    act(() => {
      boton(arbol, 'Guardar evento').props.onPress();
    });

    expect(contieneTexto(arbol, 'Escribe un título para el evento.')).toBe(true);
    expect(mockMutateAsync).not.toHaveBeenCalled();
    act(() => arbol.unmount());
  });

  it('ADMIN usa dropdown de categoría y Audiencia solo en Decanato (Institucional/Feriado sin audiencia)', () => {
    const { arbol } = montar(ADMIN);

    // Default: Campus (OFICIAL global), sin tarjeta de audiencia.
    expect(boton(arbol, 'Campus')).toBeDefined();
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Elegir audiencia',
      ).length,
    ).toBe(0);

    // Cambia a Decanato: aparece el selector de audiencia.
    act(() => {
      boton(arbol, 'Campus').props.onPress();
    });
    act(() => {
      boton(arbol, 'Decanato').props.onPress();
    });

    expect(boton(arbol, 'Audiencia: Elegir audiencia')).toBeDefined();

    // Institucional y Feriado no piden audiencia.
    act(() => {
      boton(arbol, 'Decanato').props.onPress();
    });
    act(() => {
      boton(arbol, 'Institucional').props.onPress();
    });

    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Elegir audiencia',
      ).length,
    ).toBe(0);

    act(() => {
      boton(arbol, 'Institucional').props.onPress();
    });
    act(() => {
      boton(arbol, 'Feriado').props.onPress();
    });

    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Elegir audiencia',
      ).length,
    ).toBe(0);
    act(() => arbol.unmount());
  });

  it('ADMIN no guarda un Decanato sin decanatos elegidos', () => {
    const { arbol } = montar(ADMIN);

    // Título válido para que el único bloqueo sea la audiencia.
    act(() => {
      arbol.root
        .findByProps({ placeholder: 'Ej. Jornada de inscripción' })
        .props.onChangeText('Jornada de prueba');
    });
    act(() => {
      boton(arbol, 'Campus').props.onPress();
    });
    act(() => {
      boton(arbol, 'Decanato').props.onPress();
    });
    act(() => {
      boton(arbol, 'Guardar evento').props.onPress();
    });

    expect(mockMutateAsync).not.toHaveBeenCalled();
    expect(
      contieneTexto(arbol, 'Elige al menos un decanato o cambia la categoría a Campus.'),
    ).toBe(true);
    act(() => arbol.unmount());
  });

  it('COMUNICADOR ve la categoría bloqueada en Decanato y el aviso Solo tu decanato', () => {
    const { arbol } = montar(COMUNICADOR);

    const triggerCategoria = boton(arbol, 'Categoría del evento: Decanato');
    expect(triggerCategoria.props.disabled).toBe(true);
    expect(contieneTexto(arbol, 'Solo tu decanato')).toBe(true);
    expect(contieneTexto(arbol, 'Se publicará en Ingeniería y Afines.')).toBe(true);
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Elegir audiencia',
      ).length,
    ).toBe(0);
    act(() => arbol.unmount());
  });

  it('omite el selector de alerta y adapta la nota de recordatorio automático según Todo el día', () => {
    const { arbol } = montar(ADMIN);

    expect(contieneTexto(arbol, 'Sin alerta')).toBe(false);
    expect(contieneTexto(arbol, 'Alerta')).toBe(false);
    expect(
      contieneTexto(arbol, 'Recordatorio un día antes y 2 horas antes del inicio del evento.'),
    ).toBe(true);

    const switchTodoElDia = arbol.root.findByProps({ accessibilityLabel: 'Todo el día' });
    act(() => {
      switchTodoElDia.props.onValueChange(true);
    });

    expect(
      contieneTexto(
        arbol,
        'Recordatorio el día anterior a las 9:00 a. m. y el mismo día a las 8:00 a. m.',
      ),
    ).toBe(true);
    act(() => arbol.unmount());
  });
});

describe('useSelectorWeb', () => {
  const osOriginal = Platform.OS;

  afterEach(() => {
    Object.defineProperty(Platform, 'OS', { value: osOriginal, configurable: true });
  });

  it('asigna el ref al input web superpuesto e invoca showPicker() al abrir', () => {
    Object.defineProperty(Platform, 'OS', { value: 'web', configurable: true });
    const showPicker = jest.fn();
    const focus = jest.fn();
    let abrirActual: (() => void) | null = null;

    function PruebaSelector() {
      const selector = useSelectorWeb('date', new Date(2026, 10, 18, 11, 0), jest.fn());
      abrirActual = selector.abrir;
      return selector.superpuesto as React.ReactElement;
    }

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<PruebaSelector />, {
        createNodeMock: (elemento) => {
          if (elemento.type === 'input') {
            return { showPicker, focus };
          }
          return null;
        },
      });
    });

    act(() => {
      abrirActual?.();
    });

    expect(showPicker).toHaveBeenCalledTimes(1);
    expect(focus).not.toHaveBeenCalled();
    act(() => arbol.unmount());
  });
});
