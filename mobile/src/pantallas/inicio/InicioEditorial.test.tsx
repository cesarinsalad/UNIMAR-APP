import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import type { Comunicado } from '@/features/comunicaciones/types';
import { InicioEditorial } from './InicioEditorial';

const mockPush = jest.fn();
const mockRefrescar = jest.fn();

const PUBLICACION: Comunicado = {
  id: 'com-ultimo',
  titulo: 'Recital EPIC: The Musical',
  cuerpo: 'Cuerpo',
  autorId: 'u-flavio',
  tipo: 'COMUNICADO',
  decanatoEmisorId: null,
  estado: 'PUBLICADO',
  aprobadoPor: null,
  motivoRechazo: null,
  publicadoAt: '2026-11-20T10:00:00.000Z',
  programadoPara: null,
  expiraAt: null,
  imagenPath: null,
  imagenPie: null,
  categoria: 'CULTURA',
  autorNombre: 'Flavio Rosales',
  createdAt: '2026-11-20T09:00:00.000Z',
  updatedAt: '2026-11-20T10:00:00.000Z',
  decanatoIds: [],
  lecturasCount: 34,
};

const OTRA_NOTICIA: Comunicado = {
  ...PUBLICACION,
  id: 'com-otra',
  titulo: 'Jornada de orientación',
  autorId: 'u-ana',
};

let mockPublicacion = {
  data: PUBLICACION as Comunicado | null,
  isPending: false,
  isError: false,
  refetch: jest.fn(),
};
let mockFeed = {
  data: {
    pages: [{ items: [PUBLICACION, OTRA_NOTICIA], total: 2 }],
    pageParams: [0],
  },
  isPending: false,
  isError: false,
  refetch: jest.fn(),
};
let mockModalProps: { comunicado: { id: string } | null } | null = null;

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
  },
}));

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
    HojaInferior: ({ children }: { children?: React.ReactNode }) =>
      React.createElement(View, null, children),
  };
});

jest.mock('@/features/identidad/store/sesion.store', () => ({
  useSesionStore: (
    selector: (estado: { usuario: { id: string; nombre: string } }) => unknown,
  ) => selector({ usuario: { id: 'u-flavio', nombre: 'Flavio Rosales' } }),
}));

jest.mock('@/shared/lib/useRefrescarQueries', () => ({
  useRefrescarQueries: () => ({ refrescando: false, refrescar: mockRefrescar }),
}));

jest.mock('@/features/comunicaciones/hooks/useUltimoComunicadoPublicado', () => ({
  useUltimoComunicadoPublicado: () => mockPublicacion,
}));

jest.mock('@/features/comunicaciones/hooks/useComunicadosFeed', () => ({
  useComunicadosFeed: () => mockFeed,
}));

jest.mock('@/features/comunicaciones/hooks/estadisticas', () => {
  const actual = jest.requireActual('@/features/comunicaciones/hooks/estadisticas');
  return {
    ...actual,
    useEstadisticas: () => ({
      data: { lecturas: 34, interesados: 12, audiencia: 50 },
      isPending: false,
      isError: false,
      refetch: jest.fn(),
    }),
  };
});

jest.mock('@/features/comunicaciones/components/NoticiaCard', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { Text } = require('react-native');
  return {
    NoticiaCard: ({ comunicado }: { comunicado: Comunicado }) =>
      React.createElement(Text, null, `NOTICIA:${comunicado.titulo}`),
  };
});

jest.mock('@/features/comunicaciones/components/ModalEstadisticasComunicado', () => ({
  ModalEstadisticasComunicado: (props: typeof mockModalProps) => {
    mockModalProps = props;
    return null;
  },
}));

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return (
    arbol.root.findAll(
      (nodo) => typeof nodo.type === 'string' && nodo.props.children === texto,
    ).length > 0
  );
}

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<InicioEditorial />);
  });
  return arbol;
}

describe('InicioEditorial', () => {
  beforeEach(() => {
    mockPush.mockReset();
    mockRefrescar.mockReset();
    mockModalProps = null;
    mockPublicacion = {
      data: PUBLICACION,
      isPending: false,
      isError: false,
      refetch: jest.fn(),
    };
    mockFeed = {
      data: {
        pages: [{ items: [PUBLICACION, OTRA_NOTICIA], total: 2 }],
        pageParams: [0],
      },
      isPending: false,
      isError: false,
      refetch: jest.fn(),
    };
  });

  it('saluda y muestra el impacto real de la última publicación', () => {
    const arbol = montar();

    expect(contieneTexto(arbol, 'Inicio')).toBe(true);
    expect(
      contieneTexto(arbol, 'Hola Flavio, esto es lo que está pasando en tu comunidad.'),
    ).toBe(true);
    expect(contieneTexto(arbol, PUBLICACION.titulo)).toBe(true);
    expect(contieneTexto(arbol, '68,0%')).toBe(true);
    expect(contieneTexto(arbol, 'de tu audiencia abrió la publicación')).toBe(true);
    expect(contieneTexto(arbol, '34 de 50 leyeron · 12 relevantes')).toBe(false);
    expect(
      arbol.root.findAllByProps({ accessibilityRole: 'progressbar' }),
    ).toHaveLength(0);

    act(() => arbol.unmount());
  });

  it('no repite la publicación destacada en noticias ni renderiza eventos', () => {
    const arbol = montar();

    expect(contieneTexto(arbol, `NOTICIA:${PUBLICACION.titulo}`)).toBe(false);
    expect(contieneTexto(arbol, `NOTICIA:${OTRA_NOTICIA.titulo}`)).toBe(true);
    expect(contieneTexto(arbol, 'Próximos en el campus')).toBe(false);

    act(() => arbol.unmount());
  });

  it('abre la publicación desde el enlace secundario', () => {
    const arbol = montar();
    const enlace = arbol.root.findByProps({
      accessibilityRole: 'link',
      accessibilityLabel: 'Ver publicación',
    });

    act(() => enlace.props.onPress());

    expect(mockPush).toHaveBeenCalledWith(`/comunicados/${PUBLICACION.id}`);

    act(() => arbol.unmount());
  });

  it('abre el modal de estadísticas desde el card', () => {
    const arbol = montar();
    const boton = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Ver estadísticas',
    });

    act(() => boton.props.onPress());

    expect(mockModalProps?.comunicado).toEqual({
      id: PUBLICACION.id,
      titulo: PUBLICACION.titulo,
    });

    act(() => arbol.unmount());
  });

  it('invita a crear la primera publicación y muestra vacíos serenos', () => {
    mockPublicacion.data = null;
    mockFeed.data = { pages: [{ items: [], total: 0 }], pageParams: [0] };
    const arbol = montar();

    expect(contieneTexto(arbol, 'Tu primera publicación empieza aquí')).toBe(true);
    expect(contieneTexto(arbol, 'Sin novedades por ahora')).toBe(true);

    const crear = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Crear comunicado',
    });
    act(() => crear.props.onPress());
    expect(mockPush).toHaveBeenCalledWith('/comunicados/nuevo');

    act(() => arbol.unmount());
  });
});
