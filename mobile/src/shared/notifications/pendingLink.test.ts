import {
  emitirTapNotificacion,
  guardarRutaPendiente,
  limpiarRutaPendiente,
  suscribirTapNotificacion,
  tomarDestinoPendiente,
  tomarRutaPendiente,
} from './pendingLink';

beforeEach(() => {
  limpiarRutaPendiente();
});

describe('cola de ruta pendiente', () => {
  it('guardar → tomar consume y devuelve la ruta', () => {
    guardarRutaPendiente('/comunicados/abc');
    expect(tomarRutaPendiente()).toBe('/comunicados/abc');
  });

  it('tomar sin pendiente devuelve null', () => {
    expect(tomarRutaPendiente()).toBeNull();
  });

  it('se puede tomar una sola vez (get-and-clear)', () => {
    guardarRutaPendiente('/eventos/x');
    expect(tomarRutaPendiente()).toBe('/eventos/x');
    expect(tomarRutaPendiente()).toBeNull();
  });

  it('la última ruta guardada gana', () => {
    guardarRutaPendiente('/comunicados/a');
    guardarRutaPendiente('/comunicados/b');
    expect(tomarRutaPendiente()).toBe('/comunicados/b');
  });

  it('limpiarRutaPendiente borra lo pendiente', () => {
    guardarRutaPendiente('/comunicados/a');
    limpiarRutaPendiente();
    expect(tomarRutaPendiente()).toBeNull();
  });

  it('conserva rolDestino y notifica a suscriptor en vivo', () => {
    guardarRutaPendiente('/comunicados/aviso-1', 'ESTUDIANTE');
    expect(tomarDestinoPendiente()).toEqual({
      ruta: '/comunicados/aviso-1',
      rolDestino: 'ESTUDIANTE',
    });

    const recibido: unknown[] = [];
    const desuscribir = suscribirTapNotificacion((d) => recibido.push(d));
    expect(emitirTapNotificacion({ ruta: '/academico/materias/1', rolDestino: 'ESTUDIANTE' })).toBe(
      true,
    );
    expect(recibido).toEqual([{ ruta: '/academico/materias/1', rolDestino: 'ESTUDIANTE' }]);
    desuscribir();
  });
});