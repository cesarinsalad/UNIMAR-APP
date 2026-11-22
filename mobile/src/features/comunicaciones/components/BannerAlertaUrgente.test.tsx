import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import type { Alerta } from '../types';
import { BannerAlertaUrgente } from './BannerAlertaUrgente';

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
});
