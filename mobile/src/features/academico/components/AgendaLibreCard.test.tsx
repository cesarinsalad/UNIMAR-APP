import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { AgendaLibreCard } from './AgendaLibreCard';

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

describe('AgendaLibreCard', () => {
  it('muestra día libre con la próxima jornada', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard
          resumen={{
            diasConClases: [1, 4],
            proximaJornada: {
              diaIso: 4,
              offsetDias: 1,
              cantidadClases: 2,
              primeraHora: '08:50',
            },
          }}
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Día libre de clases');
    expect(texto).toContain('Retomas mañana desde las 08:50 am');
    expect(texto).not.toContain('Tu semana');
    expect(texto).not.toContain('días con clase');
    expect(texto).not.toContain('día con clase');
    for (const etiqueta of ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']) {
      expect(texto).not.toContain(etiqueta);
    }
    expect(
      arbol.root.findAllByProps({ accessibilityLabel: 'Ver horario semanal completo' }),
    ).toHaveLength(0);

    act(() => arbol.unmount());
  });

  it('anuncia el próximo día con nombre cuando no es mañana', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard
          resumen={{
            diasConClases: [3],
            proximaJornada: {
              diaIso: 3,
              offsetDias: 2,
              cantidadClases: 1,
              primeraHora: '14:00',
            },
          }}
        />,
      );
    });

    expect(textoCompleto(arbol)).toContain('Retomas el miércoles desde las 02:00 pm');

    act(() => arbol.unmount());
  });

  it('muestra el estado vacío cuando no hay horario estructurado', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard resumen={{ diasConClases: [], proximaJornada: null }} />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Sin clases registradas hoy');
    expect(texto).toContain('Tu horario aparecerá aquí cuando tengas sesiones activas.');
    expect(texto).not.toContain('Tu semana');

    act(() => arbol.unmount());
  });

  it('muestra error recuperable con botón Reintentar', () => {
    const onReintentar = jest.fn();
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard
          resumen={{ diasConClases: [], proximaJornada: null }}
          esError
          onReintentar={onReintentar}
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('No se pudo cargar tu horario');
    expect(texto).toContain('Revisa tu conexión e intenta de nuevo.');

    const botonReintentar = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Reintentar',
    });
    act(() => {
      botonReintentar.props.onPress();
    });
    expect(onReintentar).toHaveBeenCalledTimes(1);

    act(() => arbol.unmount());
  });
});
