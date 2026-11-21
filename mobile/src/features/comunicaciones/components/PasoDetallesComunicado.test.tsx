import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { PasoDetallesComunicado } from './PasoDetallesComunicado';

// Skeleton usa useReducedMotion de Reanimated: en Jest no hay worklets.
jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: () => null },
  useReducedMotion: () => true,
}));

// La hoja nativa (TrueSheet) trae ESM que Jest no transforma: se sustituye
// por un contenedor que expone el render prop con `cerrar`.
jest.mock('@/shared/ui/HojaInferior', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const React = require('react');
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    HojaInferior: ({
      children,
    }: {
      children?: (hoja: { cerrar: () => void }) => React.ReactNode;
    }) =>
      React.createElement(
        View,
        null,
        typeof children === 'function'
          ? children({ cerrar: () => undefined })
          : children,
      ),
  };
});

const DECANATOS = [
  { id: 1, nombre: 'Estudios Generales' },
  { id: 2, nombre: 'Ingeniería y Afines' },
];

function montar(
  overrides: Partial<Parameters<typeof PasoDetallesComunicado>[0]> = {},
): {
  arbol: ReactTestRenderer;
  props: Parameters<typeof PasoDetallesComunicado>[0];
} {
  const props: Parameters<typeof PasoDetallesComunicado>[0] = {
    portadaUri: null,
    onElegirPortada: jest.fn(),
    onQuitarPortada: jest.fn(),
    tipo: 'COMUNICADO',
    onCambiarTipo: jest.fn(),
    tipoBloqueado: false,
    seleccion: [],
    seleccionEfectiva: [],
    rol: 'ADMIN',
    decanatoUsuario: null,
    decanatos: DECANATOS,
    onCambiarAudiencia: jest.fn(),
    categoria: null,
    onCambiarCategoria: jest.fn(),
    adjuntosExistentes: [],
    adjuntosNuevos: [],
    adjuntosPorEliminar: [],
    onAgregarAdjuntos: jest.fn(),
    onQuitarAdjuntoNuevo: jest.fn(),
    onMarcarAdjuntoExistente: jest.fn(),
    onDesmarcarAdjuntoExistente: jest.fn(),
    editable: true,
    ...overrides,
  };
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<PasoDetallesComunicado {...props} />);
  });
  return { arbol, props };
}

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

