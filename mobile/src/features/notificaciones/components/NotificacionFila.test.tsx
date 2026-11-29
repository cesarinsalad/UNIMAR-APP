import { StyleSheet } from 'react-native';
import { act, create, type ReactTestInstance, type ReactTestRenderer } from 'react-test-renderer';

import { colors, PALETA_ESTADO_PUBLICACION } from '@/shared/ui/theme';
import type { Notificacion } from '../types';
import { NotificacionFila } from './NotificacionFila';

jest.mock('react-native-reanimated', () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { View } = require('react-native');
  const transicion = { duration: () => transicion, easing: () => transicion };
  return {
    __esModule: true,
    default: { View },
    FadeOut: transicion,
    LinearTransition: transicion,
  };
});

// El barrel de shared/ui arrastra Select → HojaInferior (TrueSheet ESM que
// Jest no transforma).
jest.mock('@/shared/ui/HojaInferior', () => ({
  HojaInferior: () => null,
}));

function makeNotificacion(overrides: Partial<Notificacion> = {}): Notificacion {
  return {
    id: 'n-1',
    usuarioId: 'u-1',
    tipo: 'COMUNICADO_PUBLICADO',
    titulo: 'Nuevo comunicado',
    cuerpo: 'Resumen del comunicado',
    referenciaId: 'com-1',
    rolDestino: null,
    leida: false,
    createdAt: '2026-11-20T12:00:00.000Z',
    ...overrides,
  };
}

function montar(
  overrides: Partial<Parameters<typeof NotificacionFila>[0]> = {},
): {
  arbol: ReactTestRenderer;
  props: Parameters<typeof NotificacionFila>[0];
} {
  const props: Parameters<typeof NotificacionFila>[0] = {
    notificacion: makeNotificacion(),
    onAbrir: jest.fn(),
    ...overrides,
  };
  let arbol!: ReactTestRenderer;
  act(() => {
    arbol = create(<NotificacionFila {...props} />);
  });
  return { arbol, props };
}

function buscarFila(arbol: ReactTestRenderer): ReactTestInstance {
  return arbol.root.find(
    (n) =>
      typeof n.props.onPress === 'function' &&
      (n.props.accessibilityRole === 'button' || n.props.accessibilityRole === 'checkbox'),
  );
}

describe('NotificacionFila', () => {
  it('en modo normal abre la notificación al tocar y activa selección con pulsación larga', () => {
    const onIniciarSeleccion = jest.fn();
    const { arbol, props } = montar({ onIniciarSeleccion });
    const fila = buscarFila(arbol);

    expect(fila.props.accessibilityRole).toBe('button');

    act(() => {
      fila.props.onPress();
    });
    expect(props.onAbrir).toHaveBeenCalledWith(props.notificacion);

    act(() => {
      fila.props.onLongPress();
    });
    expect(onIniciarSeleccion).toHaveBeenCalledWith(props.notificacion.id);
  });

  it('en modo selección sin marcar alterna la selección y no llama a onAbrir', () => {
    const onAlternarSeleccion = jest.fn();
    const { arbol, props } = montar({
      modoSeleccion: true,
      seleccionada: false,
      onAlternarSeleccion,
    });
    const fila = buscarFila(arbol);

    expect(fila.props.accessibilityRole).toBe('checkbox');
    expect(fila.props.accessibilityState).toEqual({ checked: false });
    expect(fila.props.onLongPress).toBeUndefined();

    act(() => {
      fila.props.onPress();
    });
    expect(onAlternarSeleccion).toHaveBeenCalledWith(props.notificacion.id);
    expect(props.onAbrir).not.toHaveBeenCalled();
  });

  it('en modo selección marcada refleja checked=true y fondo surfaceBlue', () => {
    const { arbol } = montar({
      modoSeleccion: true,
      seleccionada: true,
      onAlternarSeleccion: jest.fn(),
    });
    const fila = buscarFila(arbol);

    expect(fila.props.accessibilityRole).toBe('checkbox');
    expect(fila.props.accessibilityState).toEqual({ checked: true });

    const capaSeleccion = arbol.root.find(
      (nodo) =>
        typeof nodo.type === 'string' &&
        StyleSheet.flatten(nodo.props.style)?.backgroundColor ===
          colors.brand.surfaceBlue &&
        StyleSheet.flatten(nodo.props.style)?.opacity === 1,
    );
    expect(capaSeleccion).toBeDefined();
  });

  it('renderiza ALERTA_URGENTE con etiqueta "Alerta urgente"', () => {
    const { arbol } = montar({
      notificacion: makeNotificacion({
        tipo: 'ALERTA_URGENTE',
        titulo: 'Clases suspendidas',
        cuerpo: 'Sin electricidad',
      }),
    });
    expect(JSON.stringify(arbol.toJSON())).toContain('Alerta urgente');
  });

  it('la alerta urgente usa el tinte del aviso y no el rojo de rechazo', () => {
    const { arbol } = montar({
      notificacion: makeNotificacion({
        tipo: 'ALERTA_URGENTE',
        titulo: 'Clases suspendidas',
        cuerpo: 'Sin electricidad',
      }),
    });
    const json = JSON.stringify(arbol.toJSON());
    expect(json).toContain(colors.alerta.tint);
    expect(json).not.toContain(PALETA_ESTADO_PUBLICACION.DEVUELTO.bgLight);
  });

  it('firma el aviso de decanato distinto del comunicado', () => {
    const { arbol } = montar({
      notificacion: makeNotificacion({
        tipo: 'COMUNICADO_PUBLICADO',
        rolDestino: 'ESTUDIANTE',
      }),
    });
    expect(JSON.stringify(arbol.toJSON())).toContain('Aviso de decanato');
  });

  it('firma el comunicado devuelto con lenguaje de ajuste', () => {
    const { arbol } = montar({
      notificacion: makeNotificacion({
        tipo: 'COMUNICADO_RECHAZADO',
        titulo: 'Tu comunicado necesita un ajuste',
        cuerpo: 'Falta el enlace de inscripción',
      }),
    });
    expect(JSON.stringify(arbol.toJSON())).toContain('Comunicado devuelto');
  });

  it('usa presentación de fallback cuando llega un tipo desconocido del BFF', () => {
    const { arbol } = montar({
      notificacion: makeNotificacion({
        tipo: 'TIPO_FUTURO' as Notificacion['tipo'],
        titulo: 'Novedad',
        cuerpo: 'Detalle',
      }),
    });
    expect(JSON.stringify(arbol.toJSON())).toContain('Notificación');
  });
});
