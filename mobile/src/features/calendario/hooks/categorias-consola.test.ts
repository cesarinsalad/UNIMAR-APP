import {
  audienciaDeCategoria,
  categoriaDeEvento,
  categoriasConsola,
  tipoWireDeCategoria,
} from './categorias-consola';

describe('categoriasConsola', () => {
  it('ADMIN: las cuatro categorías oficiales (sin personales)', () => {
    expect(categoriasConsola('ADMIN')).toEqual([
      'CAMPUS',
      'DECANATO',
      'INSTITUCIONAL',
      'FERIADO',
    ]);
  });

  it('COMUNICADOR: solo eventos de decanato', () => {
    expect(categoriasConsola('COMUNICADOR')).toEqual(['DECANATO']);
  });

  it('roles sin consola y sin rol: nada (el guard de la consola ya rebota, esto es defensa)', () => {
    for (const rol of ['ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const) {
      expect(categoriasConsola(rol)).toEqual([]);
    }
    expect(categoriasConsola(null)).toEqual([]);
    expect(categoriasConsola(undefined)).toEqual([]);
  });

  it('el default del formulario es el primero: CAMPUS / DECANATO', () => {
    expect(categoriasConsola('ADMIN')[0]).toBe('CAMPUS');
    expect(categoriasConsola('COMUNICADOR')[0]).toBe('DECANATO');
  });
});

describe('tipoWireDeCategoria', () => {
  it('Campus y Decanato son OFICIAL en el wire', () => {
    expect(tipoWireDeCategoria('CAMPUS')).toBe('OFICIAL');
    expect(tipoWireDeCategoria('DECANATO')).toBe('OFICIAL');
  });

  it('Institucional y Feriado viajan con su propio tipo', () => {
    expect(tipoWireDeCategoria('INSTITUCIONAL')).toBe('INSTITUCIONAL');
    expect(tipoWireDeCategoria('FERIADO')).toBe('FERIADO');
  });
});

describe('categoriaDeEvento', () => {
  it('OFICIAL sin audiencia es Campus; con audiencia es Decanato', () => {
    expect(categoriaDeEvento('OFICIAL', [])).toBe('CAMPUS');
    expect(categoriaDeEvento('OFICIAL', [5])).toBe('DECANATO');
  });

  it('Institucional y Feriado conservan su categoría', () => {
    expect(categoriaDeEvento('INSTITUCIONAL', [])).toBe('INSTITUCIONAL');
    expect(categoriaDeEvento('FERIADO', [])).toBe('FERIADO');
  });
});

describe('audienciaDeCategoria', () => {
  it('Campus es un OFICIAL global: lista vacía, nunca null', () => {
    expect(audienciaDeCategoria('ADMIN', 'CAMPUS', null, [3, 5])).toEqual([]);
  });

  it('Decanato usa la regla del wire (COMUNICADOR fijo a su decanato)', () => {
    expect(audienciaDeCategoria('ADMIN', 'DECANATO', null, [3, 5])).toEqual([3, 5]);
    expect(audienciaDeCategoria('COMUNICADOR', 'DECANATO', 5, null)).toEqual([5]);
  });

  it('Institucional y Feriado no aceptan audiencia', () => {
    expect(audienciaDeCategoria('ADMIN', 'INSTITUCIONAL', null, [3])).toBeNull();
    expect(audienciaDeCategoria('ADMIN', 'FERIADO', null, null)).toBeNull();
  });
});
