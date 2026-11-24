import { numeroRomano, tituloLegible } from './texto';

describe('tituloLegible', () => {
  it('convierte los nombres oficiales en mayúsculas a Title Case', () => {
    expect(tituloLegible('ÉTICA Y DEONTOLOGÍA PROFESIONAL')).toBe(
      'Ética y Deontología Profesional',
    );
    expect(tituloLegible('ACTIVIDADES DEPORTIVAS Y RECREATIVAS')).toBe(
      'Actividades Deportivas y Recreativas',
    );
    expect(tituloLegible('METODOLOGÍA DE DESARROLLO DE SOFTWARE')).toBe(
      'Metodología de Desarrollo de Software',
    );
  });

  it('conserva numerales romanos y siglas', () => {
    expect(tituloLegible('INGLÉS INSTRUMENTAL I')).toBe('Inglés Instrumental I');
    expect(tituloLegible('MODALIDAD DE GRADO II')).toBe('Modalidad de Grado II');
    expect(tituloLegible('HERRAMIENTAS DE TIC')).toBe('Herramientas de TIC');
  });

  it('capitaliza compuestos, paréntesis y signos internos', () => {
    expect(tituloLegible('PSICOLOGÍA CLÍNICA INFANTO-JUVENIL')).toBe(
      'Psicología Clínica Infanto-Juvenil',
    );
    expect(
      tituloLegible('SEMINARIO METODOLÓGICO DE PROYECTO FACTIBLE (EMPRENDIMIENTO)'),
    ).toBe('Seminario Metodológico de Proyecto Factible (Emprendimiento)');
    expect(tituloLegible('CONVERSIÓN DE ENERGÍA II + LABORATORIO')).toBe(
      'Conversión de Energía II + Laboratorio',
    );
    expect(tituloLegible('INTRO. A LA TRADUCCIÓN E INTERPRETACIÓN')).toBe(
      'Intro. a la Traducción e Interpretación',
    );
  });

  it('no toca textos que ya traen minúsculas ni cadenas vacías', () => {
    expect(tituloLegible('Auditoría de Sistemas')).toBe('Auditoría de Sistemas');
    expect(tituloLegible('   ')).toBe('');
  });
});

describe('numeroRomano', () => {
  it('numera los trimestres del pénsum en romano', () => {
    expect(numeroRomano(1)).toBe('I');
    expect(numeroRomano(2)).toBe('II');
    expect(numeroRomano(4)).toBe('IV');
    expect(numeroRomano(9)).toBe('IX');
    expect(numeroRomano(13)).toBe('XIII');
    expect(numeroRomano(14)).toBe('XIV');
  });

  it('cae al arábigo en valores que no son positivos', () => {
    expect(numeroRomano(0)).toBe('0');
    expect(numeroRomano(-2)).toBe('-2');
    expect(numeroRomano(2.5)).toBe('2.5');
  });
});
