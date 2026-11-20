import {
  calcularNotas,
  crearEvaluacionesIniciales,
  formatearNotaDecimal,
  formatearPorcentaje,
  validarCambioNota,
  validarCambioPonderacion,
  type EvaluacionEntrada,
} from './calculadora';
import { useCalculadoraStore } from './store/calculadora.store';

function evalRow(
  id: string,
  nota: string,
  ponderacion: string,
): EvaluacionEntrada {
  return { id, nota, ponderacion };
}

describe('validarCambioNota (rango UNIMAR 01–20)', () => {
  it('acepta vacíos, enteros y decimales con coma o punto hasta 20', () => {
    expect(validarCambioNota('')).toEqual({ aceptado: true, valor: '', aviso: null });
    expect(validarCambioNota('01')).toEqual({ aceptado: true, valor: '01', aviso: null });
    expect(validarCambioNota('15,75')).toEqual({ aceptado: true, valor: '15.75', aviso: null });
    expect(validarCambioNota('20')).toEqual({ aceptado: true, valor: '20', aviso: null });
    expect(validarCambioNota('0')).toEqual({ aceptado: true, valor: '0', aviso: null });
  });

  it('rechaza valores mayores a 20 con aviso explícito', () => {
    const res = validarCambioNota('20.01');
    expect(res.aceptado).toBe(false);
    expect(res.aviso).toBe('La nota máxima permitida es 20 puntos.');

    const res21 = validarCambioNota('21');
    expect(res21.aceptado).toBe(false);
    expect(res21.aviso).toBe('La nota máxima permitida es 20 puntos.');
  });

  it('rechaza caracteres no numéricos, signos negativos y punto suelto', () => {
    expect(validarCambioNota('-5').aceptado).toBe(false);
    expect(validarCambioNota('abc').aceptado).toBe(false);
    expect(validarCambioNota('.').aceptado).toBe(false);
    expect(validarCambioNota('14.123').aceptado).toBe(false);
  });
});

describe('validarCambioPonderacion (tope estricto 100%)', () => {
  it('permite hasta lo disponible incluyendo decimales exactos (33.33 + 33.33 + 33.34 = 100)', () => {
    expect(validarCambioPonderacion('33.34', 66.66)).toEqual({
      aceptado: true,
      valor: '33.34',
      aviso: null,
    });
  });

  it('bloquea cuando supera el disponible con aviso del máximo permitido', () => {
    const res = validarCambioPonderacion('45', 60);
    expect(res.aceptado).toBe(false);
    expect(res.aviso).toBe('El total no puede superar 100% (máximo disponible: 40%).');
  });

  it('bloquea cuando ya se alcanzó el 100%', () => {
    const res = validarCambioPonderacion('5', 100);
    expect(res.aceptado).toBe(false);
    expect(res.aviso).toBe('Ya alcanzaste el 100% de ponderación.');
  });
});

