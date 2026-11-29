import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { PressableScale } from '@/shared/ui/PressableScale';
import {
  SelectorSeccionClases,
  seccionClasesDesdeParam,
  type SeccionClases,
} from './SelectorSeccionClases';

function montar(seccion: SeccionClases, onSelect = jest.fn()): {
  arbol: ReactTestRenderer;
  onSelect: jest.Mock;
} {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<SelectorSeccionClases seccion={seccion} onSelect={onSelect} />);
  });
  return { arbol, onSelect };
}

function obtenerPestanas(arbol: ReactTestRenderer) {
  return arbol.root.findAll(
    (nodo) =>
      nodo.type === PressableScale &&
      nodo.props.accessibilityRole === 'tab' &&
      typeof nodo.props.onPress === 'function',
  );
}

describe('SelectorSeccionClases', () => {
  it('renderiza las 3 secciones en orden y marca la activa como selected', () => {
    const { arbol } = montar('horario');
    const tabs = obtenerPestanas(arbol);

    expect(tabs).toHaveLength(3);
    expect(tabs.map((t) => t.props.accessibilityLabel)).toEqual([
      'Horario',
      'Notas',
      'Calculadora',
    ]);
    expect(tabs.map((t) => t.props.accessibilityState?.selected)).toEqual([
      true,
      false,
      false,
    ]);

    act(() => arbol.unmount());
  });

  it('refleja la selección activa para Notas y Calculadora', () => {
    const notas = montar('notas');
    const tabsNotas = obtenerPestanas(notas.arbol);
    expect(tabsNotas.map((t) => t.props.accessibilityState?.selected)).toEqual([
      false,
      true,
      false,
    ]);
    act(() => notas.arbol.unmount());

    const calc = montar('calculadora');
    const tabsCalc = obtenerPestanas(calc.arbol);
    expect(tabsCalc.map((t) => t.props.accessibilityState?.selected)).toEqual([
      false,
      false,
      true,
    ]);
    act(() => calc.arbol.unmount());
  });

  it('dispara onSelect con la clave correspondiente al presionar cada pestaña', () => {
    const { arbol, onSelect } = montar('horario');
    const tabs = obtenerPestanas(arbol);

    act(() => {
      tabs[1]?.props.onPress();
    });
    expect(onSelect).toHaveBeenLastCalledWith('notas');

    act(() => {
      tabs[2]?.props.onPress();
    });
    expect(onSelect).toHaveBeenLastCalledWith('calculadora');

    act(() => {
      tabs[0]?.props.onPress();
    });
    expect(onSelect).toHaveBeenLastCalledWith('horario');

    act(() => arbol.unmount());
  });

  it('seccionClasesDesdeParam normaliza parámetros válidos y cae a horario por defecto', () => {
    expect(seccionClasesDesdeParam('horario')).toBe('horario');
    expect(seccionClasesDesdeParam('notas')).toBe('notas');
    expect(seccionClasesDesdeParam('calculadora')).toBe('calculadora');
    expect(seccionClasesDesdeParam('otro')).toBe('horario');
    expect(seccionClasesDesdeParam(undefined)).toBe('horario');
  });
});
