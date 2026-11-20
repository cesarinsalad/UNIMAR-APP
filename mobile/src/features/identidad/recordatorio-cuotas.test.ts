import {
  calcularProximoRecordatorio,
  descripcionRecordatorioCuotas,
  formatearProximoRecordatorio,
} from './recordatorio-cuotas';

describe('calcularProximoRecordatorio', () => {
  it('antes del día 15 apunta al día 15 del mismo mes', () => {
    // 10 nov 2026 12:00 VET = 10 nov 2026 16:00 UTC
    expect(calcularProximoRecordatorio(new Date('2026-11-10T16:00:00Z'))).toEqual({
      anio: 2026,
      mes: 11,
      dia: 15,
    });
  });

  it('el día 15 antes de las 9:00 a. m. VET apunta al día 15 del mismo mes', () => {
    // 15 nov 2026 08:59 VET = 15 nov 2026 12:59 UTC
    expect(calcularProximoRecordatorio(new Date('2026-11-15T12:59:00Z'))).toEqual({
      anio: 2026,
      mes: 11,
      dia: 15,
    });
  });

  it('el día 15 exactamente a las 9:00 a. m. VET salta al mes siguiente', () => {
    // 15 nov 2026 09:00 VET = 15 nov 2026 13:00 UTC
    expect(calcularProximoRecordatorio(new Date('2026-11-15T13:00:00Z'))).toEqual({
      anio: 2026,
      mes: 12,
      dia: 15,
    });
  });

  it('después del día 15 salta al mes siguiente y cambia de año en diciembre', () => {
    // 20 nov 2026 10:00 VET
    expect(calcularProximoRecordatorio(new Date('2026-11-20T14:00:00Z'))).toEqual({
      anio: 2026,
      mes: 12,
      dia: 15,
    });
    // 15 dic 2026 09:00 VET -> enero 2027
    expect(calcularProximoRecordatorio(new Date('2026-12-15T13:00:00Z'))).toEqual({
      anio: 2027,
      mes: 1,
      dia: 15,
    });
  });

  it('respeta la frontera UTC vs Venezuela (UTC-4)', () => {
    // 2026-11-15T02:30:00Z = 14 nov 2026 22:30 VET -> aún es día 14 en Venezuela
    expect(calcularProximoRecordatorio(new Date('2026-11-15T02:30:00Z'))).toEqual({
      anio: 2026,
      mes: 11,
      dia: 15,
    });
  });
});

describe('formatearProximoRecordatorio', () => {
  it('formatea día, mes en español, año y hora fija', () => {
    expect(formatearProximoRecordatorio({ anio: 2026, mes: 12, dia: 15 })).toBe(
      '15 de diciembre de 2026 · 9:00 a. m.',
    );
    expect(formatearProximoRecordatorio({ anio: 2027, mes: 1, dia: 15 })).toBe(
      '15 de enero de 2027 · 9:00 a. m.',
    );
  });
});

describe('descripcionRecordatorioCuotas', () => {
  it('devuelve el texto correspondiente según el estado activo/inactivo', () => {
    expect(descripcionRecordatorioCuotas(true)).toBe('Activo · Cada día 15 a las 9:00 a. m.');
    expect(descripcionRecordatorioCuotas(false)).toBe('Aviso mensual el día 15 de cada mes');
    expect(descripcionRecordatorioCuotas(undefined)).toBe('Aviso mensual el día 15 de cada mes');
  });
});
