import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { buscarPlan, planesDeCarrera } from '../pensum/catalogo';
import { DetallePensum } from './DetallePensum';
import { SelectorPensum } from './SelectorPensum';

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: jest.requireActual('react-native').View },
  useReducedMotion: () => true,
}));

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

describe('SelectorPensum', () => {
  it('lista las dos versiones y entrega el plan elegido', () => {
    const planes = planesDeCarrera('Ingeniería de Sistemas');
    const onElegir = jest.fn();
    let arbol!: ReactTestRenderer;

    act(() => {
      arbol = create(<SelectorPensum planes={planes} onElegir={onElegir} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Ingeniería de Sistemas');
    expect(texto).toContain('Plan 17-6');
    expect(texto).toContain('Plan 17-5');
    expect(texto).toContain('12 trimestres · 202 UC');
    expect(texto).toContain('13 trimestres · 168 UC');
    expect(texto).toContain('Control de Estudios');

    const fila = arbol.root.find(
      (nodo) =>
        typeof nodo.props.accessibilityLabel === 'string' &&
        nodo.props.accessibilityLabel.includes('Plan 17-5') &&
        typeof nodo.props.onPress === 'function',
    );
    act(() => fila.props.onPress());

    expect(onElegir).toHaveBeenCalledTimes(1);
    expect(onElegir.mock.calls[0][0].id).toBe('ingenieria-de-sistemas-17-5');
  });
});

describe('DetallePensum', () => {
  it('abre el primer trimestre y deja el resto colapsado', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    expect(plan).not.toBeNull();
    let arbol!: ReactTestRenderer;

    act(() => {
      arbol = create(<DetallePensum plan={plan!} />);
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Plan 17-5');
    expect(texto).toContain('168 UC');
    expect(texto).toContain('horas teóricas');
    expect(texto).toContain('horas prácticas');
    expect(texto).toContain('total semanal');
    expect(texto).toContain('Trimestre I');
    expect(texto).toContain('Actividades Deportivas y Recreativas');
    expect(texto).toContain('1 UC');
    expect(texto).toContain('Otras opciones del plan');
    expect(texto).toContain('Modalidad de Grado I');
    expect(texto).toContain('7 opciones');
    expect(texto).not.toContain('Sin prelaciones');
    // El segundo trimestre está colapsado: su cabecera sí, sus materias no.
    expect(texto).toContain('Trimestre II');
    expect(texto).not.toContain('Álgebra Discreta');
  });

  it('convierte las reglas de créditos en texto natural al abrir Electiva', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    let arbol!: ReactTestRenderer;

    act(() => {
      arbol = create(<DetallePensum plan={plan!} />);
    });

    const cabecera = arbol.root.find(
      (nodo) =>
        nodo.props.accessibilityLabel === 'Electiva, 7 opciones' &&
        typeof nodo.props.onPress === 'function',
    );
    act(() => cabecera.props.onPress());

    const texto = textoCompleto(arbol);
    expect(texto).toContain('100 UC aprobadas');
    expect(texto).not.toContain('100 U.C.');
  });

  it('muestra las prelaciones inline, sin pill', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    let arbol!: ReactTestRenderer;

    act(() => {
      arbol = create(<DetallePensum plan={plan!} />);
    });

    const cabecera = arbol.root.find(
      (nodo) =>
        typeof nodo.props.accessibilityLabel === 'string' &&
        nodo.props.accessibilityLabel.startsWith('Trimestre II,') &&
        typeof nodo.props.onPress === 'function',
    );
    act(() => cabecera.props.onPress());

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Requiere:');
    expect(texto).toContain('Introducción a la Matemática');
    expect(texto).not.toContain('Requiere: IM0104360');
  });
});
