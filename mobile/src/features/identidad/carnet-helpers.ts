/**
 * Formateadores de datos del perfil y del carnet digital. Puros (sin React,
 * sin tipos del módulo académico): el router los consume con strings.
 */

/** "V-30.065.516" estilo es-VE; vacío/datos ausentes → '—'. */
export function formatoCedula(cedula: string): string {
  const prefijo = /^[VE]/i.exec(cedula.trim())?.[0]?.toUpperCase() ?? 'V';
  const digitos = cedula.replace(/\D/g, '');
  if (digitos.length === 0) return '—';
  return `${prefijo}-${digitos.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
}

const SIMBOLOS_ROMANOS: ReadonlyArray<readonly [number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/** Entero positivo (1–3999) → numeral romano; fuera de rango → el número crudo. */
export function aRomano(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 3999) return String(n);
  let resto = n;
  let resultado = '';
  for (const [valor, simbolo] of SIMBOLOS_ROMANOS) {
    while (resto >= valor) {
      resultado += simbolo;
      resto -= valor;
    }
  }
  return resultado;
}

const ETIQUETAS_ESTATUS: Record<string, string> = {
  ACTIVO: 'Estudiante Regular',
  INACTIVO: 'Estudiante Inactivo',
  GRADUADO: 'Graduado',
  EGRESADO: 'Egresado',
};

/** Etiqueta amable del estatus académico; statuses ajenos → crudo. */
export function etiquetaEstatus(estatus: string): string {
  return ETIQUETAS_ESTATUS[estatus] ?? estatus;
}

/** Iniciales (hasta 2 letras en mayúsculas) para el avatar; fallback '?'. */
export function inicialesDe(nombre: string): string {
  const partes = nombre
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '');
  return partes.join('') || '?';
}

/**
 * Matriz 12×12 sintética, determinística por semilla (la cédula) — la usa
 * el SVG del carnet: cuadros negros estéticos, NO un código escaneable.
 */
export function matrizCarnet(semilla: string,lado = 12): boolean[][] {
  let hash = semilla.length > 0 ? 0 : 1;
  for (let i = 0; i < semilla.length; i += 1) {
    hash = (hash * 31 + semilla.charCodeAt(i)) >>> 0;
  }
  const celdas: boolean[][] = [];
  for (let fila = 0; fila < lado; fila += 1) {
    const linea: boolean[] = [];
    for (let col = 0; col < lado; col += 1) {
      hash = (hash * 1103515245 + 12345) >>> 0;
      linea.push((hash >>> 16) % 3 !== 0);
    }
    celdas.push(linea);
  }
  return celdas;
}
