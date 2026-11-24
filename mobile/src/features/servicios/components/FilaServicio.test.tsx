import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { ServicioAcademico } from '../types';
import { FilaServicio } from './FilaServicio';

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

const ENLACE: ServicioAcademico = {
  id: 'calendario-academico',
  tipo: 'enlace',
  titulo: 'Calendario académico',
  descripcion: 'Fechas oficiales del trimestre',
  categoria: 'recursos',
  icono: 'calendario',
  url: 'https://www.unimar.edu.ve/academic-calendar',
};

const FICHA: ServicioAcademico = {
  id: 'becas',
  tipo: 'ficha',
  titulo: 'Becas estudiantiles',
  descripcion: 'Subvenciones trimestrales',
  categoria: 'apoyo',
  icono: 'becas',
  bloques: [],
};

function fila(arbol: ReactTestRenderer) {
  return arbol.root
    .findAllByProps({ accessibilityRole: 'button' })
    .find((nodo) => typeof nodo.props.onPress === 'function');
}

describe('FilaServicio', () => {
  it('anuncia que un enlace abre en el navegador', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FilaServicio servicio={ENLACE} onPress={jest.fn()} />);
    });

    const boton = fila(arbol);
    expect(boton).toBeDefined();
    expect(boton!.props.accessibilityLabel).toContain('Abre en el navegador');
    expect(boton!.props.accessibilityHint).toBe(
      'Abre el sitio web de la universidad',
    );

    act(() => arbol.unmount());
  });

  it('no anuncia navegador para una ficha interna', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FilaServicio servicio={FICHA} onPress={jest.fn()} />);
    });

    const boton = fila(arbol);
    expect(boton).toBeDefined();
    expect(boton!.props.accessibilityLabel).not.toContain('Abre en el navegador');
    expect(boton!.props.accessibilityHint).toBeUndefined();

    act(() => arbol.unmount());
  });
});
