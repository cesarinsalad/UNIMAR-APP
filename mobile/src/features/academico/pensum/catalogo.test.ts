import { PLANES_PENSUM } from './datos.generated';
import {
  buscarPlan,
  etiquetaPlan,
  mapaNombresPorCodigo,
  normalizarNombreCarrera,
  planPorCodigo,
  planesDeCarrera,
  resumenPlan,
} from './catalogo';

/** Las 11 carreras del catálogo del seed/segmentación. */
const CARRERAS_SEED = [
  'Artes, mención Diseño Gráfico',
  'Idiomas Modernos',
  'Psicología, mención Intervención Social',
  'Educación Integral',
  'Comunicación Social',
  'Turismo',
  'Derecho',
  'Administración',
  'Contaduría Pública',
  'Ingeniería de Sistemas',
  'Ingeniería Industrial',
];

describe('catálogo del pénsum local', () => {
  it('genera los 17 planes con identificadores únicos', () => {
    expect(PLANES_PENSUM).toHaveLength(17);
    const ids = new Set(PLANES_PENSUM.map((plan) => plan.id));
    expect(ids.size).toBe(17);
  });

  it('resuelve todas las carreras del catálogo institucional', () => {
    for (const carrera of CARRERAS_SEED) {
      expect(planesDeCarrera(carrera).length).toBeGreaterThanOrEqual(1);
    }
  });

  it('tolera acentos, mayúsculas y puntuación del nombre de carrera', () => {
    expect(planesDeCarrera('INGENIERIA DE SISTEMAS')).toHaveLength(2);
    expect(planesDeCarrera('  contaduría pública  ')).toHaveLength(2);
    expect(planesDeCarrera('Licenciatura en Artes (Diseño Gráfico)')).toHaveLength(2);
  });

  it('ordena los planes del más reciente al más antiguo', () => {
    const sistemas = planesDeCarrera('Ingeniería de Sistemas').map(
      (plan) => plan.version,
    );
    expect(sistemas).toEqual(['17-6', '17-5']);

    const idiomas = planesDeCarrera('Idiomas Modernos').map(
      (plan) => plan.version,
    );
    expect(idiomas).toEqual(['07-B', '07-A']);
  });

  it('Comunicación Social ofrece sus dos menciones', () => {
    const planes = planesDeCarrera('Comunicación Social');
    expect(planes).toHaveLength(2);
    expect(planes.map((plan) => plan.mencion).sort()).toEqual([
      'Audiovisual',
      'Empresarial',
    ]);
  });

  it('devuelve [] para una carrera sin archivo local o vacía', () => {
    expect(planesDeCarrera('Ingeniería Química')).toEqual([]);
    expect(planesDeCarrera(null)).toEqual([]);
    expect(planesDeCarrera('   ')).toEqual([]);
  });

  it('buscarPlan encuentra por id y rechaza ids ajenos', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    expect(plan?.carrera).toBe('Ingeniería de Sistemas');
    expect(buscarPlan('no-existe')).toBeNull();
    expect(buscarPlan(undefined)).toBeNull();
  });

  it('planPorCodigo resuelve el plan del estudiante y tolera mayúsculas', () => {
    const sistemas = planesDeCarrera('Ingeniería de Sistemas');
    expect(planPorCodigo(sistemas, '17-6')?.id).toBe(
      'ingenieria-de-sistemas-17-6',
    );
    expect(planPorCodigo(sistemas, '17-5')?.id).toBe(
      'ingenieria-de-sistemas-17-5',
    );
    expect(planPorCodigo(planesDeCarrera('Idiomas Modernos'), '07-a')?.id).toBe(
      'idiomas-modernos-07-a',
    );
    expect(
      planPorCodigo(planesDeCarrera('Educación Integral'), 'ÚNICO')?.id,
    ).toBe('licenciatura-en-educacion-integral');
  });

  it('planPorCodigo devuelve null si el código no pertenece al catálogo', () => {
    const sistemas = planesDeCarrera('Ingeniería de Sistemas');
    expect(planPorCodigo(sistemas, '99-9')).toBeNull();
    expect(planPorCodigo(sistemas, null)).toBeNull();
    expect(planPorCodigo(sistemas, '   ')).toBeNull();
    expect(planPorCodigo(planesDeCarrera('Ingeniería Química'), '17-6')).toBeNull();
  });
});

describe('estructura de los planes compilados', () => {
  it('Ingeniería de Sistemas 17-5 conserva UC, prelaciones y trimestres', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    expect(plan).not.toBeNull();
    expect(plan?.totalUc).toBe(168);

    const trimestres = plan?.grupos.filter((grupo) => grupo.trimestre !== null) ?? [];
    expect(trimestres).toHaveLength(13);
    expect(trimestres.map((grupo) => grupo.trimestre)).toEqual(
      Array.from({ length: 13 }, (_, i) => i + 1),
    );

    const primero = trimestres[0];
    expect(primero?.totales).toEqual({ ht: 10, hp: 12, ths: 22, uc: 16 });

    const calculo = trimestres[7]?.materias.find(
      (materia) => materia.codigo === 'CAN0804380',
    );
    expect(calculo?.prelaciones).toEqual(['MAV0604380', 'PRD0505380']);
  });

  it('conserva electivas sin código y prelaciones por créditos', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    const electiva = plan?.grupos
      .flatMap((grupo) => grupo.materias)
      .find((materia) => materia.codigo === null && materia.nombre === 'ELECTIVA');
    expect(electiva).toBeDefined();
    expect(electiva?.prelaciones).toContain('100 U.C.');
  });

  it('las secciones complementarias no se numeran como trimestres', () => {
    const plan = buscarPlan('administracion-11-4');
    const titulos = plan?.grupos
      .filter((grupo) => grupo.trimestre === null)
      .map((grupo) => grupo.titulo);
    expect(titulos).toEqual([
      'Otras Unidades Curriculares',
      'Seminario (Modalidades de Grado)',
      'Modalidad de Grado I',
      'Modalidad de Grado II',
      'Socio Humanística',
      'Electiva',
    ]);
  });

  it('Turismo toma el total de su leyenda de créditos', () => {
    expect(buscarPlan('licenciatura-en-turismo')?.totalUc).toBe(186);
  });

  it('resumenPlan describe trimestres y UC', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    expect(plan && resumenPlan(plan)).toBe('13 trimestres · 168 UC');
  });

  it('etiquetaPlan usa el código del documento sin inventar vigencia', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-6');
    expect(plan && etiquetaPlan(plan)).toBe('Plan 17-6');
    const sinVersion = buscarPlan('licenciatura-en-turismo');
    expect(sinVersion && etiquetaPlan(sinVersion)).toBe('Plan');
  });

  it('mapaNombresPorCodigo resuelve las prelaciones del propio plan', () => {
    const plan = buscarPlan('ingenieria-de-sistemas-17-5');
    expect(plan).not.toBeNull();
    const mapa = mapaNombresPorCodigo(plan!);
    expect(mapa.get('CAN0804380')).toBe('CÁLCULO NUMÉRICO');
    expect(mapa.get('MTI0204390')).toBe('MATEMÁTICA I');
  });

  it('normalizarNombreCarrera elimina acentos y signos', () => {
    expect(normalizarNombreCarrera('  Programa: INGENIERÍA  de Sistemas ')).toBe(
      'programa ingenieria de sistemas',
    );
  });
});
