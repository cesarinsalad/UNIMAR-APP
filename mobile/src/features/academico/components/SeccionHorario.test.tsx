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

function boton(arbol: ReactTestRenderer, etiqueta: string): ReactTestInstance {
  const encontrados = arbol.root.findAll(
    (nodo) =>
      nodo.props.accessibilityLabel === etiqueta && typeof nodo.props.onPress === 'function',
  );
  const primero = encontrados[0];
  if (!primero) throw new Error(`No se encontró el botón "${etiqueta}"`);
  return primero;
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

describe('SeccionHorario — navegación por jornada', () => {
  it('abre hoy y cambia de día con las flechas', () => {
    const arbol = montar();

    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, '2 clases')).toBe(false);
    expect(contieneTexto(arbol, 'Hoy')).toBe(true);
    expect(clases(arbol)).toEqual([
      'Simulación y Optimización, Jueves, 10:20 am – 11:50 am, aula L04',
      'Auditoría de Sistemas, Jueves, 11:50 am – 01:35 pm, aula A40',
    ]);
    expect(arbol.root.findAll((nodo) => nodo.props.horizontal === true)).toHaveLength(0);

    act(() => boton(arbol, 'Día siguiente: Viernes').props.onPress());

    expect(cabeceraDia(arbol)).toBe('Viernes');
    expect(contieneTexto(arbol, 'Hoy')).toBe(false);
    expect(clases(arbol)).toEqual([]);

    act(() => boton(arbol, 'Volver a hoy').props.onPress());

    expect(cabeceraDia(arbol)).toBe('Jueves');
    expect(contieneTexto(arbol, '2 clases')).toBe(false);
    expect(contieneTexto(arbol, 'Hoy')).toBe(true);

    act(() => arbol.unmount());
  });

  it('recorre la semana con flechas y deshabilita los extremos', () => {
    const arbol = montar();

    for (const etiqueta of ['Miércoles', 'Martes', 'Lunes']) {
      act(() => boton(arbol, `Día anterior: ${etiqueta}`).props.onPress());
    }

    expect(cabeceraDia(arbol)).toBe('Lunes');
    expect(contieneTexto(arbol, '1 clase')).toBe(false);

    const anteriorDeshabilitado = boton(arbol, 'Día anterior no disponible');
    expect(anteriorDeshabilitado.props.accessibilityState?.disabled).toBe(true);
    act(() => anteriorDeshabilitado.props.onPress());
    expect(cabeceraDia(arbol)).toBe('Lunes');

    for (const etiqueta of ['Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']) {
      act(() => boton(arbol, `Día siguiente: ${etiqueta}`).props.onPress());
    }

    expect(cabeceraDia(arbol)).toBe('Domingo');

    const siguienteDeshabilitado = boton(arbol, 'Día siguiente no disponible');
    expect(siguienteDeshabilitado.props.accessibilityState?.disabled).toBe(true);
    act(() => siguienteDeshabilitado.props.onPress());
    expect(cabeceraDia(arbol)).toBe('Domingo');

    act(() => arbol.unmount());
  });

  it('comunica un día sin sesiones sin perder la navegación', () => {
    const arbol = montar();

    act(() => boton(arbol, 'Día siguiente: Viernes').props.onPress());

    expect(cabeceraDia(arbol)).toBe('Viernes');
    expect(clases(arbol)).toEqual([]);
    expect(contieneTexto(arbol, 'Sin clases este día')).toBe(true);
    expect(boton(arbol, 'Volver a hoy')).toBeTruthy();

    act(() => arbol.unmount());
  });
});
