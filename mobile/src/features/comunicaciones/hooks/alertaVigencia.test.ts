import {
  calcularExpiraDesdePreset,
  formatearVigenciaAlerta,
  tieneErroresAlerta,
  validarFormularioAlerta,
} from './alertaVigencia';

describe('alertaVigencia', () => {
  it('calcula presets relativos 4h, 12h, 24h y 48h', () => {
    const base = new Date('2026-11-22T10:00:00.000Z');
    expect(calcularExpiraDesdePreset('4h', base).toISOString()).toBe('2026-11-22T14:00:00.000Z');
    expect(calcularExpiraDesdePreset('12h', base).toISOString()).toBe('2026-11-22T22:00:00.000Z');
    expect(calcularExpiraDesdePreset('24h', base).toISOString()).toBe('2026-11-23T10:00:00.000Z');
    expect(calcularExpiraDesdePreset('48h', base).toISOString()).toBe('2026-11-24T10:00:00.000Z');
  });

  it('fin_dia apunta a 23:59 local del mismo día o del siguiente si faltan menos de 15 min', () => {
    const temprano = new Date(2026, 10, 22, 14, 0, 0, 0);
    const finHoy = calcularExpiraDesdePreset('fin_dia', temprano);
    expect(finHoy.getFullYear()).toBe(2026);
    expect(finHoy.getMonth()).toBe(10);
    expect(finHoy.getDate()).toBe(22);
    expect(finHoy.getHours()).toBe(23);
    expect(finHoy.getMinutes()).toBe(59);

    const muyTarde = new Date(2026, 10, 22, 23, 50, 0, 0);
    const finManana = calcularExpiraDesdePreset('fin_dia', muyTarde);
    expect(finManana.getDate()).toBe(23);
    expect(finManana.getHours()).toBe(23);
    expect(finManana.getMinutes()).toBe(59);
  });

  it('valida límites de título, mensaje y vigencia espejo del BFF', () => {
    const ahora = new Date('2026-11-22T12:00:00.000Z');
    const valida = new Date('2026-11-22T16:00:00.000Z');

    expect(
      tieneErroresAlerta(
        validarFormularioAlerta(
          {
            titulo: 'Falla eléctrica',
            mensaje: 'No hay servicio eléctrico en el campus universitario hoy.',
            expiraAt: valida,
          },
          ahora,
        ),
      ),
    ).toBe(false);

    const corta = validarFormularioAlerta(
      {
        titulo: 'abc',
        mensaje: 'corto',
        expiraAt: new Date('2026-11-22T12:05:00.000Z'),
      },
      ahora,
    );
    expect(corta.titulo).toBeDefined();
    expect(corta.mensaje).toBeDefined();
    expect(corta.expiraAt).toBeDefined();

    const muyLarga = validarFormularioAlerta(
      {
        titulo: 'A'.repeat(121),
        mensaje: 'B'.repeat(601),
        expiraAt: new Date('2026-11-30T12:00:00.000Z'),
      },
      ahora,
    );
    expect(muyLarga.titulo).toBeDefined();
    expect(muyLarga.mensaje).toBeDefined();
    expect(muyLarga.expiraAt).toBeDefined();
  });

  it('formatea vigencia para hoy, mañana y fechas posteriores', () => {
    const ahora = new Date(2026, 10, 22, 10, 0, 0, 0);
    const hoy = new Date(2026, 10, 22, 18, 30, 0, 0);
    const manana = new Date(2026, 10, 23, 9, 15, 0, 0);
    const futuro = new Date(2026, 10, 26, 14, 0, 0, 0);

    expect(formatearVigenciaAlerta(hoy.toISOString(), ahora)).toContain('Vigente hasta hoy');
    expect(formatearVigenciaAlerta(manana.toISOString(), ahora)).toContain('Vigente hasta mañana');
    expect(formatearVigenciaAlerta(futuro.toISOString(), ahora)).toContain('Vigente hasta');
    expect(formatearVigenciaAlerta('fecha-invalida', ahora)).toBe('Vigencia por confirmar');
  });
});
