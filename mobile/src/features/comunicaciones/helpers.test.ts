import {
  chipEstado,
  esDevuelto,
  estadoCargaPortada,
  etiquetaAudiencia,
  etiquetaSegmentacionComunicado,
  etiquetaTrimestre,
  etiquetaTrimestreCorto,
  ordenarTrimestres,
  trimestreARomano,
  visibleEnColaGestion,
} from './helpers';

describe('etiquetaAudiencia', () => {
  it('[] → GLOBAL ("Toda la universidad")', () => {
    expect(etiquetaAudiencia([])).toBe('Toda la universidad');
  });

  it('un decanato → singular', () => {
    expect(etiquetaAudiencia([5])).toBe('Decanato 5');
  });

  it('varios decanatos → plural con comas', () => {
    expect(etiquetaAudiencia([3, 5])).toBe('Decanatos 3, 5');
  });

  describe('con catálogo de nombres', () => {
    const nombres = new Map<number, string>([
      [3, 'Ciencias Económicas y Sociales'],
      [5, 'Ingeniería y Afines'],
    ]);

    it('[] → "Toda la universidad"', () => {
      expect(etiquetaAudiencia([], nombres)).toBe('Toda la universidad');
    });

    it('un decanato presente en el mapa → nombre real', () => {
      expect(etiquetaAudiencia([5], nombres)).toBe('Ingeniería y Afines');
    });

    it('varios decanatos → nombres reales unidos por comas', () => {
      expect(etiquetaAudiencia([3, 5], nombres)).toBe(
        'Ciencias Económicas y Sociales, Ingeniería y Afines',
      );
    });

    it('id ausente en el mapa → fallback "Decanato N"', () => {
      expect(etiquetaAudiencia([99], nombres)).toBe('Decanato 99');
    });
  });
});

describe('etiquetaSegmentacionComunicado y trimestres', () => {
  const nombresDecanatos = new Map<number, string>([
    [5, 'Ingeniería y Afines'],
  ]);
  const nombresCarreras = new Map<number, string>([
    [10, 'Ingeniería de Sistemas'],
    [11, 'Ingeniería Industrial'],
  ]);

  it('formatea etiquetas en romanos, orden natural 1..12 + Egresados', () => {
    expect(trimestreARomano('1')).toBe('I');
    expect(trimestreARomano('4')).toBe('IV');
    expect(trimestreARomano('9')).toBe('IX');
    expect(trimestreARomano('12')).toBe('XII');
    expect(etiquetaTrimestre('12')).toBe('Trimestre XII');
    expect(etiquetaTrimestre('EGRESADO')).toBe('Egresados');
    expect(etiquetaTrimestreCorto('3')).toBe('III');
    expect(etiquetaTrimestreCorto('EGRESADO')).toBe('Egresados');
    expect(ordenarTrimestres(['EGRESADO', '10', '2'])).toEqual(['2', '10', 'EGRESADO']);
  });

  it('sin carreras ni trimestres coincide con etiquetaAudiencia', () => {
    expect(
      etiquetaSegmentacionComunicado({
        decanatoIds: [5],
        carreraIds: [],
        trimestres: [],
        nombresDecanatos,
        nombresCarreras,
      }),
    ).toBe('Ingeniería y Afines');
  });

  it('combina los filtros incluyendo egresados y global solo para egresados', () => {
    expect(
      etiquetaSegmentacionComunicado({
        decanatoIds: [5],
        carreraIds: [10],
        trimestres: ['12', 'EGRESADO', '11'],
        nombresDecanatos,
        nombresCarreras,
      }),
    ).toBe('Ingeniería y Afines · Ingeniería de Sistemas · Trim. XI, XII y Egresados');

    expect(
      etiquetaSegmentacionComunicado({
        decanatoIds: [],
        carreraIds: [],
        trimestres: ['EGRESADO'],
        nombresDecanatos,
        nombresCarreras,
      }),
    ).toBe('Toda la universidad · Egresados');
  });

  it('incluye el pensum entre carrera y trimestre', () => {
    const nombresPensums = new Map<number, string>([
      [16, 'Ingeniería de Sistemas 17-6'],
    ]);
    expect(
      etiquetaSegmentacionComunicado({
        decanatoIds: [5],
        carreraIds: [10],
        pensumIds: [16],
        trimestres: ['12'],
        nombresDecanatos,
        nombresCarreras,
        nombresPensums,
      }),
    ).toBe(
      'Ingeniería y Afines · Ingeniería de Sistemas · Ingeniería de Sistemas 17-6 · Trimestre XII',
    );
  });
});

