import { StyleSheet, Text } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { fontFamily } from '@/shared/ui/theme';
import { ThemedText } from '@/shared/ui/ThemedText';

import { useEstadisticas } from '../hooks/estadisticas';
import { AnilloPorcentaje } from './estadisticas/AnilloPorcentaje';
import { ModalEstadisticasComunicado } from './ModalEstadisticasComunicado';

jest.mock('../hooks/estadisticas', () => {
  const actual = jest.requireActual('../hooks/estadisticas');
  return { ...actual, useEstadisticas: jest.fn() };
});
jest.mock('@/shared/ui/useMovimientoReducido', () => ({
  useMovimientoReducido: () => true,
}));

const mockEstadisticas = useEstadisticas as jest.MockedFunction<typeof useEstadisticas>;

function preparar(estado: {
  data?: { lecturas: number; interesados: number; audiencia: number };
  isPending?: boolean;
  isError?: boolean;
  refetch?: jest.Mock;
}) {
  const refetch = estado.refetch ?? jest.fn();
  mockEstadisticas.mockReturnValue({
    data: estado.data,
    isPending: estado.isPending ?? false,
    isError: estado.isError ?? false,
    refetch,
  } as unknown as ReturnType<typeof useEstadisticas>);
  return { refetch };
}

function montar(abierto = true): ReactTestRenderer {
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(
      <ModalEstadisticasComunicado
        comunicado={abierto ? { id: 'com-1', titulo: 'Comunicado de prueba' } : null}
        onCerrar={jest.fn()}
      />,
    );
  });
  return arbol;
}

function texto(arbol: ReactTestRenderer): string {
  return JSON.stringify(arbol.toJSON());
}

function textoPlano(nodo: ReactTestInstance | string): string {
  if (typeof nodo === 'string') return nodo;
  return nodo.children.map((hijo) => textoPlano(hijo)).join('');
}

describe('ModalEstadisticasComunicado', () => {
  it('muestra lectura y relevancia con sus conteos', () => {
    preparar({ data: { lecturas: 30, interesados: 12, audiencia: 60 } });
    const arbol = montar();
    const json = texto(arbol);

    expect(json).toContain('Estadísticas');
    expect(json).toContain('Comunicado de prueba');
    expect(json).toContain('Lectura');
    expect(json).toContain('Relevancia');
    expect(json).toContain('50,0%');
    expect(json).toContain('40,0%');
    expect(json).toContain('30 de 60 notificados');
    expect(json).toContain('12 de 30 lectores');
    expect(json).not.toContain('Del envío a la lectura');

    const anillos = arbol.root.findAllByType(AnilloPorcentaje);
    expect(anillos).toHaveLength(2);
    expect(anillos[0]?.props.color).toBe('#0D4D98');
    expect(anillos[1]?.props.color).toBe('#FF7A00');
    expect(anillos[1]?.props.color).not.toBe('#2E7D32');
  });

  it('sin denominadores muestra raya y explica el vacío', () => {
    preparar({ data: { lecturas: 0, interesados: 0, audiencia: 0 } });
    const json = texto(montar());

    expect(json).toContain('Sin destinatarios');
    expect(json).toContain('Sin lecturas aún');
    expect(json).toContain('—');
  });

  it('avisa cuando las lecturas superan los notificados', () => {
    preparar({ data: { lecturas: 15, interesados: 8, audiencia: 10 } });
    const json = texto(montar());

    expect(json).toContain('Puede haber más lecturas que notificados');
  });

  it('si falla la carga permite reintentar', async () => {
    const { refetch } = preparar({ isError: true });
    const arbol = montar();

    expect(texto(arbol)).toContain('No se pudieron cargar las estadísticas.');
    const boton = arbol.root.findByProps({ accessibilityLabel: 'Reintentar' });
    await act(async () => {
      boton.props.onPress();
    });

    expect(refetch).toHaveBeenCalledTimes(1);
  });

  it('muestra Lectura y Relevancia en negritas y en líneas separadas en el pie', () => {
    preparar({ data: { lecturas: 30, interesados: 12, audiencia: 60 } });
    const arbol = montar();

    const textos = arbol.root.findAllByType(ThemedText);
    const lineaLectura = textos.find(
      (n) => textoPlano(n) === 'Lectura: personas notificadas que abrieron la publicación.',
    );
    const lineaRelevancia = textos.find(
      (n) => textoPlano(n) === 'Relevancia: lectores que la marcaron como relevante.',
    );

    expect(lineaLectura).toBeDefined();
    expect(lineaRelevancia).toBeDefined();
    expect(lineaLectura).not.toBe(lineaRelevancia);
    expect(lineaLectura?.parent).toBe(lineaRelevancia?.parent);
    expect(texto(arbol)).not.toContain('·');

    const etiquetaLectura = lineaLectura?.find(
      (n) => n.type === ThemedText && n.props.children === 'Lectura:',
    );
    const etiquetaRelevancia = lineaRelevancia?.find(
      (n) => n.type === ThemedText && n.props.children === 'Relevancia:',
    );

    expect(etiquetaLectura?.props.weight).toBe('bold');
    expect(etiquetaRelevancia?.props.weight).toBe('bold');

    const estiloLectura = StyleSheet.flatten(etiquetaLectura?.findByType(Text).props.style);
    const estiloRelevancia = StyleSheet.flatten(etiquetaRelevancia?.findByType(Text).props.style);
    expect(estiloLectura.fontFamily).toBe(fontFamily.bold);
    expect(estiloRelevancia.fontFamily).toBe(fontFamily.bold);
  });

  it('cerrado no consulta estadísticas', () => {
    preparar({});
    montar(false);

    expect(mockEstadisticas).toHaveBeenCalledWith('', false);
  });
});
