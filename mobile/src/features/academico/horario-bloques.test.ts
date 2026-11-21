import {
  DIAS_SEMANA_HORARIO,
  FILAS_HORARIO_UNIMAR,
  aMinutos,
  alturaFilasHorario,
  alturaTotalGrid,
  calcularPosicionEnGrid,
  construirHorarioSemanal,
  estaEnCurso,
  formatearHora12,
  formatearRango12,
  indiceAsentado,
  obtenerVentanaHorarioDia,
  recesoCubiertoPorClase,
} from './horario-bloques';
import type { MateriaActualDTO } from './types';

function mockMateriaActual(
  id: string,
  overrides: Partial<MateriaActualDTO> = {},
): MateriaActualDTO {
  return {
    id,
    codigo: `COD-${id}`,
    nombre: `Materia ${id}`,
    creditos: 3,
    es_actual: true,
    profesor: 'Prof. Prueba',
    aula: 'A01',
    horario: '',
    cortes: [],
    ...overrides,
  };
}

const MATERIAS_MOCK_USUARIO: MateriaActualDTO[] = [
  mockMateriaActual('mat-1', {
    nombre: 'Auditoría de Sistemas',
    franjas: [
      { dia_semana: 3, aula: 'A21', hora_inicio: '10:20', hora_fin: '12:35' },
      { dia_semana: 4, aula: 'A40', hora_inicio: '11:50', hora_fin: '13:35' },
    ],
  }),
  mockMateriaActual('mat-2', {
    nombre: 'Simulación y Optimización',
    franjas: [
      { dia_semana: 3, aula: 'L04', hora_inicio: '07:10', hora_fin: '08:40' },
      { dia_semana: 4, aula: 'L04', hora_inicio: '10:20', hora_fin: '11:50' },
    ],
  }),
  mockMateriaActual('mat-3', {
    nombre: 'Trabajo de Investigación II',
    franjas: [
      { dia_semana: 1, aula: 'L05', hora_inicio: '11:50', hora_fin: '14:20' },
      { dia_semana: 2, aula: 'A40', hora_inicio: '11:05', hora_fin: '13:35' },
    ],
  }),
];

