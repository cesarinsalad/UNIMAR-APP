
import { Linking } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { ServicioFicha } from '../types';
import { FichaDetalle } from './FichaDetalle';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => true,
}));

const FICHA: ServicioFicha = {
  id: 'becas',
  tipo: 'ficha',
  titulo: 'Becas estudiantiles',
  descripcion: 'Subvenciones trimestrales sobre la matrícula.',
  categoria: 'apoyo',
  icono: 'becas',
  bloques: [
    { tipo: 'subtitulo', texto: 'Becas disponibles' },
    {
      tipo: 'lista',
      items: ['Beca Aprendizaje: exonera el 70 % de la matrícula.'],
    },
    {
      tipo: 'aviso',
      texto: 'La beca dura un trimestre y se renueva según tu rendimiento.',
    },
    {
      tipo: 'enlaces',
      titulo: 'Planillas de pregrado',
      items: [
        {
          etiqueta: 'Solicitud de Becas',
          url: 'https://www.unimar.edu.ve/docs-unimar/templates/planilla-solicitud-beca.pdf',
        },
      ],
    },
    {
      tipo: 'contactos',
      items: [
        {
          etiqueta: 'Bienestar Estudiantil',
          tipo: 'email',
          valor: 'bienestar.estudiantil@unimar.edu.ve',
          destino: 'mailto:bienestar.estudiantil@unimar.edu.ve',
        },
      ],
    },
  ],
  urlOficial: 'https://www.unimar.edu.ve/student-scholarships',
};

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

describe('FichaDetalle', () => {
  const openURL = jest.spyOn(Linking, 'openURL');

  afterEach(() => {
    openURL.mockReset();
  });

  it('renderiza los bloques y abre enlaces y contactos', () => {
    openURL.mockResolvedValue(undefined);

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FichaDetalle ficha={FICHA} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Becas disponibles');
    expect(texto).toContain('Beca Aprendizaje: exonera el 70 % de la matrícula.');
    expect(texto).toContain('La beca dura un trimestre');
    expect(texto).toContain('Planillas de pregrado');
    expect(texto).toContain('Solicitud de Becas');
    expect(texto).toContain('bienestar.estudiantil@unimar.edu.ve');

    const enlace = arbol.root
      .findAllByProps({ accessibilityLabel: 'Solicitud de Becas' })
      .find((nodo) => typeof nodo.props.onPress === 'function');
    const contacto = arbol.root
      .findAllByProps({
        accessibilityLabel:
          'Bienestar Estudiantil: bienestar.estudiantil@unimar.edu.ve',
      })
      .find((nodo) => typeof nodo.props.onPress === 'function');
    expect(enlace).toBeDefined();
    expect(contacto).toBeDefined();

    act(() => {
      enlace!.props.onPress();
    });
    expect(openURL).toHaveBeenCalledWith(
      'https://www.unimar.edu.ve/docs-unimar/templates/planilla-solicitud-beca.pdf',
    );

    act(() => {
      contacto!.props.onPress();
    });
    expect(openURL).toHaveBeenCalledWith('mailto:bienestar.estudiantil@unimar.edu.ve');

    act(() => arbol.unmount());
  });
});
