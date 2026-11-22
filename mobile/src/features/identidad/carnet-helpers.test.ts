import {
  aRomano,
  etiquetaEstatus,
  formatoCedula,
  inicialesDe,
  matrizCarnet,
} from './carnet-helpers';

describe('formatoCedula (es-VE)', () => {
  it.each([
    ['20123456', 'V-20.123.456'],
    ['30065516', 'V-30.065.516'],
    ['12', 'V-12'],
  ])('%s → %s', (cruda, esperado) => {
    expect(formatoCedula(cruda)).toBe(esperado);
  });

  it('sin dígitos → guion largo', () => {
    expect(formatoCedula('')).toBe('—');
    expect(formatoCedula('xyz')).toBe('—');
  });
});

describe('aRomano (semestre → numeral romano)', () => {
  it.each([
    [1, 'I'],
    [4, 'IV'],
    [9, 'IX'],
    [10, 'X'],
    [11, 'XI'],
    [12, 'XII'],
    [15, 'XV'],
  ])('%v → %s', (n, esperado) => {
    expect(aRomano(n)).toBe(esperado);
  });

  it('fuera de rango → número crudo', () => {
    expect(aRomano(0)).toBe('0');
    expect(aRomano(-1)).toBe('-1');
  });
});

describe('etiquetaEstatus', () => {
  it('statuses conocidos → etiqueta', () => {
    expect(etiquetaEstatus('ACTIVO')).toBe('Estudiante Regular');
    expect(etiquetaEstatus('GRADUADO')).toBe('Graduado');
  });

  it('desconocido → crudo', () => {
    expect(etiquetaEstatus('X')).toBe('X');
  });
});

describe('matrizCarnet (estética, determinística)', () => {
  it('12×12 y determinística por semilla', () => {
    const a = matrizCarnet('20123456');
    const b = matrizCarnet('20123456');
    expect(a).toHaveLength(12);
    expect(a[0]).toHaveLength(12);
    expect(a).toEqual(b);
  });

  it('semillas distintas → matrices distintas', () => {
    expect(matrizCarnet('20123456')).not.toEqual(matrizCarnet('20123457'));
  });
});

describe('inicialesDe', () => {
  it('extrae hasta dos iniciales en mayúsculas o cae en ?', () => {
    expect(inicialesDe('César García')).toBe('CG');
    expect(inicialesDe('César')).toBe('C');
    expect(inicialesDe('  ')).toBe('?');
    expect(inicialesDe('')).toBe('?');
  });
});
