import { act, create, type ReactTestRenderer } from 'react-test-renderer';
import {
  AirplaneTiltIcon,
  BrainIcon,
  BriefcaseIcon,
  BroadcastIcon,
  CalculatorIcon,
  ChalkboardTeacherIcon,
  CpuIcon,
  FactoryIcon,
  GraduationCapIcon,
  PenNibIcon,
  ScalesIcon,
  TranslateIcon,
} from 'phosphor-react-native';

import {
  SelectorCarreras,
  iconoDeCarrera,
  type CarreraAudiencia,
} from './SelectorCarreras';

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
  { id: 3, nombre: 'Ciencias Económicas y Sociales' },
  { id: 5, nombre: 'Ingeniería y Afines' },
];

const CARRERAS: CarreraAudiencia[] = [
  { id: 8, decanatoId: 3, nombre: 'Administración' },
  { id: 10, decanatoId: 5, nombre: 'Ingeniería de Sistemas' },
  { id: 11, decanatoId: 5, nombre: 'Ingeniería Industrial' },
];

function montar(
  overrides: Partial<Parameters<typeof SelectorCarreras>[0]> = {},
): { arbol: ReactTestRenderer; onChange: jest.Mock } {
  const onChange = jest.fn();
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <SelectorCarreras
        seleccionadas={[]}
        carrerasDisponibles={CARRERAS}
        decanatos={DECANATOS}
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

describe('SelectorCarreras', () => {
  it('lista vacía resume "Todas las carreras" y marca esa opción', () => {
    const { arbol } = montar({ seleccionadas: [] });

    expect(trigger(arbol, 'Carreras: Todas las carreras')).toBeDefined();
    expect(opcion(arbol, 'Todas las carreras').props.accessibilityState.checked).toBe(true);
    act(() => arbol.unmount());
  });

  it('tocar una carrera la agrega y tocar "Todas las carreras" limpia la selección', () => {
    const { arbol, onChange } = montar({ seleccionadas: [10] });

    expect(trigger(arbol, 'Carreras: Ingeniería de Sistemas')).toBeDefined();
    act(() => opcion(arbol, 'Ingeniería Industrial').props.onPress());
    expect(onChange).toHaveBeenCalledWith([10, 11]);

    act(() => opcion(arbol, 'Todas las carreras').props.onPress());
    expect(onChange).toHaveBeenCalledWith([]);
    act(() => arbol.unmount());
  });

  it('agrupa por decanato cuando hay múltiples decanatos y resume conteo cuando > 1', () => {
    const { arbol } = montar({ seleccionadas: [8, 10] });

    expect(trigger(arbol, 'Carreras: 2 carreras')).toBeDefined();
    expect(contieneTexto(arbol, 'Ciencias Económicas y Sociales')).toBe(true);
    expect(contieneTexto(arbol, 'Ingeniería y Afines')).toBe(true);
    expect(contieneTexto(arbol, 'Administración · Ingeniería de Sistemas')).toBe(true);
    act(() => arbol.unmount());
  });

  it('asigna un icono de Phosphor específico a cada carrera y birrete como fallback', () => {
    expect(iconoDeCarrera('Artes, mención Diseño Gráfico')).toBe(PenNibIcon);
    expect(iconoDeCarrera('Idiomas Modernos')).toBe(TranslateIcon);
    expect(iconoDeCarrera('Psicología, mención Intervención Social')).toBe(BrainIcon);
    expect(iconoDeCarrera('Educación Integral')).toBe(ChalkboardTeacherIcon);
    expect(iconoDeCarrera('Comunicación Social')).toBe(BroadcastIcon);
    expect(iconoDeCarrera('Turismo')).toBe(AirplaneTiltIcon);
    expect(iconoDeCarrera('Derecho')).toBe(ScalesIcon);
    expect(iconoDeCarrera('Administración')).toBe(BriefcaseIcon);
    expect(iconoDeCarrera('Contaduría Pública')).toBe(CalculatorIcon);
    expect(iconoDeCarrera('Ingeniería de Sistemas')).toBe(CpuIcon);
    expect(iconoDeCarrera('Ingeniería Industrial')).toBe(FactoryIcon);
    expect(iconoDeCarrera('Nueva Carrera Desconocida')).toBe(GraduationCapIcon);
  });
});