describe('FILAS_HORARIO_UNIMAR', () => {
  it('contiene exactamente 21 bloques académicos de 45 min y 3 recesos en orden', () => {
    expect(FILAS_HORARIO_UNIMAR).toHaveLength(24);
    const bloques = FILAS_HORARIO_UNIMAR.filter((f) => f.tipo === 'bloque');
    const recesos = FILAS_HORARIO_UNIMAR.filter((f) => f.tipo === 'receso');

    expect(bloques).toHaveLength(21);
    expect(recesos).toHaveLength(3);
    expect(recesos.map((r) => `${r.inicio}-${r.fin}`)).toEqual([
      '08:40-08:50',
      '12:35-12:50',
      '18:50-19:00',
    ]);

    for (const bloque of bloques) {
      expect(bloque.finMin - bloque.inicioMin).toBe(45);
    }
    for (let i = 1; i < FILAS_HORARIO_UNIMAR.length; i += 1) {
      const previa = FILAS_HORARIO_UNIMAR[i - 1];
      const actual = FILAS_HORARIO_UNIMAR[i];
      expect(previa?.finMin).toBe(actual?.inicioMin);
    }
  });

  it('cubre los 7 días ISO de Lunes a Domingo', () => {
    expect(DIAS_SEMANA_HORARIO.map((d) => d.iso)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
});

describe('helpers de hora', () => {
  it.each([
    ['07:10', '07:10 am'],
    ['11:50', '11:50 am'],
    ['12:35', '12:35 pm'],
    ['13:35', '01:35 pm'],
    ['00:00', '12:00 am'],
    ['23:30', '11:30 pm'],
  ])('formatearHora12(%s) → %s', (entrada, esperado) => {
    expect(formatearHora12(entrada)).toBe(esperado);
  });

  it('formatearRango12 combina inicio y fin', () => {
    expect(formatearRango12('11:50', '14:20')).toBe('11:50 am – 02:20 pm');
  });

  it('aMinutos rechaza formatos inválidos', () => {
    expect(aMinutos('24:00')).toBeNull();
    expect(aMinutos('12:60')).toBeNull();
    expect(aMinutos('abc')).toBeNull();
    expect(aMinutos('07:10')).toBe(430);
  });
});

describe('construirHorarioSemanal', () => {
  it('proyecta las 3 materias reales del mock con bloques exactos, cruce de receso y contigüidad sin solape', () => {
    const horario = construirHorarioSemanal(MATERIAS_MOCK_USUARIO);

    expect(horario.tieneBloquesEstructurados).toBe(true);
    expect(horario.totalSesiones).toBe(6);
    expect(horario.leyenda).toHaveLength(3);

    // Lunes: Trabajo de Investigación II 11:50–14:20 cruza el receso 12:35–12:50 (b7..b9 → filas 7..10)
    const lunes = horario.porDia[1] ?? [];
    expect(lunes).toHaveLength(1);
    expect(lunes[0]).toMatchObject({
      aula: 'L05',
      filaInicio: 7,
      filaFin: 10,
      cantidadBloques: 3,
      carril: 0,
      totalCarriles: 1,
    });

    // Martes: Trabajo de Investigación II 11:05–13:35 (b6..b8 → filas 6..9)
    const martes = horario.porDia[2] ?? [];
    expect(martes).toHaveLength(1);
    expect(martes[0]).toMatchObject({
      aula: 'A40',
      filaInicio: 6,
      filaFin: 9,
      cantidadBloques: 3,
    });

    // Miércoles: Simulación (07:10–08:40 → filas 0..1) y Auditoría (10:20–12:35 → filas 5..7)
    const miercoles = horario.porDia[3] ?? [];
    expect(miercoles).toHaveLength(2);
    expect(miercoles[0]).toMatchObject({
      materia: { id: 'mat-2' },
      filaInicio: 0,
      filaFin: 1,
      cantidadBloques: 2,
    });
    expect(miercoles[1]).toMatchObject({
      materia: { id: 'mat-1' },
      filaInicio: 5,
      filaFin: 7,
      cantidadBloques: 3,
    });

    // Jueves: Simulación 10:20–11:50 (filas 5..6) y Auditoría 11:50–13:35 (filas 7..9) — contiguas sin solapamiento
    const jueves = horario.porDia[4] ?? [];
    expect(jueves).toHaveLength(2);
    expect(jueves[0]).toMatchObject({
      materia: { id: 'mat-2' },
      filaInicio: 5,
      filaFin: 6,
      carril: 0,
      totalCarriles: 1,
    });
    expect(jueves[1]).toMatchObject({
      materia: { id: 'mat-1' },
      filaInicio: 7,
      filaFin: 9,
      carril: 0,
      totalCarriles: 1,
    });

    expect(horario.porDia[5]).toHaveLength(0);
    expect(horario.porDia[6]).toHaveLength(0);
    expect(horario.porDia[7]).toHaveLength(0);
  });

  it('asigna carriles horizontales cuando dos clases se solapan el mismo día', () => {
    const horario = construirHorarioSemanal([
      mockMateriaActual('a', {
        franjas: [{ dia_semana: 5, aula: 'A1', hora_inicio: '08:50', hora_fin: '10:20' }],
      }),
      mockMateriaActual('b', {
        franjas: [{ dia_semana: 5, aula: 'A2', hora_inicio: '09:35', hora_fin: '11:05' }],
      }),
    ]);

    const viernes = horario.porDia[5] ?? [];
    expect(viernes).toHaveLength(2);
    expect(viernes.map((c) => [c.carril, c.totalCarriles])).toEqual([
      [0, 2],
      [1, 2],
    ]);
  });

  it('usa fallback dias_semana + hora_inicio/fin si no hay franjas', () => {
    const horario = construirHorarioSemanal([
      mockMateriaActual('a', {
        dias_semana: [1, 3],
        hora_inicio: '19:00',
        hora_fin: '20:30',
        aula: 'N02',
      }),
    ]);

    expect(horario.tieneBloquesEstructurados).toBe(true);
    expect(horario.porDia[1]?.[0]).toMatchObject({
      filaInicio: 18,
      filaFin: 19,
      cantidadBloques: 2,
      aula: 'N02',
    });
    expect(horario.porDia[3]?.[0]).toMatchObject({
      filaInicio: 18,
      filaFin: 19,
    });
  });

  it('marca tieneBloquesEstructurados=false si la API real solo envía horario plano', () => {
    const horario = construirHorarioSemanal([
      mockMateriaActual('a', { horario: 'Lun 10:20-12:35' }),
    ]);
    expect(horario.tieneBloquesEstructurados).toBe(false);
    expect(horario.totalSesiones).toBe(0);
  });
});

describe('geometría de grilla', () => {
  it('calcula altura total y posición exacta incluyendo recesos intermedios', () => {
    expect(alturaTotalGrid(56, 24)).toBe(21 * 56 + 3 * 24);
    // Primer bloque (b1 = índice 0)
    expect(calcularPosicionEnGrid(0, 1, 56, 24)).toEqual({ top: 0, height: 112 });
    // b7..b9 (índices 7..10): incluye b7 (56) + r2 (24) + b8 (56) + b9 (56) = 192
    // Antes de índice 7: b1..b6 (6*56) + r1 (24) = 360
    expect(calcularPosicionEnGrid(7, 10, 56, 24)).toEqual({ top: 360, height: 192 });
  });

  it('recorta las horas vacías del día sin perder recesos ni desalinear sus clases', () => {
    const horario = construirHorarioSemanal(MATERIAS_MOCK_USUARIO);
    const jueves = horario.porDia[4] ?? [];
    const ventana = obtenerVentanaHorarioDia(jueves);

    expect(ventana.filaOrigen).toBe(5);
    expect(ventana.filas.map((fila) => fila.id)).toEqual(['b5', 'b6', 'b7', 'r2', 'b8']);
    expect(alturaFilasHorario(ventana.filas, 56, 24)).toBe(4 * 56 + 24);

    // Simulación comienza en el borde superior; Auditoría arranca tras dos bloques.
    expect(calcularPosicionEnGrid(5, 6, 56, 24, ventana.filaOrigen)).toEqual({
      top: 0,
      height: 112,
    });
    expect(calcularPosicionEnGrid(7, 9, 56, 24, ventana.filaOrigen)).toEqual({
      top: 112,
      height: 56 + 24 + 56,
    });
  });

  it('devuelve una ventana vacía cuando el día no tiene sesiones', () => {
    expect(obtenerVentanaHorarioDia([])).toEqual({ filas: [], filaOrigen: 0 });
    expect(alturaFilasHorario([], 56, 24)).toBe(0);
  });
});

describe('recesoCubiertoPorClase y estaEnCurso', () => {
  it('distingue un receso libre de uno atravesado por una clase continua', () => {
    const horario = construirHorarioSemanal(MATERIAS_MOCK_USUARIO);
    const miercoles = horario.porDia[3] ?? [];
    const jueves = horario.porDia[4] ?? [];

    // Índice 2 = receso r1 (08:40–08:50) en Miércoles (entre 07:10–08:40 y 10:20–12:35) → libre
    expect(recesoCubiertoPorClase(2, miercoles)).toBe(false);
    // Índice 8 = receso r2 (12:35–12:50) en Jueves (Auditoría 11:50–13:35 lo cruza) → cubierto
    expect(recesoCubiertoPorClase(8, jueves)).toBe(true);
  });

  it('detecta clase en curso dentro de [inicio, fin) solo en el día correspondiente', () => {
    const horario = construirHorarioSemanal(MATERIAS_MOCK_USUARIO);
    const simulacionJueves = (horario.porDia[4] ?? [])[0];
    if (!simulacionJueves) throw new Error('Sesión de prueba no encontrada');

    // Jueves 2026-10-08 10:20 → dentro de 10:20–11:50
    expect(estaEnCurso(simulacionJueves, new Date(2026, 9, 8, 10, 20, 0, 0))).toBe(true);
    // Jueves 2026-10-08 10:19 → antes de inicio
    expect(estaEnCurso(simulacionJueves, new Date(2026, 9, 8, 10, 19, 0, 0))).toBe(false);
    // Jueves 2026-10-08 11:50 → exactamente al fin (exclusivo)
    expect(estaEnCurso(simulacionJueves, new Date(2026, 9, 8, 11, 50, 0, 0))).toBe(false);
    // Miércoles 2026-10-07 10:45 → otro día
    expect(estaEnCurso(simulacionJueves, new Date(2026, 9, 7, 10, 45, 0, 0))).toBe(false);
  });
});

describe('indiceAsentado', () => {
  const ANCHO = 300;
  const TOTAL = 7;

  it('redondea al múltiplo exacto más cercano', () => {
    expect(indiceAsentado(0, ANCHO, TOTAL)).toBe(0);
    expect(indiceAsentado(ANCHO, ANCHO, TOTAL)).toBe(1);
    expect(indiceAsentado(ANCHO * 2.4, ANCHO, TOTAL)).toBe(2);
    expect(indiceAsentado(ANCHO * 2.6, ANCHO, TOTAL)).toBe(3);
  });

  it('un offset entre páginas siempre resuelve a una sola', () => {
    expect(indiceAsentado(ANCHO * 1.4, ANCHO, TOTAL)).toBe(1);
    expect(indiceAsentado(ANCHO * 1.6, ANCHO, TOTAL)).toBe(2);
  });

  it('acota al rango y tolera intervalos inválidos', () => {
    expect(indiceAsentado(-ANCHO, ANCHO, TOTAL)).toBe(0);
    expect(indiceAsentado(ANCHO * 99, ANCHO, TOTAL)).toBe(TOTAL - 1);
    expect(indiceAsentado(ANCHO, 0, TOTAL)).toBe(0);
    expect(indiceAsentado(ANCHO, ANCHO, 0)).toBe(0);
  });
});
