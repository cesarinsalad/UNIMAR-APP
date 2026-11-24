const MENORES = new Set([
  'a',
  'al',
  'ante',
  'bajo',
  'con',
  'contra',
  'de',
  'del',
  'desde',
  'e',
  'el',
  'en',
  'entre',
  'hacia',
  'hasta',
  'la',
  'las',
  'lo',
  'los',
  'o',
  'para',
  'por',
  'sin',
  'sobre',
  'u',
  'y',
]);

/** Numerales romanos de los planes UNIMAR (I … X): se conservan en mayúscula. */
const ROMANO = /^[IVX]+$/;

/** Siglas que el documento deja en mayúscula y no deben pasar a Title Case. */
const SIGLAS = new Set(['UC', 'TIC']);

/**
 * Sentence/Title Case para mostrar el nombre oficial de una materia sin
 * gritar en pantalla: el Markdown viene en MAYÚSCULAS sostenidas y la casa
 * reserva ese peso para el logotipo.
 *
 * Solo transforma textos íntegramente en mayúsculas: si la fuente ya trae
 * minúsculas (nombres propios, futuros formatos de API) se devuelve intacta.
 * No toca los datos generados.
 */
export function tituloLegible(nombre: string): string {
  const limpio = nombre.trim().replace(/\s+/g, ' ');
  if (!limpio) return limpio;
  if (/[a-záéíóúüñ]/.test(limpio)) return limpio;

  const palabras = limpio.split(' ');
  return palabras
    .map((palabra, indice) =>
      normalizarPalabra(palabra, indice === 0 || indice === palabras.length - 1),
    )
    .join(' ');
}

function normalizarPalabra(palabra: string, forzarMayuscula: boolean): string {
  const nucleo = palabra.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
  if (ROMANO.test(nucleo) || SIGLAS.has(nucleo)) return palabra.toUpperCase();

  const minusculas = palabra.toLocaleLowerCase('es');
  if (!forzarMayuscula && MENORES.has(nucleo.toLocaleLowerCase('es'))) {
    return minusculas;
  }

  // Capitaliza el inicio y cada tramo tras guion o paréntesis:
  // "INFANTO-JUVENIL" → "Infanto-Juvenil", "(EMPRENDIMIENTO)" → "(Emprendimiento)".
  return minusculas.replace(
    /(^|[-("'])([a-záéíóúüñ])/g,
    (_coincidencia, prefijo: string, letra: string) => prefijo + letra.toUpperCase(),
  );
}

const VALORES_ROMANOS: ReadonlyArray<readonly [number, string]> = [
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

/**
 * Número romano para los rótulos de trimestre ("Trimestre XIII").
 * Valores no positivos o no enteros caen al número arábigo para no inventar.
 */
export function numeroRomano(valor: number): string {
  if (!Number.isInteger(valor) || valor <= 0) return String(valor);

  let resto = valor;
  let romano = '';
  for (const [numero, simbolo] of VALORES_ROMANOS) {
    while (resto >= numero) {
      romano += simbolo;
      resto -= numero;
    }
  }
  return romano;
}
