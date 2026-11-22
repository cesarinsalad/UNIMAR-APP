import { describe, expect, it } from 'vitest';
import {
  cedulaSchema,
  digitosCedula,
  emailInstitucionalSchema,
  esCedulaValida,
  nombrePersonaSchema,
  normalizarCedula,
} from './identidad';

describe('normalizarCedula', () => {
  it.each([
    ['20123456', 'V-20123456'],
    ['  V-20123456  ', 'V-20123456'],
    ['v20123456', 'V-20123456'],
    ['V 20.123.456', 'V-20123456'],
    ['e-12345678', 'E-12345678'],
    ['E12345678', 'E-12345678'],
  ])('%s → %s', (entrada, esperada) => {
    expect(normalizarCedula(entrada)).toBe(esperada);
  });

  it('deja intacto lo inválido para que el schema lo rechace', () => {
    expect(normalizarCedula('ABC-123')).toBe('ABC-123');
    expect(normalizarCedula('123456')).toBe('123456');
    expect(normalizarCedula('V-1234567890')).toBe('V-1234567890');
  });
});

describe('cedulaSchema', () => {
  it('acepta 7–9 dígitos con prefijo V o E y normaliza', () => {
    expect(cedulaSchema.parse('20123456')).toBe('V-20123456');
    expect(cedulaSchema.parse('v 20.123.456')).toBe('V-20123456');
    expect(cedulaSchema.parse('E-12345678')).toBe('E-12345678');
    expect(cedulaSchema.parse('V-1234567')).toBe('V-1234567');
    expect(cedulaSchema.parse('V-123456789')).toBe('V-123456789');
  });

  it.each(['ABC-123', '123456', 'V-1234567890', 'V-123456', '12345678A', ''])(
    'rechaza "%s"',
    (entrada) => {
      expect(cedulaSchema.safeParse(entrada).success).toBe(false);
    },
  );

  it('digitosCedula elimina el prefijo y separadores', () => {
    expect(digitosCedula('V-20.123.456')).toBe('20123456');
    expect(digitosCedula('E-12345678')).toBe('12345678');
  });

  it('esCedulaValida usa la misma regla que el schema', () => {
    expect(esCedulaValida('20123456')).toBe(true);
    expect(esCedulaValida('V-20123456')).toBe(true);
    expect(esCedulaValida('TEST-123')).toBe(false);
  });
});

describe('emailInstitucionalSchema', () => {
  it('normaliza a minúsculas y acepta solo el dominio institucional', () => {
    expect(emailInstitucionalSchema.parse(' ANA@UNIMAR.EDU.VE ')).toBe(
      'ana@unimar.edu.ve',
    );
    expect(emailInstitucionalSchema.parse('ana.admin@unimar.edu.ve')).toBe(
      'ana.admin@unimar.edu.ve',
    );
  });

  it.each(['ana@gmail.com', 'ana@unimar.edu.ve.evil.com', 'no-es-correo', ''])(
    'rechaza "%s"',
    (entrada) => {
      expect(emailInstitucionalSchema.safeParse(entrada).success).toBe(false);
    },
  );
});

describe('nombrePersonaSchema', () => {
  it('recorta y valida longitud', () => {
    expect(nombrePersonaSchema.parse('  Ana María  ')).toBe('Ana María');
    expect(nombrePersonaSchema.safeParse('A').success).toBe(false);
    expect(nombrePersonaSchema.safeParse('   ').success).toBe(false);
    expect(nombrePersonaSchema.safeParse('x'.repeat(121)).success).toBe(false);
  });
});
