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
  it('muestra día libre con próxima jornada mañana y tira semanal interactiva', () => {
    const onVerHorario = jest.fn();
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
          hoyIso={3}
          onVerHorario={onVerHorario}
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Día libre de clases');
    expect(texto).toContain('Retomas mañana · 2 clases desde las 08:50 am');
    expect(texto).toContain('Tu semana');
    expect(texto).not.toContain('días con clase');
    expect(texto).not.toContain('día con clase');
    for (const etiqueta of ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']) {
      expect(texto).toContain(etiqueta);
    }

    const botonTira = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Ver horario semanal completo',
    });
    act(() => {
      botonTira.props.onPress();
    });
    expect(onVerHorario).toHaveBeenCalledTimes(1);

    act(() => arbol.unmount());
  });

  it('oculta la tira semanal cuando no hay horario estructurado', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard
          resumen={{ diasConClases: [], proximaJornada: null }}
          hoyIso={7}
          onVerHorario={jest.fn()}
        />,
      );
    });

    const texto = textoCompleto(arbol);
    expect(texto).toContain('Sin clases registradas hoy');
    expect(texto).toContain('Tu horario aparecerá aquí cuando tengas sesiones activas.');
    expect(texto).not.toContain('Tu semana');
    expect(
      arbol.root.findAllByProps({ accessibilityLabel: 'Ver horario semanal completo' }),
    ).toHaveLength(0);

    act(() => arbol.unmount());
  });

  it('muestra error recuperable con botón Reintentar', () => {
    const onReintentar = jest.fn();
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <AgendaLibreCard
          resumen={{ diasConClases: [], proximaJornada: null }}
          hoyIso={3}
          esError
          onVerHorario={jest.fn()}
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
