import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { ServicioTramite } from '../types';
import { FichaTramite } from './FichaTramite';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useSharedValue: (valor: unknown) => ({ value: valor, get: () => valor, set: () => {} }),
  useAnimatedStyle: (estilo: () => unknown) => estilo(),
  withTiming: (valor: unknown) => valor,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => true,
}));

const TRAMITE: ServicioTramite = {
  id: 'retiro-de-materia',
  tipo: 'tramite',
  titulo: 'Retiro de materia',
  descripcion: 'Retira una asignatura inscrita durante las primeras 3 semanas.',
  categoria: 'tramites',
  icono: 'retiro-materia',
  dirigidoA: 'Estudiantes con la asignatura inscrita en el trimestre en curso.',
  variantes: [
    {
      modalidad: 'presencial',
      pasos: ['Paso presencial uno', 'Paso presencial dos'],
    },
    { modalidad: 'online', pasos: ['Paso en línea uno'] },
  ],
  nota: 'Nota común del trámite.',
  contactos: [
    {
      etiqueta: 'Control de Estudios',
      tipo: 'email',
      valor: 'control.estudios@unimar.edu.ve',
      destino: 'mailto:control.estudios@unimar.edu.ve',
    },
  ],
  urlOficial: 'https://www.unimar.edu.ve/academic-procedures',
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

describe('FichaTramite', () => {
  it('arranca en presencial y cambia los pasos al elegir en línea', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FichaTramite tramite={TRAMITE} />);
    });

    expect(textoCompleto(arbol)).toContain('Paso presencial uno');
    expect(textoCompleto(arbol)).not.toContain('Paso en línea uno');
    expect(textoCompleto(arbol)).toContain('Nota común del trámite.');
    expect(textoCompleto(arbol)).toContain('control.estudios@unimar.edu.ve');

    const tabOnline = arbol.root.findAll(
      (nodo) =>
        nodo.props.accessibilityRole === 'tab' &&
        nodo.props.accessibilityLabel === 'En línea' &&
        typeof nodo.props.onPress === 'function',
    )[0];
    expect(tabOnline).toBeDefined();

    act(() => {
      tabOnline!.props.onPress();
    });

    expect(textoCompleto(arbol)).toContain('Paso en línea uno');
    expect(textoCompleto(arbol)).not.toContain('Paso presencial uno');

    act(() => arbol.unmount());
  });

  it('oculta el selector cuando el trámite tiene pasos comunes', () => {
    const sinVariantes: ServicioTramite = {
      ...TRAMITE,
      id: 'extra-creditos',
      variantes: undefined,
      pasos: ['Paso único uno', 'Paso único dos'],
      contactos: [],
    };

    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<FichaTramite tramite={sinVariantes} />);
    });

    expect(textoCompleto(arbol)).toContain('Paso único uno');
    expect(
      arbol.root.findAll((nodo) => nodo.props.accessibilityRole === 'tab'),
    ).toHaveLength(0);

    act(() => arbol.unmount());
  });
});
