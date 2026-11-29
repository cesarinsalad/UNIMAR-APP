import { Platform } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { PerfilUsuario, Usuario } from '../types';
import { SelectorPerfilSheet } from './SelectorPerfilSheet';

const mockRouterReplace = jest.fn();
const mockCargarPerfiles = jest.fn(async () => []);
const mockCambiarPerfil = jest.fn();

const PERFILES_DEMO: PerfilUsuario[] = [
  {
    id: 'perf-com',
    rol: 'COMUNICADOR',
    decanatoId: 5,
    decanatoNombre: 'Ingeniería y Afines',
    carreraId: null,
    trimestre: null,
    esEgresado: false,
    esPrincipal: true,
  },
  {
    id: 'perf-prof',
    rol: 'PROFESOR',
    decanatoId: 5,
    decanatoNombre: 'Ingeniería y Afines',
    carreraId: null,
    trimestre: null,
    esEgresado: false,
    esPrincipal: false,
  },
  {
    id: 'perf-est',
    rol: 'ESTUDIANTE',
    decanatoId: 6,
    decanatoNombre: 'Postgrado',
    carreraId: null,
    trimestre: 2,
    esEgresado: false,
    esPrincipal: false,
  },
  {
    id: 'perf-adm',
    rol: 'ADMIN',
    decanatoId: null,
    decanatoNombre: null,
    carreraId: null,
    trimestre: null,
    esEgresado: false,
    esPrincipal: false,
  },
];

let mockState = {
  usuario: {
    id: 'u-flavio',
    perfil_id: 'perf-com',
    cedula: '17420667',
    nombre: 'Flavio Rosales',
    rol: 'COMUNICADOR',
    decanato_id: 5,
  } as Usuario,
  perfiles: PERFILES_DEMO,
  cargarPerfiles: mockCargarPerfiles,
  cambiarPerfil: mockCambiarPerfil,
};

jest.mock('expo-router', () => ({
  router: { replace: (...args: unknown[]) => mockRouterReplace(...args) },
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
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

jest.mock('../store/sesion.store', () => ({
  useSesionStore: (selector: (s: typeof mockState) => unknown) => selector(mockState),
}));

function boton(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findByProps({
    accessibilityRole: 'button',
    accessibilityLabel: etiqueta,
  });
}

describe('SelectorPerfilSheet', () => {
  beforeEach(() => {
    mockRouterReplace.mockReset();
    mockCargarPerfiles.mockClear();
    mockCambiarPerfil.mockReset();
    mockState = {
      ...mockState,
      perfiles: PERFILES_DEMO,
    };
  });

  it('lista todos los perfiles en móvil y cambia al perfil seleccionado', async () => {
    const originalOS = Platform.OS;
    Platform.OS = 'android';
    mockCambiarPerfil.mockResolvedValueOnce({ token: 'tok', usuario: {}, perfiles: PERFILES_DEMO });
    const onCerrar = jest.fn();

    let arbol!: ReactTestRenderer;
    await act(async () => {
      arbol = create(<SelectorPerfilSheet abierto onCerrar={onCerrar} />);
    });

    expect(mockCargarPerfiles).toHaveBeenCalledTimes(1);
    expect(boton(arbol, 'Cambiar a perfil Comunicador')).toBeDefined();
    expect(boton(arbol, 'Cambiar a perfil Profesor')).toBeDefined();
    expect(boton(arbol, 'Cambiar a perfil Estudiante')).toBeDefined();

    await act(async () => {
      await boton(arbol, 'Cambiar a perfil Estudiante').props.onPress();
    });

    expect(mockCambiarPerfil).toHaveBeenCalledWith('perf-est');
    expect(onCerrar).toHaveBeenCalledTimes(1);
    expect(mockRouterReplace).toHaveBeenCalledWith('/');

    Platform.OS = originalOS;
    act(() => arbol.unmount());
  });

  it('cuando soloWeb=true filtra únicamente roles web y redirige a /gestion', async () => {
    const originalOS = Platform.OS;
    Platform.OS = 'web';
    mockCambiarPerfil.mockResolvedValueOnce({ token: 'tok', usuario: {}, perfiles: PERFILES_DEMO });
    const onCerrar = jest.fn();

    let arbol!: ReactTestRenderer;
    await act(async () => {
      arbol = create(<SelectorPerfilSheet abierto onCerrar={onCerrar} soloWeb />);
    });

    expect(
      arbol.root.findAllByProps({ accessibilityLabel: 'Cambiar a perfil Estudiante' }),
    ).toHaveLength(0);
    expect(
      arbol.root.findAllByProps({ accessibilityLabel: 'Cambiar a perfil Profesor' }),
    ).toHaveLength(0);
    expect(boton(arbol, 'Cambiar a perfil Dirección')).toBeDefined();

    await act(async () => {
      await boton(arbol, 'Cambiar a perfil Dirección').props.onPress();
    });

    expect(mockCambiarPerfil).toHaveBeenCalledWith('perf-adm');
    expect(mockRouterReplace).toHaveBeenCalledWith('/gestion');

    Platform.OS = originalOS;
    act(() => arbol.unmount());
  });
});
