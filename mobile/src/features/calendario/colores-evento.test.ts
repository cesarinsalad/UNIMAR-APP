import {
  clasificarEventoVisual,
  contarDiasPorTipo,
  etiquetaResumenFiltro,
  filtrarGruposPorTipo,
  puntosPorDia,
} from './colores-evento';

describe('clasificarEventoVisual', () => {
  it('mapea los 5 tipos visuales correctamente según tipo y audiencia', () => {
    expect(clasificarEventoVisual({ tipo: 'INSTITUCIONAL', decanatoIds: [] })).toBe('INSTITUCIONAL');
    expect(clasificarEventoVisual({ tipo: 'OFICIAL', decanatoIds: [] })).toBe('CAMPUS');
    expect(clasificarEventoVisual({ tipo: 'OFICIAL', decanatoIds: [3] })).toBe('DECANATO');
    expect(clasificarEventoVisual({ tipo: 'FERIADO', decanatoIds: [] })).toBe('FERIADO');
    expect(clasificarEventoVisual({ tipo: 'PERSONAL', decanatoIds: [] })).toBe('PERSONAL');
  });
});

describe('contarDiasPorTipo', () => {
  it('cuenta los días con al menos un evento del tipo indicado', () => {
    const puntos = new Map([
      ['2026-11-17', { tipos: ['CAMPUS'] as const }],
      ['2026-11-20', { tipos: ['CAMPUS', 'PERSONAL'] as const }],
      ['2026-11-27', { tipos: ['DECANATO'] as const }],
    ]);

    expect(contarDiasPorTipo(puntos, 'CAMPUS')).toBe(2);
    expect(contarDiasPorTipo(puntos, 'DECANATO')).toBe(1);
    expect(contarDiasPorTipo(puntos, 'FERIADO')).toBe(0);
  });
});

describe('filtrarGruposPorTipo', () => {
  const grupos = [
    {
      clave: '2026-11-20',
      eventos: [
        { id: '1', tipo: 'PERSONAL' as const, decanatoIds: [] },
        { id: '2', tipo: 'OFICIAL' as const, decanatoIds: [] },
      ],
    },
    {
      clave: '2026-11-27',
      eventos: [{ id: '3', tipo: 'OFICIAL' as const, decanatoIds: [2] }],
    },
  ];

  it('sin filtro devuelve todos los grupos intactos', () => {
    const res = filtrarGruposPorTipo(grupos, null);
    expect(res).toEqual(grupos);
    expect(res).not.toBe(grupos);
  });

  it('recorta eventos dentro de un día y omite días vacíos sin mutar la entrada', () => {
    const res = filtrarGruposPorTipo(grupos, 'CAMPUS');
    expect(res).toEqual([
      {
        clave: '2026-11-20',
        eventos: [{ id: '2', tipo: 'OFICIAL', decanatoIds: [] }],
      },
    ]);
    expect(grupos[0]!.eventos).toHaveLength(2);
    expect(grupos).toHaveLength(2);
  });
});

describe('etiquetaResumenFiltro', () => {
  it('formatea singular, plural y vacío', () => {
    expect(etiquetaResumenFiltro('CAMPUS', 0)).toBe('Resaltando Campus · sin días este mes');
    expect(etiquetaResumenFiltro('DECANATO', 1)).toBe('Resaltando Decanato · 1 día este mes');
    expect(etiquetaResumenFiltro('PERSONAL', 3)).toBe('Resaltando Personal · 3 días este mes');
  });
});

describe('puntosPorDia', () => {
  function evento(id: string, tipo: 'OFICIAL' | 'PERSONAL' | 'INSTITUCIONAL' | 'FERIADO', decanatoIds: number[] = []) {
    return {
      id,
      titulo: `Evento ${id}`,
      tipo,
      inicioAt: '2026-11-20T10:00:00.000Z',
      diaCompleto: false,
      lugar: null,
      decanatoIds,
    };
  }

  it('una entrada por día con las naturalezas presentes en orden canónico', () => {
    const puntos = puntosPorDia([
      {
        clave: '2026-11-20',
        eventos: [
          evento('1', 'PERSONAL'),
          evento('2', 'OFICIAL'),
          evento('3', 'OFICIAL', [2]),
        ],
      },
      { clave: '2026-11-27', eventos: [evento('4', 'FERIADO')] },
    ]);

    expect(puntos.get('2026-11-20')).toEqual({
      tipos: ['CAMPUS', 'DECANATO', 'PERSONAL'],
      cantidad: 3,
    });
    expect(puntos.get('2026-11-27')).toEqual({ tipos: ['FERIADO'], cantidad: 1 });
    expect(puntos.size).toBe(2);
  });
});