describe('PasoDetallesComunicado', () => {
  it('no renderiza la tarjeta ni el botón de Documento para volver al contenido', () => {
    const { arbol } = montar();

    expect(contieneTexto(arbol, 'Documento')).toBe(false);
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Editar el contenido del documento',
      ).length,
    ).toBe(0);
    act(() => arbol.unmount());
  });

  it('sin portada ofrece elegir imagen desde la galería', () => {
    const { arbol, props } = montar();

    expect(contieneTexto(arbol, 'Añadir una portada')).toBe(true);
    act(() => boton(arbol, 'Elegir imagen').props.onPress());
    expect(props.onElegirPortada).toHaveBeenCalledWith(false);
    act(() => arbol.unmount());
  });

  it('mientras la portada guardada firma su URL muestra el skeleton', () => {
    const { arbol } = montar({ portadaUri: null, cargandoPortada: true });

    expect(
      arbol.root.findAllByProps({ testID: 'portada-skeleton' }).length,
    ).toBeGreaterThan(0);
    expect(contieneTexto(arbol, 'Añadir una portada')).toBe(false);
    act(() => arbol.unmount());
  });

  it('con portada muestra las acciones de cambiar y quitar', () => {
    const { arbol, props } = montar({ portadaUri: 'file:///tmp/portada.jpg' });

    expect(contieneTexto(arbol, 'Añadir una portada')).toBe(false);
    act(() => boton(arbol, 'Quitar').props.onPress());
    expect(props.onQuitarPortada).toHaveBeenCalled();
    act(() => arbol.unmount());
  });

  it('ADMIN ve el selector de audiencia con el resumen actual', () => {
    const { arbol } = montar({ seleccionEfectiva: [] });

    expect(boton(arbol, 'Audiencia: Toda la universidad')).toBeDefined();
    act(() => arbol.unmount());
  });

  it('COMUNICADOR ve su decanato como audiencia fija', () => {
    const { arbol } = montar({
      rol: 'COMUNICADOR',
      decanatoUsuario: 2,
      decanatos: DECANATOS,
    });

    expect(contieneTexto(arbol, 'Tu decanato')).toBe(true);
    expect(
      contieneTexto(
        arbol,
        'Se notificará y destacará en Ingeniería y Afines; podrá leerlo toda la universidad.',
      ),
    ).toBe(true);
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Toda la universidad',
      ).length,
    ).toBe(0);
    act(() => arbol.unmount());
  });

  it('COMUNICADOR puede alternar a aviso y ve su alcance restringido', () => {
    const { arbol, props } = montar({
      rol: 'COMUNICADOR',
      decanatoUsuario: 2,
      decanatos: DECANATOS,
    });

    const toggle = arbol.root.findByProps({
      accessibilityLabel: 'Publicar como aviso de decanato',
    });
    act(() => toggle.props.onValueChange(true));

    expect(props.onCambiarTipo).toHaveBeenCalledWith('AVISO_DECANATO');
    act(() => arbol.unmount());
  });

  it('ADMIN no ve el toggle de aviso', () => {
    const { arbol } = montar();

    expect(
      arbol.root.findAllByProps({
        accessibilityLabel: 'Publicar como aviso de decanato',
      }),
    ).toHaveLength(0);
    act(() => arbol.unmount());
  });

  it('ADMIN editando un aviso ve el emisor bloqueado, no el selector global', () => {
    const { arbol } = montar({
      tipo: 'AVISO_DECANATO',
      seleccion: [2],
      seleccionEfectiva: [2],
      tipoBloqueado: true,
    });

    expect(contieneTexto(arbol, 'Decanato emisor')).toBe(true);
    expect(
      contieneTexto(
        arbol,
        'Solo los estudiantes de Ingeniería y Afines pueden leer este aviso.',
      ),
    ).toBe(true);
    expect(
      arbol.root.findAll(
        (nodo) => nodo.props.accessibilityLabel === 'Audiencia: Toda la universidad',
      ),
    ).toHaveLength(0);
    act(() => arbol.unmount());
  });

  it('muestra los errores de audiencia y portada', () => {
    const { arbol } = montar({
      seleccion: null,
      seleccionEfectiva: null,
      errorAudiencia: 'Elige toda la universidad o al menos un decanato.',
      errorPortada: 'Permite el acceso a las fotos.',
    });

    expect(
      contieneTexto(arbol, 'Elige toda la universidad o al menos un decanato.'),
    ).toBe(true);
    expect(contieneTexto(arbol, 'Permite el acceso a las fotos.')).toBe(true);
    act(() => arbol.unmount());
  });

  it('muestra el selector de categoría y aplica la elegida', () => {
    const { arbol, props } = montar();

    // La hoja inferior está mockeada y expone sus opciones directamente.
    act(() => boton(arbol, 'Cultura').props.onPress());

    expect(props.onCambiarCategoria).toHaveBeenCalledWith('CULTURA');
    act(() => arbol.unmount());
  });

  it('incluye la sección de adjuntos con los archivos existentes', () => {
    const { arbol } = montar({
      adjuntosExistentes: [
        {
          id: 'adj-1',
          comunicadoId: 'com-1',
          storagePath: 'com-1/reglamento.pdf',
          nombre: 'reglamento.pdf',
          mimeType: 'application/pdf',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    expect(contieneTexto(arbol, 'Adjuntos')).toBe(true);
    expect(contieneTexto(arbol, 'reglamento.pdf')).toBe(true);
    act(() => arbol.unmount());
  });

  it('muestra Nivel 2 (Carreras) y Nivel 3 (Trimestre) en cascada cuando el decanato tiene carreras', () => {
    const onCambiarCarreras = jest.fn();
    const onCambiarTrimestres = jest.fn();
    const { arbol } = montar({
      rol: 'COMUNICADOR',
      decanatoUsuario: 2,
      decanatos: DECANATOS,
      carreras: [
        { id: 10, decanatoId: 2, nombre: 'Ingeniería de Sistemas' },
        { id: 11, decanatoId: 2, nombre: 'Ingeniería Industrial' },
      ],
      carreraIds: [10],
      trimestres: ['12', 'EGRESADO'],
      onCambiarCarreras,
      onCambiarTrimestres,
    });

    expect(contieneTexto(arbol, 'Carreras (opcional)')).toBe(true);
    expect(contieneTexto(arbol, 'Trimestre (opcional)')).toBe(true);
    expect(boton(arbol, 'Carreras: Ingeniería de Sistemas')).toBeDefined();
    expect(boton(arbol, 'Trimestre: 1 trim. y egresados')).toBeDefined();
    act(() => arbol.unmount());
  });

  it('omite Nivel 2 (Carreras) cuando el decanato no tiene carreras (p. ej. Estudios Generales) pero conserva Nivel 3', () => {
    const { arbol } = montar({
      rol: 'ADMIN',
      seleccion: [1],
      seleccionEfectiva: [1],
      decanatos: DECANATOS,
      carreras: [{ id: 10, decanatoId: 2, nombre: 'Ingeniería de Sistemas' }],
    });

    expect(contieneTexto(arbol, 'Carreras (opcional)')).toBe(false);
    expect(contieneTexto(arbol, 'Trimestre (opcional)')).toBe(true);
    act(() => arbol.unmount());
  });
});
