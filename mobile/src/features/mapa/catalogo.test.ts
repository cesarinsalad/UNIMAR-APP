import { normalizarCodigo, pareceCodigo, rangoCodigos } from './codigos';
import {
  buscarLugares,
  indexarCodigos,
  lugarPorId,
  resolverAula,
  rotuloCodigo,
  LUGARES,
} from './catalogo';
import { ALTO_PLANO, ANCHO_PLANO, MIN_X_PLANO } from './datos/campus';
import type { Lugar } from './types';

describe('normalizarCodigo', () => {
  it.each([
    ['A21', 'A21'],
    ['A-21', 'A21'],
    ['a 21', 'A21'],
    ['Aula A-21', 'A21'],
    ['Aula 21', 'A21'],
    ['21', 'A21'],
    ['A-01', 'A1'],
    ['L04', 'L4'],
    ['Lab. 4', 'L4'],
    ['laboratorio 05', 'L5'],
    ['A40', 'A40'],
  ])('%s → %s', (crudo, esperado) => {
    expect(normalizarCodigo(crudo)).toBe(esperado);
  });

  it('pareceCodigo distingue códigos de nombres', () => {
    expect(pareceCodigo('a-35')).toBe(true);
    expect(pareceCodigo('Lab 2')).toBe(true);
    expect(pareceCodigo('Biblioteca')).toBe(false);
    expect(pareceCodigo('Caja')).toBe(false);
  });

  it('rangoCodigos expande inclusivo', () => {
    expect(rangoCodigos('A', 1, 4)).toEqual(['A1', 'A2', 'A3', 'A4']);
  });
});

describe('resolverAula', () => {
  it('resuelve las aulas que manda el BFF (mock académico)', () => {
    expect(resolverAula('A21')?.lugar.id).toBe('a-21');
    expect(resolverAula('A40')?.lugar.id).toBe('a-40');
    expect(resolverAula('L04')?.lugar.id).toBe('lab-4');
    expect(resolverAula('L05')?.lugar.id).toBe('lab-5-6');
  });

  it('resuelve códigos dentro de un rango del plano', () => {
    const r = resolverAula('A-35');
    expect(r?.lugar.id).toBe('a-30-39');
    expect(r?.codigo).toBe('A35');
    expect(resolverAula('A03')?.lugar.id).toBe('a-01-04');
  });

  it('devuelve null para un código no catalogado', () => {
    expect(resolverAula('A99')).toBeNull();
  });

  it('toma el piso por código antes que el del lugar', () => {
    const bloque: Lugar = {
      id: 'x',
      nombre: 'X',
      tipo: 'AULA',
      codigos: ['A1', 'A2'],
      piso: 0,
      pisoPorCodigo: { A2: 2 },
      poligono: [],
    };
    const indice = indexarCodigos([bloque]);
    expect(resolverAula('A-02', indice)?.piso).toBe(2);
    expect(resolverAula('A-01', indice)?.piso).toBe(0);
  });

  it('rechaza un código repetido entre lugares', () => {
    const a: Lugar = { id: 'a', nombre: 'a', tipo: 'AULA', codigos: ['A1'], poligono: [] };
    const b: Lugar = { id: 'b', nombre: 'b', tipo: 'AULA', codigos: ['A-01'], poligono: [] };
    expect(() => indexarCodigos([a, b])).toThrow(/duplicado/);
  });
});

describe('rotuloCodigo', () => {
  it('formatea como el plano', () => {
    expect(rotuloCodigo('A5')).toBe('A-05');
    expect(rotuloCodigo('A35')).toBe('A-35');
    expect(rotuloCodigo('L4')).toBe('Lab. 4');
  });
});

describe('buscarLugares', () => {
  it('un código encuentra primero su bloque', () => {
    expect(buscarLugares('a35')[0]?.id).toBe('a-30-39');
  });

  it('ignora acentos y mayúsculas', () => {
    const ids = buscarLugares('banos').map((l) => l.id);
    expect(ids).toEqual(expect.arrayContaining(['banos-norte', 'banos-copiado', 'banos-comedor']));
    expect(buscarLugares('ADMINISTRACION')[0]?.id).toBe('administracion');
  });

  it('busca por palabra dentro del nombre', () => {
    expect(buscarLugares('idiomas').map((l) => l.id)).toContain('centro-idiomas');
  });

  it('consulta vacía no devuelve nada', () => {
    expect(buscarLugares('  ')).toEqual([]);
  });
});

describe('catálogo del campus', () => {
  it('ids únicos', () => {
    const ids = LUGARES.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(lugarPorId('biblioteca')?.nombre).toBe('Biblioteca');
  });

  it('polígonos válidos dentro del plano', () => {
    for (const lugar of LUGARES) {
      expect(lugar.poligono.length).toBeGreaterThanOrEqual(3);
      for (const [x, y] of lugar.poligono) {
        expect(x).toBeGreaterThanOrEqual(MIN_X_PLANO);
        expect(x).toBeLessThanOrEqual(ANCHO_PLANO);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(ALTO_PLANO);
      }
    }
  });

  it('conserva la información de edificios multinivel y zonas planas', () => {
    const a21 = lugarPorId('a-21');
    expect(a21?.pisos).toBe(2);
    expect(a21?.piso).toBe(1);
    expect(resolverAula('A21')?.piso).toBe(1);

    expect(lugarPorId('a-30-39')?.pisos).toBe(3);
    expect(lugarPorId('a-01-04')?.pisos).toBe(3);
    expect(lugarPorId('innovar')?.pisos).toBe(2);
    expect(lugarPorId('uniradio')?.pisos).toBe(2);
    expect(lugarPorId('a-05')?.pisos).toBeUndefined();
    expect(lugarPorId('a-06')?.pisos).toBeUndefined();
    expect(lugarPorId('vicerrectorado-academico')?.pisos).toBe(2);
    expect(lugarPorId('sala-conferencias-2')?.pisos).toBe(2);
    expect(lugarPorId('a-40')?.pisos).toBe(2);
    expect(lugarPorId('canchas')?.pisos).toBe(0);
    expect(lugarPorId('estacionamiento')?.pisos).toBe(0);
  });
});
