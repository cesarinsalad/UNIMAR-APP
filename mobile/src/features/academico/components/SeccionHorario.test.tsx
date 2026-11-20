import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import type { MateriaActualDTO } from '../types';
import { SeccionHorario } from './SeccionHorario';

jest.mock('expo-router', () => ({
  router: { push: jest.fn() },
}));

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  default: { View: () => null },
  useReducedMotion: () => true,
}));

jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

jest.mock('../helpers', () => ({
  ...jest.requireActual('../helpers'),
  diaIsoHoy: () => 4,
}));

function materia(id: string, nombre: string, franjas: MateriaActualDTO['franjas']) {
  return {
    id,
    codigo: `COD-${id}`,
    nombre,
    creditos: 3,
    es_actual: true as const,
    profesor: 'Prof. Prueba',
    aula: 'A01',
    horario: '',
    cortes: [],
    franjas,
  };
}

const MATERIAS: MateriaActualDTO[] = [
  materia('auditoria', 'Auditoría de Sistemas', [
    { dia_semana: 4, aula: 'A40', hora_inicio: '11:50', hora_fin: '13:35' },
  ]),
  materia('simulacion', 'Simulación y Optimización', [
    { dia_semana: 4, aula: 'L04', hora_inicio: '10:20', hora_fin: '11:50' },
  ]),
  materia('investigacion', 'Trabajo de Investigación II', [
    { dia_semana: 1, aula: 'L05', hora_inicio: '11:50', hora_fin: '14:20' },
  ]),
];

function montar(): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <SeccionHorario
        actuales={MATERIAS}
        isPending={false}
        isError={false}
        isRefetching={false}
        onRefetch={jest.fn()}
        paddingBottom={104}
      />,
    );
  });

  const medibles = arbol.root.findAll((nodo) => typeof nodo.props.onLayout === 'function');
  act(() => {
    for (const nodo of medibles) {
      nodo.props.onLayout({ nativeEvent: { layout: { width: 260 } } });
    }
  });
  return arbol;
}

function pestanasDia(arbol: ReactTestRenderer): ReactTestInstance[] {
  return arbol.root.findAll(
    (nodo) =>
      nodo.props.accessibilityRole === 'tab' && typeof nodo.props.onPress === 'function',
  );
}

function pestanaPorDia(arbol: ReactTestRenderer, prefijo: string): ReactTestInstance {
  const encontrada = pestanasDia(arbol).find((nodo) =>
    String(nodo.props.accessibilityLabel).startsWith(prefijo),
  );
  if (!encontrada) throw new Error(`No se encontró la pestaña para "${prefijo}"`);
  return encontrada;
}

function cabeceraDia(arbol: ReactTestRenderer): string {
  return String(
    arbol.root.find((nodo) => nodo.props.accessibilityRole === 'header').props.children,
  );
}

function contieneTexto(arbol: ReactTestRenderer, texto: string): boolean {
  return arbol.root.findAll((nodo) => nodo.props.children === texto).length > 0;
}

function clases(arbol: ReactTestRenderer): string[] {
  return arbol.root
    .findAll(
      (nodo) =>
        nodo.props.accessibilityRole === 'button' &&
        typeof nodo.props.onPress === 'function' &&
        String(nodo.props.accessibilityLabel).includes('aula'),
    )
    .map((nodo) => String(nodo.props.accessibilityLabel));
}

describe('SeccionHorario — tira semanal y jornada recortada', () => {
  it('abre hoy (Jueves), muestra metadata de aula + profesor y oculta la cabecera Día', () => {
    const arbol = montar();

    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, 'Hoy')).toBe(true);
    expect(contieneTexto(arbol, 'Día')).toBe(false);
    expect(contieneTexto(arbol, 'Hora')).toBe(false);
    expect(contieneTexto(arbol, 'Aula L04 · Prof. Prueba')).toBe(true);
    expect(contieneTexto(arbol, 'Aula A40 · Prof. Prueba')).toBe(true);
    expect(clases(arbol)).toEqual([
      'Simulación y Optimización, Jueves, 10:20 am – 11:50 am, aula L04',
      'Auditoría de Sistemas, Jueves, 11:50 am – 01:35 pm, aula A40',
    ]);
    expect(arbol.root.findAll((nodo) => nodo.props.horizontal === true)).toHaveLength(0);

    act(() => arbol.unmount());
  });

  it('muestra las 7 pestañas (LUN–DOM) y salta en 1 toque a Lunes, Viernes y de vuelta a Hoy', () => {
    const arbol = montar();
    const tabs = pestanasDia(arbol);

    expect(tabs).toHaveLength(7);
    expect(tabs.map((t) => t.props.accessibilityState?.selected)).toEqual([
      false,
      false,
      false,
      true,
      false,
      false,
      false,
    ]);

    act(() => pestanaPorDia(arbol, 'Lunes').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Lunes');
    expect(contieneTexto(arbol, 'Hoy')).toBe(false);
    expect(clases(arbol)).toEqual([
      'Trabajo de Investigación II, Lunes, 11:50 am – 02:20 pm, aula L05',
    ]);

    act(() => pestanaPorDia(arbol, 'Viernes').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Viernes');
    expect(clases(arbol)).toEqual([]);
    expect(contieneTexto(arbol, 'Sin clases este día')).toBe(true);

    act(() => pestanaPorDia(arbol, 'Jueves').props.onPress());
    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, 'Hoy')).toBe(true);
    expect(clases(arbol)).toHaveLength(2);

    act(() => arbol.unmount());
  });
});
