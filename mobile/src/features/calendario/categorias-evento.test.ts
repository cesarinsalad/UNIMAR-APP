import {
  CATEGORIAS_EVENTO,
  coincideConCategoria,
  tipoQueryPara,
} from './categorias-evento';

describe('CATEGORIAS_EVENTO', () => {
  it('ofrece Todas y las cuatro categorías oficiales, sin PERSONAL', () => {
    expect(CATEGORIAS_EVENTO.map((c) => c.clave)).toEqual([
      '',
      'INSTITUCIONAL',
      'CAMPUS',
      'DECANATO',
      'FERIADO',
    ]);
  });
});

describe('tipoQueryPara', () => {
  it('Todas no recorta en el wire', () => {
    expect(tipoQueryPara('')).toBeUndefined();
  });

  it('Campus y Decanato son OFICIAL', () => {
    expect(tipoQueryPara('CAMPUS')).toBe('OFICIAL');
    expect(tipoQueryPara('DECANATO')).toBe('OFICIAL');
  });

  it('Institucional y Feriado viajan con su propio tipo', () => {
    expect(tipoQueryPara('INSTITUCIONAL')).toBe('INSTITUCIONAL');
    expect(tipoQueryPara('FERIADO')).toBe('FERIADO');
  });
});

describe('coincideConCategoria', () => {
  const oficialGlobal = { tipo: 'OFICIAL' as const, decanatoIds: [] };
  const oficialDecanato = { tipo: 'OFICIAL' as const, decanatoIds: [5] };

  it('Todas acepta cualquier naturaleza', () => {
    expect(coincideConCategoria(oficialGlobal, '')).toBe(true);
    expect(coincideConCategoria(oficialDecanato, '')).toBe(true);
    expect(coincideConCategoria({ tipo: 'FERIADO', decanatoIds: [] }, '')).toBe(true);
  });

  it('Campus es el OFICIAL sin audiencia; Decanato es el OFICIAL con audiencia', () => {
    expect(coincideConCategoria(oficialGlobal, 'CAMPUS')).toBe(true);
    expect(coincideConCategoria(oficialDecanato, 'CAMPUS')).toBe(false);
    expect(coincideConCategoria(oficialDecanato, 'DECANATO')).toBe(true);
    expect(coincideConCategoria(oficialGlobal, 'DECANATO')).toBe(false);
  });

  it('Institucional y Feriado solo coinciden consigo mismos', () => {
    const institucional = { tipo: 'INSTITUCIONAL' as const, decanatoIds: [] };
    const feriado = { tipo: 'FERIADO' as const, decanatoIds: [] };
    expect(coincideConCategoria(institucional, 'INSTITUCIONAL')).toBe(true);
    expect(coincideConCategoria(institucional, 'FERIADO')).toBe(false);
    expect(coincideConCategoria(feriado, 'FERIADO')).toBe(true);
    expect(coincideConCategoria(feriado, 'INSTITUCIONAL')).toBe(false);
  });
});
