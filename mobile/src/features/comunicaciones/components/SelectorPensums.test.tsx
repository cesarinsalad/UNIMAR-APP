import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { SelectorPensums, type PensumAudiencia } from './SelectorPensums';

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

const CARRERAS = [
  { id: 8, nombre: 'Administración' },
  { id: 10, nombre: 'Ingeniería de Sistemas' },
];

const PENSUMS: PensumAudiencia[] = [
  { id: 11, carreraId: 8, codigo: '11-4', nombre: 'Administración 11-4' },
  { id: 12, carreraId: 8, codigo: '11-5', nombre: 'Administración 11-5' },
  { id: 15, carreraId: 10, codigo: '17-5', nombre: 'Ingeniería de Sistemas 17-5' },
  { id: 16, carreraId: 10, codigo: '17-6', nombre: 'Ingeniería de Sistemas 17-6' },
];

function montar(
  overrides: Partial<Parameters<typeof SelectorPensums>[0]> = {},
): { arbol: ReactTestRenderer; onChange: jest.Mock } {
  const onChange = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <SelectorPensums
        seleccionados={[]}
        pensumsDisponibles={PENSUMS}
        carreras={CARRERAS}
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

describe('SelectorPensums', () => {
  it('lista vacía resume "Todos los pensums" y marca esa opción', () => {
    const { arbol } = montar({ seleccionados: [] });

    expect(trigger(arbol, 'Pensum: Todos los pensums')).toBeDefined();
    expect(opcion(arbol, 'Todos los pensums').props.accessibilityState.checked).toBe(true);
    act(() => arbol.unmount());
  });

  it('tocar un plan lo agrega y tocar "Todos los pensums" limpia la selección', () => {
    const { arbol, onChange } = montar({ seleccionados: [15] });

    expect(trigger(arbol, 'Pensum: Ingeniería de Sistemas 17-5')).toBeDefined();
    act(() => opcion(arbol, 'Ingeniería de Sistemas 17-6 (17-6)').props.onPress());
    expect(onChange).toHaveBeenCalledWith([15, 16]);

    act(() => opcion(arbol, 'Todos los pensums').props.onPress());
    expect(onChange).toHaveBeenCalledWith([]);
    act(() => arbol.unmount());
  });

  it('resume el conteo cuando hay más de un plan seleccionado', () => {
    const { arbol } = montar({ seleccionados: [15, 16] });

    expect(trigger(arbol, 'Pensum: 2 pensums')).toBeDefined();
    act(() => arbol.unmount());
  });
});
