// Tests puros del ranking del carrusel de noticias (sin React).
import { seleccionarParaCarrusel } from './carrusel';
import type { Comunicado } from './types';

function makeComunicado(overrides: Partial<Comunicado> = {}): Comunicado {
  return {
    id: 'id-1',
    titulo: 'Noticia',
    cuerpo: 'cuerpo',
    autorId: 'autor',
    tipo: 'COMUNICADO',
    decanatoEmisorId: null,
    estado: 'PUBLICADO',
    aprobadoPor: null,
    motivoRechazo: null,
    publicadoAt: '2026-10-01T12:00:00Z',
    programadoPara: null,
    expiraAt: null,
    imagenPath: null,
    imagenPie: null,
    categoria: 'OTROS',
    autorNombre: 'Autor',
    createdAt: '2026-10-01T12:00:00Z',
    updatedAt: '2026-10-01T12:00:00Z',
    decanatoIds: [],
    carreraIds: [],
    trimestres: [],
    ...overrides,
  };
}

describe('seleccionarParaCarrusel', () => {
  it('prioriza comunicados del decanato del usuario sobre globales', () => {
    const global = makeComunicado({ id: 'global', decanatoIds: [], imagenPath: 'x.png' });
    const mio = makeComunicado({ id: 'mio', decanatoIds: [5] });
    const resultado = seleccionarParaCarrusel([global, mio], 5);
    expect(resultado[0]?.id).toBe('mio');
  });

  it('empate de decanato: con portada antes que sin portada', () => {
    const conPortada = makeComunicado({ id: 'con', imagenPath: 'a.png', decanatoIds: [3] });
    const sinPortada = makeComunicado({ id: 'sin', decanatoIds: [3] });
    const resultado = seleccionarParaCarrusel([sinPortada, conPortada], 5);
    expect(resultado[0]?.id).toBe('con');
  });

  it('sin portadas ni decanato: el más reciente primero (publicadoAt)', () => {
    const viejo = makeComunicado({ id: 'viejo', publicadoAt: '2026-09-01T12:00:00Z' });
    const nuevo = makeComunicado({ id: 'nuevo', publicadoAt: '2026-10-20T12:00:00Z' });
    const resultado = seleccionarParaCarrusel([viejo, nuevo], null);
    expect(resultado[0]?.id).toBe('nuevo');
  });

  it('sin publicadoAt: usa createdAt como respaldo', () => {
    const viejo = makeComunicado({
      id: 'viejo',
      publicadoAt: null,
      createdAt: '2026-09-01T12:00:00Z',
    });
    const nuevo = makeComunicado({
      id: 'nuevo',
      publicadoAt: null,
      createdAt: '2026-10-20T12:00:00Z',
    });
    const resultado = seleccionarParaCarrusel([viejo, nuevo], null);
    expect(resultado[0]?.id).toBe('nuevo');
  });

  it('acota al máximo pedido', () => {
    const diez = Array.from({ length: 10 }, (_, i) =>
      makeComunicado({ id: `n-${i}`, createdAt: `2026-10-${String(i + 1).padStart(2, '0')}T00:00:00Z` }),
    );
    const resultado = seleccionarParaCarrusel(diez, 5, 3);
    expect(resultado).toHaveLength(3);
  });

  it('listas vacías devuelven vacío', () => {
    expect(seleccionarParaCarrusel([], 5)).toEqual([]);
  });

  it('prioriza coincidencia de carrera y trimestre/egresado sobre audiencia general', () => {
    const carrerasPorId = new Map<number, { decanatoId: number }>([
      [10, { decanatoId: 5 }],
      [11, { decanatoId: 5 }],
    ]);
    const otraCarrera = makeComunicado({
      id: 'otra-carrera',
      decanatoIds: [5],
      carreraIds: [11],
      imagenPath: 'a.png',
    });
    const globalEgresados = makeComunicado({
      id: 'egresados',
      decanatoIds: [],
      carreraIds: [],
      trimestres: ['EGRESADO'],
    });
    const mioSistemas = makeComunicado({
      id: 'sistemas-12',
      decanatoIds: [5],
      carreraIds: [10],
      trimestres: ['12'],
    });

    const paraEstudiante = seleccionarParaCarrusel(
      [otraCarrera, globalEgresados, mioSistemas],
      { decanatoId: 5, carreraId: 10, trimestre: 12, esEgresado: false },
      5,
      carrerasPorId,
    );
    expect(paraEstudiante[0]?.id).toBe('sistemas-12');

    const paraEgresado = seleccionarParaCarrusel(
      [otraCarrera, mioSistemas, globalEgresados],
      { decanatoId: 5, carreraId: 10, trimestre: null, esEgresado: true },
      5,
      carrerasPorId,
    );
    expect(paraEgresado[0]?.id).toBe('egresados');
  });

  it('en AVISO_DECANATO usa decanatoEmisorId y respeta carreraIds/trimestres', () => {
    const carrerasPorId = new Map<number, { decanatoId: number }>([
      [10, { decanatoId: 5 }],
      [11, { decanatoId: 5 }],
    ]);
    const globalConPortada = makeComunicado({
      id: 'global-portada',
      decanatoIds: [],
      imagenPath: 'a.png',
    });
    const avisoOtraCarrera = makeComunicado({
      id: 'aviso-otra-carrera',
      tipo: 'AVISO_DECANATO',
      decanatoEmisorId: 5,
      decanatoIds: [],
      carreraIds: [11],
      imagenPath: 'b.png',
    });
    const avisoMiCarrera = makeComunicado({
      id: 'aviso-mi-carrera',
      tipo: 'AVISO_DECANATO',
      decanatoEmisorId: 5,
      decanatoIds: [],
      carreraIds: [10],
      trimestres: ['12'],
    });

    const resultado = seleccionarParaCarrusel(
      [globalConPortada, avisoOtraCarrera, avisoMiCarrera],
      { decanatoId: 5, carreraId: 10, trimestre: 12, esEgresado: false },
      5,
      carrerasPorId,
    );

    expect(resultado[0]?.id).toBe('aviso-mi-carrera');
    expect(resultado[1]?.id).toBe('global-portada');
  });

  it('prioriza el plan de estudios del perfil cuando hay pensumIds', () => {
    const carrerasPorId = new Map<number, { decanatoId: number }>([
      [10, { decanatoId: 5 }],
    ]);
    const pensumsPorId = new Map<number, { carreraId: number }>([
      [15, { carreraId: 10 }],
      [16, { carreraId: 10 }],
    ]);
    const planViejo = makeComunicado({
      id: 'plan-175',
      decanatoIds: [5],
      pensumIds: [15],
      imagenPath: 'a.png',
    });
    const planNuevo = makeComunicado({
      id: 'plan-176',
      decanatoIds: [5],
      pensumIds: [16],
    });

    const resultado = seleccionarParaCarrusel(
      [planViejo, planNuevo],
      { decanatoId: 5, carreraId: 10, pensumId: 16 },
      5,
      carrerasPorId,
      pensumsPorId,
    );

    expect(resultado[0]?.id).toBe('plan-176');
  });
});
