import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { SelectorTrimestres } from './SelectorTrimestres';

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

function montar(
  overrides: Partial<Parameters<typeof SelectorTrimestres>[0]> = {},
): { arbol: ReactTestRenderer; onChange: jest.Mock } {
  const onChange = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <SelectorTrimestres
        seleccionados={[]}
        onChange={onChange}
        {...overrides}
      />,
    );
  });
  return { arbol, onChange };
}

function opcion(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findByProps({
    accessibilityRole: 'checkbox',
    accessibilityLabel: etiqueta,
  });
}

function trigger(arbol: ReactTestRenderer, etiqueta: string) {
  return arbol.root.findByProps({
    accessibilityRole: 'button',
    accessibilityLabel: etiqueta,
  });
}

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return (
    arbol.root.findAll(
      (nodo) => typeof nodo.type === 'string' && nodo.props.children === texto,
    ).length > 0
  );
}

describe('SelectorTrimestres', () => {
  it('lista vacía resume "Todos los trimestres y egresados" y muestra numeración romana', () => {
    const { arbol } = montar({ seleccionados: [] });

    expect(trigger(arbol, 'Trimestre: Todos los trimestres y egresados')).toBeDefined();
    expect(
      opcion(arbol, 'Todos los trimestres y egresados').props.accessibilityState.checked,
    ).toBe(true);
    expect(contieneTexto(arbol, 'Trimestres (I al XII)')).toBe(true);
    expect(contieneTexto(arbol, 'I')).toBe(true);
    expect(contieneTexto(arbol, 'IV')).toBe(true);
    expect(contieneTexto(arbol, 'IX')).toBe(true);
    expect(contieneTexto(arbol, 'XII')).toBe(true);
    act(() => arbol.unmount());
  });

  it('permite seleccionar solo Egresados o combinar trimestres con Egresados en orden', () => {
    const { arbol, onChange } = montar({ seleccionados: ['EGRESADO'] });

    expect(trigger(arbol, 'Trimestre: Egresados')).toBeDefined();
    expect(opcion(arbol, 'Egresados').props.accessibilityState.checked).toBe(true);

    act(() => opcion(arbol, 'Trimestre XII').props.onPress());
    expect(onChange).toHaveBeenCalledWith(['12', 'EGRESADO']);

    act(() => opcion(arbol, 'Todos los trimestres y egresados').props.onPress());
    expect(onChange).toHaveBeenCalledWith([]);
    act(() => arbol.unmount());
  });

  it('resume múltiples selecciones y desmarca al volver a tocar', () => {
    const { arbol, onChange } = montar({ seleccionados: ['1', '12', 'EGRESADO'] });

    expect(trigger(arbol, 'Trimestre: 2 trim. y egresados')).toBeDefined();
    act(() => opcion(arbol, 'Trimestre I').props.onPress());
    expect(onChange).toHaveBeenCalledWith(['12', 'EGRESADO']);
    act(() => arbol.unmount());
  });
});