describe('chipEstado', () => {
  it.each([
    ['BORRADOR', 'Borrador'],
    ['PENDIENTE', 'En revisión'],
    ['ARCHIVADO', 'Archivado'],
  ] as const)('%s → chip de estado', (estado, etiqueta) => {
    expect(chipEstado(estado)).toBe(etiqueta);
  });

  it('PUBLICADO → sin chip (regla de diseño del 3b)', () => {
    expect(chipEstado('PUBLICADO')).toBeNull();
  });
});

describe('esDevuelto', () => {
  it('BORRADOR con motivoRechazo → devuelto', () => {
    expect(esDevuelto({ estado: 'BORRADOR', motivoRechazo: 'completa el link' })).toBe(true);
  });

  it('BORRADOR sin motivo → borrador común, no devuelto', () => {
    expect(esDevuelto({ estado: 'BORRADOR', motivoRechazo: null })).toBe(false);
  });

  it('PENDIENTE/PUBLICADO/ARCHIVADO nunca son devueltos aunque tuvieran motivo', () => {
    expect(esDevuelto({ estado: 'PENDIENTE', motivoRechazo: 'viejo' })).toBe(false);
    expect(esDevuelto({ estado: 'PUBLICADO', motivoRechazo: 'viejo' })).toBe(false);
    expect(esDevuelto({ estado: 'ARCHIVADO', motivoRechazo: 'viejo' })).toBe(false);
  });
});

describe('estadoCargaPortada', () => {
  it('con URL y sin fallo → imagen', () => {
    expect(
      estadoCargaPortada({ url: 'https://cdn/portada.jpg', cargando: false }),
    ).toBe('imagen');
  });

  it('sin URL mientras carga → skeleton', () => {
    expect(estadoCargaPortada({ url: undefined, cargando: true })).toBe('cargando');
  });

  it('sin URL y sin carga → placeholder (no hay portada)', () => {
    expect(estadoCargaPortada({ url: undefined, cargando: false })).toBe('vacia');
  });

  it('si la Image falló → placeholder aunque hubiera URL', () => {
    expect(
      estadoCargaPortada({
        url: 'https://cdn/portada.jpg',
        cargando: false,
        fallo: true,
      }),
    ).toBe('vacia');
  });

  it('refetch con URL cacheada nunca vuelve al skeleton', () => {
    expect(
      estadoCargaPortada({ url: 'https://cdn/portada.jpg', cargando: true }),
    ).toBe('imagen');
  });
});

describe('visibleEnColaGestion', () => {
  it('oculta un BORRADOR ajeno', () => {
    expect(visibleEnColaGestion({ estado: 'BORRADOR', autorId: 'otro' }, 'admin')).toBe(false);
    expect(visibleEnColaGestion({ estado: 'BORRADOR', autorId: 'otro' }, null)).toBe(false);
  });

  it('permite un BORRADOR propio', () => {
    expect(visibleEnColaGestion({ estado: 'BORRADOR', autorId: 'admin' }, 'admin')).toBe(true);
  });

  it('permite PENDIENTE, PUBLICADO y ARCHIVADO aunque sean de otro autor', () => {
    expect(visibleEnColaGestion({ estado: 'PENDIENTE', autorId: 'otro' }, 'admin')).toBe(true);
    expect(visibleEnColaGestion({ estado: 'PUBLICADO', autorId: 'otro' }, 'admin')).toBe(true);
    expect(visibleEnColaGestion({ estado: 'ARCHIVADO', autorId: 'otro' }, 'admin')).toBe(true);
  });

  it('oculta AVISO_DECANATO para ADMIN en cualquier estado', () => {
    for (const estado of ['BORRADOR', 'PENDIENTE', 'PUBLICADO', 'ARCHIVADO'] as const) {
      expect(
        visibleEnColaGestion(
          { estado, autorId: 'com-5', tipo: 'AVISO_DECANATO' },
          'admin',
          'ADMIN',
        ),
      ).toBe(false);
    }
  });

  it('permite AVISO_DECANATO para COMUNICADOR (no borrador o propio borrador)', () => {
    expect(
      visibleEnColaGestion(
        { estado: 'PUBLICADO', autorId: 'com-5', tipo: 'AVISO_DECANATO' },
        'com-5b',
        'COMUNICADOR',
      ),
    ).toBe(true);
    expect(
      visibleEnColaGestion(
        { estado: 'BORRADOR', autorId: 'com-5', tipo: 'AVISO_DECANATO' },
        'com-5',
        'COMUNICADOR',
      ),
    ).toBe(true);
    expect(
      visibleEnColaGestion(
        { estado: 'BORRADOR', autorId: 'com-5', tipo: 'AVISO_DECANATO' },
        'com-5b',
        'COMUNICADOR',
      ),
    ).toBe(false);
  });
});