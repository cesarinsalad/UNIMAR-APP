import { normalizarCodigo, pareceCodigo } from './codigos';
import { LUGARES } from './datos/campus';
import type { Lugar, TipoLugar, UbicacionResuelta } from './types';

/** Etiqueta humana de cada tipo (chips de filtro y tarjeta). */
export const ETIQUETA_TIPO: Record<TipoLugar, string> = {
  AULA: 'Aulas',
  LABORATORIO: 'Laboratorios',
  SALA: 'Salas',
  ADMINISTRATIVO: 'Administración',
  SERVICIOS: 'Servicios',
  COMIDA: 'Comida',
  BANOS: 'Baños',
  DEPORTES: 'Deportes',
  ESTACIONAMIENTO: 'Estacionamiento',
};

/** Singular para la tarjeta del lugar. */
export const ETIQUETA_TIPO_SINGULAR: Record<TipoLugar, string> = {
  AULA: 'Aula',
  LABORATORIO: 'Laboratorio',
  SALA: 'Sala',
  ADMINISTRATIVO: 'Administrativo',
  SERVICIOS: 'Servicio',
  COMIDA: 'Comida',
  BANOS: 'Baños',
  DEPORTES: 'Deportes',
  ESTACIONAMIENTO: 'Estacionamiento',
};

export const ETIQUETA_PISO = ['Planta baja', 'Piso 1', 'Piso 2'] as const;

/** Índice código normalizado → lugar. Un código repetido es un error de datos. */
export function indexarCodigos(lugares: readonly Lugar[]): Map<string, Lugar> {
  const indice = new Map<string, Lugar>();
  for (const lugar of lugares) {
    for (const crudo of lugar.codigos ?? []) {
      const codigo = normalizarCodigo(crudo);
      const previo = indice.get(codigo);
      if (previo && previo.id !== lugar.id) {
        throw new Error(`Código ${codigo} duplicado en ${previo.id} y ${lugar.id}`);
      }
      indice.set(codigo, lugar);
    }
  }
  return indice;
}

const INDICE = indexarCodigos(LUGARES);
const POR_ID = new Map(LUGARES.map((l) => [l.id, l]));

export function lugarPorId(id: string): Lugar | undefined {
  return POR_ID.get(id);
}

/**
 * Traduce el aula del wire académico (`A21`, `L04`…) a su lugar en el
 * mapa. `null` si el código no está catalogado: la UI lo dice en vez de
 * fallar en silencio.
 */
export function resolverAula(
  crudo: string,
  indice: Map<string, Lugar> = INDICE,
): UbicacionResuelta | null {
  const codigo = normalizarCodigo(crudo);
  const lugar = indice.get(codigo);
  if (!lugar) return null;
  return { lugar, codigo, piso: lugar.pisoPorCodigo?.[codigo] ?? lugar.piso };
}

/** Código canónico → rótulo legible del plano: A5 → "A-05", L4 → "Lab. 4". */
export function rotuloCodigo(codigo: string): string {
  const m = /^([A-Z])(\d+)$/.exec(codigo);
  if (!m) return codigo;
  const [, prefijo, numero] = m;
  if (prefijo === 'L') return `Lab. ${numero}`;
  return `${prefijo}-${numero!.padStart(2, '0')}`;
}

function plegar(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/**
 * Búsqueda del buscador: primero el match exacto por código (escribir
 * "A35" encuentra el bloque "A-30 a 39"), luego nombre/rótulo/tipo sin
 * acentos. Orden estable: exactos, prefijos, contenidos.
 */
export function buscarLugares(
  consulta: string,
  lugares: readonly Lugar[] = LUGARES,
  indice: Map<string, Lugar> = INDICE,
): Lugar[] {
  const q = plegar(consulta);
  if (!q) return [];

  const exactos: Lugar[] = [];
  if (pareceCodigo(consulta)) {
    const porCodigo = indice.get(normalizarCodigo(consulta));
    if (porCodigo) exactos.push(porCodigo);
  }

  const prefijos: Lugar[] = [];
  const contenidos: Lugar[] = [];
  for (const lugar of lugares) {
    if (exactos.includes(lugar)) continue;
    const textos = [lugar.nombre, lugar.rotulo ?? '', ETIQUETA_TIPO_SINGULAR[lugar.tipo]].map(
      plegar,
    );
    if (textos.some((t) => t.startsWith(q) || t.split(/\s+/).some((p) => p.startsWith(q)))) {
      prefijos.push(lugar);
    } else if (textos.some((t) => t.includes(q))) {
      contenidos.push(lugar);
    }
  }
  return [...exactos, ...prefijos, ...contenidos];
}

/** Tipos presentes en el catálogo, en el orden de ETIQUETA_TIPO. */
export function tiposPresentes(lugares: readonly Lugar[] = LUGARES): TipoLugar[] {
  const presentes = new Set(lugares.map((l) => l.tipo));
  return (Object.keys(ETIQUETA_TIPO) as TipoLugar[]).filter((t) => presentes.has(t));
}

export { LUGARES };
