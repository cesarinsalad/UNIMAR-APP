import { etiquetaCategoria } from './helpers';
import {
  CATEGORIAS_COMUNICADO,
  etiquetaCategoriaComunicado,
  type CategoriaComunicado,
} from './categorias';

describe('CATEGORIAS_COMUNICADO', () => {
  it('ofrece las 12 categorías definitivas en el orden canónico', () => {
    expect(CATEGORIAS_COMUNICADO.map((c) => c.valor)).toEqual<CategoriaComunicado[]>([
      'DECANATOS',
      'EXTENSION',
      'CULTURA',
      'POSTGRADO',
      'DEPORTE',
      'RELIGION',
      'PRENSA',
      'FERIAS_EXPOSICIONES',
      'CONFERENCIAS_TALLERES',
      'PROMOCIONES_GRADO',
      'INSCRIPCIONES',
      'OTROS',
    ]);
  });

  it('usa las etiquetas visibles con acentos y espacios', () => {
    expect(CATEGORIAS_COMUNICADO.map((c) => c.etiqueta)).toEqual([
      'Decanatos',
      'Extensión',
      'Cultura',
      'Postgrado',
      'Deporte',
      'Religión',
      'Prensa',
      'Ferias y Exposiciones',
      'Conferencias y Talleres',
      'Promociones de Grado',
      'Inscripciones',
      'Otros',
    ]);
  });
});

describe('etiquetaCategoriaComunicado', () => {
  it('traduce cada clave del wire a su etiqueta', () => {
    expect(etiquetaCategoriaComunicado('FERIAS_EXPOSICIONES')).toBe(
      'Ferias y Exposiciones',
    );
    expect(etiquetaCategoriaComunicado('CONFERENCIAS_TALLERES')).toBe(
      'Conferencias y Talleres',
    );
    expect(etiquetaCategoriaComunicado('PROMOCIONES_GRADO')).toBe(
      'Promociones de Grado',
    );
  });

  it('null, undefined o claves viejas no inventan etiqueta', () => {
    expect(etiquetaCategoriaComunicado(null)).toBeNull();
    expect(etiquetaCategoriaComunicado(undefined)).toBeNull();
    expect(etiquetaCategoriaComunicado('EVENTO')).toBeNull();
  });
});

describe('etiquetaCategoria (eyebrow del feed)', () => {
  it('usa la etiqueta del catálogo', () => {
    expect(etiquetaCategoria({ categoria: 'CULTURA' })).toBe('Cultura');
    expect(etiquetaCategoria({ categoria: 'CONFERENCIAS_TALLERES' })).toBe(
      'Conferencias y Talleres',
    );
  });

  it('una clave fuera del catálogo cae al genérico Comunicado (nunca a la audiencia)', () => {
    expect(etiquetaCategoria({ categoria: 'EVENTO' })).toBe('Comunicado');
  });
});
