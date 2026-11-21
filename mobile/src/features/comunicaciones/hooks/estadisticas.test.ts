import {
  calcularTasasEstadisticas,
  etiquetaLecturas,
  formatearPorcentajeEstadistica,
  puedeVerEstadisticas,
} from './estadisticas';

describe('puedeVerEstadisticas', () => {
  it('autor (COMUNICADOR) → sí', () => {
    expect(puedeVerEstadisticas('COMUNICADOR', true, [5], 5)).toBe(true);
  });

  it('ADMIN ajeno → sí en comunicados; no en AVISO_DECANATO', () => {
    expect(puedeVerEstadisticas('ADMIN', false, [5], 7)).toBe(true);
    expect(puedeVerEstadisticas('ADMIN', false, [5], null, 'AVISO_DECANATO')).toBe(false);
  });

  it('COMUNICADOR del decanato de la audiencia → sí (incluido AVISO_DECANATO del decanato)', () => {
    expect(puedeVerEstadisticas('COMUNICADOR', false, [5], 5)).toBe(true);
    expect(puedeVerEstadisticas('COMUNICADOR', false, [5], 5, 'AVISO_DECANATO')).toBe(true);
  });

  it('audiencia global ([]): entre comunicadores → sí', () => {
    expect(puedeVerEstadisticas('COMUNICADOR', false, [], 7)).toBe(true);
    expect(puedeVerEstadisticas('COMUNICADOR', false, [], null)).toBe(true);
  });

  it('COMUNICADOR de otro decanato → no', () => {
    expect(puedeVerEstadisticas('COMUNICADOR', false, [5], 7)).toBe(false);
    expect(puedeVerEstadisticas('COMUNICADOR', false, [5], null)).toBe(false);
  });

  it.each(['ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const)(
    '%s ajeno → no (ni con su decanato en la audiencia)',
    (rol) => {
      expect(puedeVerEstadisticas(rol, false, [5], 5)).toBe(false);
    },
  );

  it('esAutor gana aunque el rol sea bajo (fiel al caso de uso del BFF)', () => {
    // En la práctica un ESTUDIANTE nunca es autor, pero la regla server-side
    // es: ser autor basta. Las audiencias del comunicado no la anulan.
    expect(puedeVerEstadisticas('ESTUDIANTE', true, [5], 7)).toBe(true);
  });

  it('sin sesión → no', () => {
    expect(puedeVerEstadisticas(null, true, [], null)).toBe(false);
  });
});

describe('etiquetaLecturas', () => {
  it.each([
    [0, '0 lecturas'],
    [1, '1 lectura'],
    [2, '2 lecturas'],
    [250, '250 lecturas'],
  ])('%v → %s', (n, esperado) => {
    expect(etiquetaLecturas(n)).toBe(esperado);
  });
});

describe('calcularTasasEstadisticas', () => {
  it('recepción = lecturas / audiencia; interés = interesados / lecturas', () => {
    expect(
      calcularTasasEstadisticas({ lecturas: 30, interesados: 12, audiencia: 60 }),
    ).toEqual({ recepcion: 50, interes: 40 });
  });

  it('denominadores en cero → null', () => {
    expect(
      calcularTasasEstadisticas({ lecturas: 0, interesados: 0, audiencia: 0 }),
    ).toEqual({ recepcion: null, interes: null });
    expect(
      calcularTasasEstadisticas({ lecturas: 5, interesados: 2, audiencia: 0 }),
    ).toEqual({ recepcion: null, interes: 40 });
  });

  it('clampea a 100 si las aperturas superan la audiencia notificada', () => {
    expect(
      calcularTasasEstadisticas({ lecturas: 15, interesados: 8, audiencia: 10 }),
    ).toEqual({ recepcion: 100, interes: 53.333333333333336 });
  });
});

describe('formatearPorcentajeEstadistica', () => {
  it('usa coma decimal y agrega el símbolo', () => {
    expect(formatearPorcentajeEstadistica(66.666)).toBe('66,7%');
    expect(formatearPorcentajeEstadistica(100)).toBe('100,0%');
  });

  it('sin datos usa raya', () => {
    expect(formatearPorcentajeEstadistica(null)).toBe('—');
  });
});
