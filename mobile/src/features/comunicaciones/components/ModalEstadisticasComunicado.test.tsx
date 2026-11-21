import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { useEstadisticas } from '../hooks/estadisticas';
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

describe('ModalEstadisticasComunicado', () => {
  it('muestra recepción e interés con sus conteos', () => {
    preparar({ data: { lecturas: 30, interesados: 12, audiencia: 60 } });
    const arbol = montar();
    const json = texto(arbol);

    expect(json).toContain('Estadísticas');
    expect(json).toContain('Comunicado de prueba');
    expect(json).toContain('50,0%');
    expect(json).toContain('40,0%');
    expect(json).toContain('Abrieron 30 de 60');
    expect(json).toContain('Confirmaron 12 de 30 lectores');
    expect(json).toContain('Del envío a la lectura');
    expect(json).toContain('Notificados');
    expect(json).toContain('Confirmaron');
  });

  it('sin denominadores muestra raya y explica el vacío', () => {
    preparar({ data: { lecturas: 0, interesados: 0, audiencia: 0 } });
    const json = texto(montar());

    expect(json).toContain('Sin destinatarios registrados.');
    expect(json).toContain('Aún no hay lecturas.');
    expect(json).toContain('—');
  });

  it('avisa cuando las aperturas superan los notificados', () => {
    preparar({ data: { lecturas: 15, interesados: 8, audiencia: 10 } });
    const json = texto(montar());

    expect(json).toContain('Las aperturas pueden superar los notificados');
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

  it('cerrado no consulta estadísticas', () => {
    preparar({});
    montar(false);

    expect(mockEstadisticas).toHaveBeenCalledWith('', false);
  });
});
