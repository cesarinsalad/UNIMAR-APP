import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Alerta } from '../types';
import { BannerAlertaUrgente } from './BannerAlertaUrgente';

// PressableScale (feedback táctil de la casa) usa Reanimated; en Jest basta
// con que el wrapper renderice para probar contenido y props.
jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  return {
    __esModule: true,
    default: { View },
    useReducedMotion: () => true,
  };
});

function makeAlerta(overrides: Partial<Alerta> = {}): Alerta {
  return {
    id: 'al-1',
    titulo: 'Suspensión de clases presenciales',
    mensaje: 'Por fallas eléctricas quedan suspendidas las actividades hoy.',
    autorId: 'admin-1',
    autorNombre: 'Dirección de Comunicación',
    expiraAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
    resueltaAt: null,
    resueltaPor: null,
    estado: 'ACTIVA',
    createdAt: '2026-11-22T12:00:00.000Z',
    updatedAt: '2026-11-22T12:00:00.000Z',
    confirmada: false,
    ...overrides,
  };
}

describe('BannerAlertaUrgente', () => {
  it('no renderiza nada cuando no hay alertas vigentes', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<BannerAlertaUrgente alertas={[]} onPresionar={jest.fn()} />);
    });
    expect(arbol.toJSON()).toBeNull();
  });

  it('muestra título, etiqueta, vigencia y llama onPresionar al tocar', () => {
    const alerta = makeAlerta();
    const onPresionar = jest.fn();
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<BannerAlertaUrgente alertas={[alerta]} onPresionar={onPresionar} />);
    });

    const texto = JSON.stringify(arbol.toJSON());
    expect(texto).toContain('Alerta urgente');
    expect(texto).toContain('Suspensión de clases presenciales');
    expect(texto).toContain('Vigente hasta');

    const boton = arbol.root.findByProps({ accessibilityRole: 'button' });
    act(() => {
      boton.props.onPress();
    });
    expect(onPresionar).toHaveBeenCalledWith(alerta);
  });

  it('cierra el bucle: marca "Lectura confirmada" cuando el wire lo dice', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <BannerAlertaUrgente
          alertas={[makeAlerta({ confirmada: true })]}
          onPresionar={jest.fn()}
        />,
      );
    });

    const texto = JSON.stringify(arbol.toJSON());
    expect(texto).toContain('Lectura confirmada');
    expect(texto).toContain('Abrir.');
  });

  it('en modo vista previa no se anuncia como botón ni navega', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <BannerAlertaUrgente
          alertas={[makeAlerta()]}
          onPresionar={jest.fn()}
          interactiva={false}
        />,
      );
    });

    expect(arbol.root.findAllByProps({ accessibilityRole: 'button' })).toHaveLength(0);
    expect(JSON.stringify(arbol.toJSON())).not.toContain('Abrir.');
  });
});