describe('calcularNotas', () => {
  it('filas vacías → estado sinDatos y puntos null', () => {
    const res = calcularNotas(crearEvaluacionesIniciales());
    expect(res.estado).toBe('sinDatos');
    expect(res.puntosAcumulados).toBeNull();
    expect(res.ponderacionAsignada).toBe(0);
    expect(res.ponderacionDisponible).toBe(100);
    expect(res.proyeccion).toBeNull();
    expect(res.tieneErrores).toBe(false);
  });

  it('marca error inline si la nota es 0 o menor a 1 y la excluye del cálculo', () => {
    const res = calcularNotas([evalRow('1', '0', '40'), evalRow('2', '16', '60')]);
    expect(res.filas[0]?.errorNota).toBe('La nota debe estar entre 01 y 20');
    expect(res.filas[0]?.validaParaCalculo).toBe(false);
    expect(res.ponderacionAsignada).toBe(100);
    expect(res.ponderacionEvaluada).toBe(60);
    expect(res.puntosAcumulados).toBe(9.6);
    expect(res.tieneErrores).toBe(true);
  });

  it('marca error si una ponderación supera 100 o la suma excede 100%', () => {
    const indiv = calcularNotas([evalRow('1', '15', '120')]);
    expect(indiv.filas[0]?.errorPonderacion).toBe('Debe ser mayor a 0% y hasta 100%');
    expect(indiv.tieneErrores).toBe(true);

    const excede = calcularNotas([evalRow('1', '15', '60'), evalRow('2', '16', '50')]);
    expect(excede.excedePonderacion).toBe(true);
    expect(excede.puntosAcumulados).toBeNull();
    expect(excede.tieneErrores).toBe(true);
  });

  it('calcula progreso parcial alcanzable con ceil en nota necesaria hacia 9.5', () => {
    // 14 * 40% = 5.60 pts; falta 60% → necesita (9.5 - 5.6) / 0.6 = 6.5
    const exacto = calcularNotas([evalRow('1', '14', '40'), evalRow('2', '', '60')]);
    expect(exacto.estado).toBe('enProgreso');
    expect(exacto.esFinal).toBe(false);
    expect(exacto.puntosAcumulados).toBe(5.6);
    expect(exacto.promedioEvaluado).toBe(14);
    expect(exacto.ponderacionAsignada).toBe(100);
    expect(exacto.ponderacionEvaluada).toBe(40);
    expect(exacto.proyeccion).toEqual({
      tipo: 'alcanzable',
      notaNecesaria: 6.5,
      ponderacionRestante: 60,
    });

    // 13 * 40% = 5.20 pts; falta 60% → necesita (9.5 - 5.2) / 0.6 = 7.1666... → ceil 7.17
    const periodico = calcularNotas([evalRow('1', '13', '40'), evalRow('2', '', '60')]);
    expect(periodico.proyeccion).toEqual({
      tipo: 'alcanzable',
      notaNecesaria: 7.17,
      ponderacionRestante: 60,
    });
  });

  it('detecta aprobación asegurada antes de llegar al 100% (≥ 9.5)', () => {
    // 16 * 60% = 9.60 pts ≥ 9.5
    const res = calcularNotas([evalRow('1', '16', '60')]);
    expect(res.estado).toBe('enProgreso');
    expect(res.puntosAcumulados).toBe(9.6);
    expect(res.proyeccion).toEqual({ tipo: 'asegurada' });
  });

  it('detecta escenario inalcanzable (> 20 necesarios en lo restante)', () => {
    // 1 * 60% = 0.60 pts; faltan 8.90 en 40% → necesita 22.25 > 20
    const res = calcularNotas([evalRow('1', '01', '60')]);
    expect(res.estado).toBe('enProgreso');
    expect(res.proyeccion).toEqual({
      tipo: 'inalcanzable',
      notaNecesaria: 22.25,
      ponderacionRestante: 40,
    });
  });

  it('cierra nota final al completar 100% evaluado (borde exacto en 9.5, aprobada y reprobada)', () => {
    const borde = calcularNotas([evalRow('1', '08', '50'), evalRow('2', '11', '50')]);
    expect(borde.esFinal).toBe(true);
    expect(borde.puntosAcumulados).toBe(9.5);
    expect(borde.estado).toBe('aprobada');
    expect(borde.proyeccion).toBeNull();

    const reprobada = calcularNotas([evalRow('1', '10', '40'), evalRow('2', '09', '60')]);
    expect(reprobada.esFinal).toBe(true);
    expect(reprobada.puntosAcumulados).toBe(9.4);
    expect(reprobada.estado).toBe('reprobada');

    const aprobada = calcularNotas([evalRow('1', '14', '40'), evalRow('2', '16', '60')]);
    expect(aprobada.esFinal).toBe(true);
    expect(aprobada.puntosAcumulados).toBe(15.2);
    expect(aprobada.estado).toBe('aprobada');
  });
});

describe('formateo de calculadora', () => {
  it('formatea notas y porcentajes con coma decimal', () => {
    expect(formatearNotaDecimal(15.2)).toBe('15,20');
    expect(formatearPorcentaje(40)).toBe('40%');
    expect(formatearPorcentaje(33.33)).toBe('33,33%');
  });
});

describe('useCalculadoraStore', () => {
  beforeEach(() => {
    useCalculadoraStore.getState().limpiar();
  });

  it('mantiene el tope de 100% y 20 pts entre filas y permite agregar/eliminar/limpiar', () => {
    const store = useCalculadoraStore.getState();
    store.actualizarNota('ev-1', '16');
    store.actualizarPonderacion('ev-1', '60');
    store.actualizarPonderacion('ev-2', '50');

    expect(useCalculadoraStore.getState().evaluaciones[1]?.ponderacion).toBe('');
    expect(useCalculadoraStore.getState().avisoLimite?.mensaje).toBe(
      'El total no puede superar 100% (máximo disponible: 40%).',
    );

    useCalculadoraStore.getState().actualizarPonderacion('ev-2', '40');
    expect(useCalculadoraStore.getState().evaluaciones[1]?.ponderacion).toBe('40');
    expect(useCalculadoraStore.getState().avisoLimite).toBeNull();

    // No agrega si ya llegó al 100%
    useCalculadoraStore.getState().agregarEvaluacion();
    expect(useCalculadoraStore.getState().evaluaciones).toHaveLength(2);

    useCalculadoraStore.getState().eliminarEvaluacion('ev-2');
    expect(useCalculadoraStore.getState().evaluaciones).toHaveLength(1);

    // Con 1 sola fila, no elimina la última
    useCalculadoraStore.getState().eliminarEvaluacion('ev-1');
    expect(useCalculadoraStore.getState().evaluaciones).toHaveLength(1);

    useCalculadoraStore.getState().agregarEvaluacion();
    expect(useCalculadoraStore.getState().evaluaciones).toHaveLength(2);

    useCalculadoraStore.getState().limpiar();
    expect(useCalculadoraStore.getState().evaluaciones).toEqual(crearEvaluacionesIniciales());
  });
});
