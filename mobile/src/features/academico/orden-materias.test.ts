// Tests del orden de materias en curso en Notas (cálculo puro, sin red).
import { ordenarMateriasActuales, tieneClaseEnDia } from './orden-materias';
import type { MateriaActualDTO } from './types';

const MIERCOLES = 3;

function materia(
  id: string,
  nombre: string,
  overrides: Partial<MateriaActualDTO> = {},
): MateriaActualDTO {
  return {
    id,
    codigo: `MAT-${id}`,
    nombre,
    creditos: 3,
    es_actual: true,
    profesor: 'Prof. X',
    aula: 'A21',
    horario: '',
    cortes: [],
    ...overrides,
  };
}

describe('tieneClaseEnDia', () => {
  it('detecta una franja del día pedido y descarta otros días', () => {
    const m = materia('a', 'Bases de Datos', {
      franjas: [{ dia_semana: 3, aula: 'B10', hora_inicio: '10:20', hora_fin: '12:35' }],
    });
    expect(tieneClaseEnDia(m, MIERCOLES)).toBe(true);
    expect(tieneClaseEnDia(m, 4)).toBe(false);
  });

  it('usa el fallback dias_semana cuando no hay franjas', () => {
    const m = materia('a', 'Bases de Datos', {
      dias_semana: [3],
      hora_inicio: '10:20',
      hora_fin: '12:35',
    });
    expect(tieneClaseEnDia(m, MIERCOLES)).toBe(true);
  });

  it('sin horario estructurado nunca es de hoy', () => {
    expect(tieneClaseEnDia(materia('a', 'Bases de Datos'), MIERCOLES)).toBe(false);
  });
});

describe('ordenarMateriasActuales', () => {
  it('sin clases hoy → alfabético puro', () => {
    const r = ordenarMateriasActuales(
      [
        materia('c', 'Redes de Computadoras'),
        materia('a', 'Bases de Datos II'),
        materia('b', 'Matemática Discreta'),
      ],
      MIERCOLES,
    );
    expect(r.map((m) => m.nombre)).toEqual([
      'Bases de Datos II',
      'Matemática Discreta',
      'Redes de Computadoras',
    ]);
  });

  it('las materias con clase hoy van primero, también alfabéticas', () => {
    const r = ordenarMateriasActuales(
      [
        materia('a', 'Algoritmos', { franjas: [] }),
        materia('b', 'Sistemas Operativos', {
          franjas: [{ dia_semana: 3, aula: 'B10', hora_inicio: '10:20', hora_fin: '12:35' }],
        }),
        materia('c', 'Bases de Datos', {
          dias_semana: [3],
          hora_inicio: '07:10',
          hora_fin: '08:40',
        }),
        materia('d', 'Compiladores', {
          franjas: [{ dia_semana: 4, aula: 'A21', hora_inicio: '10:20', hora_fin: '12:35' }],
        }),
      ],
      MIERCOLES,
    );
    expect(r.map((m) => m.nombre)).toEqual([
      'Bases de Datos',
      'Sistemas Operativos',
      'Algoritmos',
      'Compiladores',
    ]);
  });

  it('ignora tildes y mayúsculas al ordenar', () => {
    const r = ordenarMateriasActuales(
      [materia('a', 'álgebra Lineal'), materia('b', 'Base de Datos'), materia('c', 'Análisis')],
      MIERCOLES,
    );
    expect(r.map((m) => m.nombre)).toEqual([
      'álgebra Lineal',
      'Análisis',
      'Base de Datos',
    ]);
  });

  it('desempata por código y por id', () => {
    const r = ordenarMateriasActuales(
      [
        materia('z', 'Física', { codigo: 'IS-201' }),
        materia('y', 'Física', { codigo: 'IS-101' }),
        materia('x', 'Física', { codigo: 'IS-101' }),
      ],
      MIERCOLES,
    );
    expect(r.map((m) => m.id)).toEqual(['x', 'y', 'z']);
  });

  it('no muta el array original', () => {
    const original = [materia('b', 'Zoología'), materia('a', 'Anatomía')];
    const copia = [...original];
    ordenarMateriasActuales(original, MIERCOLES);
    expect(original).toEqual(copia);
  });
});
