import { StyleSheet } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { ThemedText, typography } from '@/shared/ui';
import { usePortada } from '../hooks/usePortada';
import type { Comunicado } from '../types';
import { NoticiaCard } from './NoticiaCard';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));
jest.mock('react-native-reanimated', () => {
  // El carrusel envuelve cada tarjeta en PressableScale (Animated.View): el
  // mock debe renderizar hijos, no un View vacío.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
  };
});
// El barrel de shared/ui arrastra Select → HojaInferior (TrueSheet ESM que
// Jest no transforma). A este test solo le importa la tarjeta.
jest.mock('@/shared/ui/HojaInferior', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    HojaInferior: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(View, null, children),
  };
});
jest.mock('../hooks/usePortada', () => ({
  usePortada: jest.fn(),
}));

const mockPortada = usePortada as jest.MockedFunction<typeof usePortada>;

function comunicado(titulo: string): Comunicado {
  return {
    id: 'com-1',
    titulo,
    cuerpo: 'Cuerpo del comunicado.',
    autorId: 'usr-1',
    tipo: 'COMUNICADO',
    decanatoEmisorId: null,
    estado: 'PUBLICADO',
    aprobadoPor: null,
    motivoRechazo: null,
    publicadoAt: '2026-11-16T10:00:00.000Z',
    programadoPara: null,
    expiraAt: null,
    imagenPath: null,
    imagenPie: null,
    categoria: 'CULTURA',
    autorNombre: 'Ana Administradora',
    createdAt: '2026-11-16T10:00:00.000Z',
    updatedAt: '2026-11-16T10:00:00.000Z',
    decanatoIds: [],
    carreraIds: [],
    trimestres: [],
  };
}

function montar(titulo: string): ReactTestRenderer {
  mockPortada.mockReturnValue({
    url: undefined,
    cargando: false,
    error: null,
  } as ReturnType<typeof usePortada>);

  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<NoticiaCard comunicado={comunicado(titulo)} />);
  });
  return arbol;
}

function estiloTitulo(arbol: ReactTestRenderer, titulo: string) {
  const [nodo] = arbol.root
    .findAllByType(ThemedText)
    .filter((texto) => texto.props.children === titulo);
  return StyleSheet.flatten(nodo?.props.style);
}

describe('NoticiaCard — alto fijo del carrusel', () => {
  // Regresión: el carrusel del Inicio dejaba bordes escalonados porque la
  // tarjeta medía según las líneas del título (1 o 2).
  it('un título de una línea reserva el mismo alto que uno de dos', () => {
    const TITULO_CORTO = 'Foro';
    const TITULO_LARGO =
      'Foro «Alianza por la Educación»: debate sobre la renovación curricular';

    const corto = estiloTitulo(montar(TITULO_CORTO), TITULO_CORTO);
    const largo = estiloTitulo(montar(TITULO_LARGO), TITULO_LARGO);

    expect(corto?.minHeight).toBe(typography.lineHeight.bodySm * 2);
    expect(largo?.minHeight).toBe(corto?.minHeight);
  });

  it('reserva la línea de la fecha aunque el comunicado no la tenga', () => {
    const arbol = montar('Sin fecha');
    const reservas = arbol.root.findAll(
      (nodo) =>
        typeof nodo.type === 'string' &&
        StyleSheet.flatten(nodo.props.style)?.minHeight === typography.lineHeight.caption,
    );

    expect(reservas).toHaveLength(1);
  });
});
