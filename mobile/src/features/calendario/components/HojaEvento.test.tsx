import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Evento } from '../types';
import { useEventoDetalle } from '../hooks/useEventoDetalle';
import { HojaEvento } from './HojaEvento';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), back: jest.fn() }),
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: () => null },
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

jest.mock('@/features/identidad/store/sesion.store', () => ({
  useSesionStore: (
    selector: (s: { usuario: { id: string; rol: string; decanato_id: number | null } | null }) => unknown,
  ) =>
    selector({
      usuario: { id: 'u-est', rol: 'ESTUDIANTE', decanato_id: 5 },
    }),
}));

jest.mock('../hooks/useEventoDetalle', () => ({
  useEventoDetalle: jest.fn(),
}));

jest.mock('../hooks/useMutacionEvento', () => ({
  useMutacionEvento: () => ({ mutateAsync: jest.fn(), isPending: false }),
}));

jest.mock('../hooks/useParticipacion', () => ({
  useParticipacion: () => ({
    agregar: { isPending: false, mutate: jest.fn() },
    quitar: { isPending: false, mutate: jest.fn() },
  }),
}));

const mockDetalle = useEventoDetalle as jest.MockedFunction<typeof useEventoDetalle>;

function makeEvento(overrides: Partial<Evento> = {}): Evento {
  return {
    id: 'evt-1',
    titulo: 'Programa de Formación',
    descripcion: 'Descripción del evento.',
    tipo: 'OFICIAL',
    usuarioId: 'u-com',
    inicioAt: '2026-10-07T16:00:00.000Z',
    finAt: null,
    diaCompleto: false,
    recordatorioMinutos: null,
    lugar: 'Salón de Conferencias I',
    organizadorNombre: 'Decanato de Ingeniería y Afines',
    createdAt: '2026-10-01T12:00:00.000Z',
    decanatoIds: [5],
    participo: false,
    ...overrides,
  };
}

function textos(arbol: ReactTestRenderer): string[] {
  return arbol.root
    .findAll((nodo) => typeof nodo.type === 'string' && typeof nodo.props.children === 'string')
    .map((nodo) => nodo.props.children as string);
}

function montar(evento: Evento): ReactTestRenderer {
  mockDetalle.mockReturnValue({
    data: evento,
    isPending: false,
    isError: false,
    error: null,
    refetch: jest.fn(),
  } as unknown as ReturnType<typeof useEventoDetalle>);

  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<HojaEvento eventoId={evento.id} onCerrar={jest.fn()} />);
  });
  return arbol;
}

describe('HojaEvento — sección Organizado por', () => {
  it('muestra el organizador real del decanato sin mostrar la audiencia ni "Dirigido a"', () => {
    const arbol = montar(
      makeEvento({
        tipo: 'OFICIAL',
        organizadorNombre: 'Decanato de Ingeniería y Afines',
        decanatoIds: [5],
      }),
    );

    const lista = textos(arbol);
    expect(lista).toContain('Organizado por');
    expect(lista).toContain('Decanato de Ingeniería y Afines');
    expect(lista).not.toContain('Decanato 5');
    expect(lista).not.toContain('Toda la universidad');
    expect(lista).not.toContain('Dirigido a');
    act(() => arbol.unmount());
  });

  it('muestra "UNIMAR" cuando el evento oficial lo organiza ADMIN (aunque tenga audiencia específica o vacía)', () => {
    const global = montar(
      makeEvento({
        tipo: 'OFICIAL',
        organizadorNombre: 'UNIMAR',
        decanatoIds: [],
      }),
    );
    const textosGlobal = textos(global);
    expect(textosGlobal).toContain('Organizado por');
    expect(textosGlobal).toContain('UNIMAR');
    expect(textosGlobal).not.toContain('Toda la universidad');
    expect(textosGlobal).not.toContain('Dirigido a');
    act(() => global.unmount());

    const dirigido = montar(
      makeEvento({
        tipo: 'OFICIAL',
        organizadorNombre: 'UNIMAR',
        decanatoIds: [2],
      }),
    );
    const textosDirigido = textos(dirigido);
    expect(textosDirigido).toContain('Organizado por');
    expect(textosDirigido).toContain('UNIMAR');
    expect(textosDirigido).not.toContain('Decanato 2');
    expect(textosDirigido).not.toContain('Dirigido a');
    act(() => dirigido.unmount());
  });

  it('cae a "UNIMAR" si organizadorNombre viene undefined', () => {
    const arbol = montar(
      makeEvento({
        tipo: 'OFICIAL',
        organizadorNombre: undefined,
        decanatoIds: [5],
      }),
    );

    const lista = textos(arbol);
    expect(lista).toContain('Organizado por');
    expect(lista).toContain('UNIMAR');
    expect(lista).not.toContain('Decanato 5');
    act(() => arbol.unmount());
  });

  it.each(['PERSONAL', 'INSTITUCIONAL', 'FERIADO'] as const)(
    'no muestra "Organizado por" en eventos %s',
    (tipo) => {
      const arbol = montar(makeEvento({ tipo, decanatoIds: [] }));
      expect(textos(arbol)).not.toContain('Organizado por');
      act(() => arbol.unmount());
    },
  );
});
