import { esReglaCreditos, prelacionLegible, prelacionVisible } from './prelaciones';

describe('prelaciones', () => {
  it('reconoce las reglas de créditos con sus variantes del documento', () => {
    expect(esReglaCreditos('100 U.C.')).toBe(true);
    expect(esReglaCreditos('123 U.C.')).toBe(true);
    expect(esReglaCreditos('56 U.C. APROB.')).toBe(true);
    expect(esReglaCreditos('164 U.C. APROB.')).toBe(true);
    expect(esReglaCreditos('100 UC')).toBe(true);
    expect(esReglaCreditos('MTI0204390')).toBe(false);
    expect(esReglaCreditos('MODGR01')).toBe(false);
  });

  it('convierte los créditos a lenguaje natural', () => {
    expect(prelacionLegible('123 U.C.')).toBe('123 UC aprobadas');
    expect(prelacionLegible('56 U.C. APROB.')).toBe('56 UC aprobadas');
    expect(prelacionLegible('100 U.C.')).toBe('100 UC aprobadas');
  });

  it('deja intactos los códigos de materia', () => {
    expect(prelacionLegible('MTI0204390')).toBe('MTI0204390');
    expect(prelacionLegible('MODGR01')).toBe('MODGR01');
    expect(prelacionLegible('  ADR0904380  ')).toBe('ADR0904380');
  });

  it('prefiere el nombre de la materia para la lectura', () => {
    const nombres = new Map([
      ['IM0104360', 'INTRODUCCIÓN A LA MATEMÁTICA'],
      ['SIS0605341', 'SISTEMAS I'],
    ]);
    expect(prelacionVisible('IM0104360', nombres)).toBe(
      'Introducción a la Matemática',
    );
    expect(prelacionVisible('SIS0605341', nombres)).toBe('Sistemas I');
  });

  it('cae a créditos o al código cuando no hay nombre', () => {
    const nombres = new Map<string, string>();
    expect(prelacionVisible('100 U.C.', nombres)).toBe('100 UC aprobadas');
    expect(prelacionVisible('MODGR01', nombres)).toBe('MODGR01');
  });
});
