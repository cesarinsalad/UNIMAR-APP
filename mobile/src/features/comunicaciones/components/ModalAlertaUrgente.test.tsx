import { Modal } from 'react-native';
import { act, create, type ReactTestRenderer } from 'react-test-renderer';

import { ModalAlertaUrgente, type DatosModalAlerta } from './ModalAlertaUrgente';

const ALERTA: DatosModalAlerta = {
  id: 'al-1',
  titulo: 'Sin suministro eléctrico',
  mensaje: 'Se suspenden las clases en toda la sede hasta las 6:00 p. m.',
  createdAt: '2026-11-22T12:00:00.000Z',
  expiraAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
};

describe('ModalAlertaUrgente', () => {
  it('modo bloqueante muestra el aviso, cuenta las pendientes, pide confirmar y no cierra con back', () => {
    const onConfirmar = jest.fn();
    const onCerrar = jest.fn();
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <ModalAlertaUrgente
          alerta={ALERTA}
          totalPendientes={2}
          onConfirmar={onConfirmar}
          onCerrar={onCerrar}
        />,
      );
    });

    const json = JSON.stringify(arbol.toJSON());
    expect(json).toContain('Alerta urgente');
    expect(json).toContain('2 pendientes');
    expect(json).toContain('Sin suministro eléctrico');
    expect(json).toContain('Confirmo que la leí');

    const modal = arbol.root.findByType(Modal);
    act(() => {
      modal.props.onRequestClose();
    });
    expect(onCerrar).not.toHaveBeenCalled();

    const btnConfirmar = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Confirmo que la leí',
    });
    act(() => {
      btnConfirmar.props.onPress();
    });
    expect(onConfirmar).toHaveBeenCalledTimes(1);
  });

  it('modo soloLectura muestra botón "Cerrar" y cierra en press y onRequestClose', () => {
    const onCerrar = jest.fn();
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <ModalAlertaUrgente
          alerta={ALERTA}
          soloLectura
          onCerrar={onCerrar}
        />,
      );
    });

    const json = JSON.stringify(arbol.toJSON());
    expect(json).toContain('Cerrar');
    expect(json).not.toContain('Entendido');

    const modal = arbol.root.findByType(Modal);
    act(() => {
      modal.props.onRequestClose();
    });
    expect(onCerrar).toHaveBeenCalledTimes(1);

    const btnCerrar = arbol.root.findByProps({
      accessibilityRole: 'button',
      accessibilityLabel: 'Cerrar',
    });
    act(() => {
      btnCerrar.props.onPress();
    });
    expect(onCerrar).toHaveBeenCalledTimes(2);
  });

  it('muestra mensaje de error inline cuando está presente', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <ModalAlertaUrgente
          alerta={ALERTA}
          error="No se pudo confirmar la alerta."
          onConfirmar={jest.fn()}
        />,
      );
    });

    expect(JSON.stringify(arbol.toJSON())).toContain('No se pudo confirmar la alerta.');
  });

  it('compone la meta con el autor real del wire y la vigencia', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(
        <ModalAlertaUrgente
          alerta={{ ...ALERTA, autorNombre: 'Ana Pérez' }}
          soloLectura
          onCerrar={jest.fn()}
        />,
      );
    });

    const texto = JSON.stringify(arbol.toJSON());
    expect(texto).toContain('Ana Pérez');
    expect(texto).toContain('Vigente hasta');
  });

  it('no inventa emisor cuando la alerta no trae autor', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<ModalAlertaUrgente alerta={ALERTA} soloLectura onCerrar={jest.fn()} />);
    });

    expect(JSON.stringify(arbol.toJSON())).not.toContain('Dirección de Comunicación');
  });

  it('no monta Modal cuando alerta es null', () => {
    let arbol!: ReactTestRenderer;
    act(() => {
      arbol = create(<ModalAlertaUrgente alerta={null} onConfirmar={jest.fn()} />);
    });

    expect(arbol.toJSON()).toBeNull();
  });
});
