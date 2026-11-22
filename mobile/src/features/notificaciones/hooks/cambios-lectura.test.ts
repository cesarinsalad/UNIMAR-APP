import {
  contarNoLeidasEnIds,
  decrementarTotal,
  eliminarEnPaginas,
  marcarLeidaEnPaginas,
  marcarTodasEnPaginas,
  restarTotal,
} from './cambios-lectura';
import type { Notificacion } from '../types';

function notificacion(overrides: Partial<Notificacion> = {}): Notificacion {
  return {
    id: 'n-1',
    usuarioId: 'u-1',
    tipo: 'COMUNICADO_PUBLICADO',
    titulo: 't',
    cuerpo: 'c',
    referenciaId: null,
    rolDestino: null,
    leida: false,
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

const paginaA = [notificacion({ id: 'a1' }), notificacion({ id: 'a2' })];
const paginaB = [notificacion({ id: 'b1' })];

describe('marcarLeidaEnPaginas', () => {
  it('marca solo la notificación solicitada, en la página que esté', () => {
    const resultado = marcarLeidaEnPaginas([paginaA, paginaB], 'b1');
    expect(resultado[1]![0]!.leida).toBe(true);
    expect(resultado[0]!.every((n) => !n.leida)).toBe(true);
  });

  it('es idempotente si ya estaba leída', () => {
    const leida = [notificacion({ id: 'a1', leida: true })];
    const resultado = marcarLeidaEnPaginas([leida], 'a1');
    expect(resultado[0]![0]!.leida).toBe(true);
  });

  it('id inexistente deja la caché intacta', () => {
    const resultado = marcarLeidaEnPaginas([paginaA], 'x');
    expect(resultado[0]!.every((n) => !n.leida)).toBe(true);
  });
});

describe('marcarTodasEnPaginas', () => {
  it('marcar todas las páginas como leídas', () => {
    const resultado = marcarTodasEnPaginas([paginaA, paginaB]);
    expect(resultado.flat().every((n) => n.leida)).toBe(true);
  });
});

describe('decrementarTotal', () => {
  it.each([
    [5, 4],
    [1, 0],
    [0, 0],
    [undefined, 0],
  ])('%v → { total: %v }', (entrada, esperado) => {
    expect(decrementarTotal(entrada)).toEqual({ total: esperado });
  });
});

describe('eliminarEnPaginas', () => {
  it('elimina las notificaciones seleccionadas en todas las páginas y preserva el resto', () => {
    const resultado = eliminarEnPaginas([paginaA, paginaB], new Set(['a1', 'b1']));
    expect(resultado[0]!.map((n) => n.id)).toEqual(['a2']);
    expect(resultado[1]).toEqual([]);
  });

  it('IDs inexistentes dejan las páginas intactas', () => {
    const resultado = eliminarEnPaginas([paginaA, paginaB], new Set(['inexistente']));
    expect(resultado[0]!.map((n) => n.id)).toEqual(['a1', 'a2']);
    expect(resultado[1]!.map((n) => n.id)).toEqual(['b1']);
  });
});

describe('contarNoLeidasEnIds', () => {
  it('cuenta solo no leídas dentro del conjunto seleccionado', () => {
    const p1 = [
      notificacion({ id: 'n1', leida: false }),
      notificacion({ id: 'n2', leida: true }),
      notificacion({ id: 'n3', leida: false }),
    ];
    const p2 = [notificacion({ id: 'n4', leida: false })];
    expect(contarNoLeidasEnIds([p1, p2], new Set(['n1', 'n2', 'n4']))).toBe(2);
  });
});

describe('restarTotal', () => {
  it.each([
    [5, 2, 3],
    [2, 5, 0],
    [0, 1, 0],
    [undefined, 3, 0],
  ])('(%v, %v) → { total: %v }', (actual, cantidad, esperado) => {
    expect(restarTotal(actual, cantidad)).toEqual({ total: esperado });
  });
});