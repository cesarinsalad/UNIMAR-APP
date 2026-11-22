/**
 * Normalización de códigos de aula: el BFF manda `A21`/`L04`, el plano
 * rotula `A-21`/`Lab. 4`, y la gente escribe "a 21" o "lab 4". Todo
 * converge a una forma canónica `<PREFIJO><número sin ceros>`:
 *
 *   'A-21' | 'a21' | 'Aula A-21' | '21'  → 'A21'
 *   'L04'  | 'Lab. 4' | 'LAB-04'         → 'L4'
 */
export function normalizarCodigo(crudo: string): string {
  let s = crudo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '');
  // "Aula A21" / "Aula 21" → "A21"; "Lab 4" / "Laboratorio 4" → "L4".
  s = s.replace(/^AULA(?=[A-Z]\d)/, '').replace(/^AULA(?=\d)/, 'A');
  s = s.replace(/^LAB(?:ORATORIO)?(?=\d)/, 'L');
  // Solo dígitos: las aulas numeradas del campus son la serie A.
  if (/^\d+$/.test(s)) s = `A${s}`;
  // Ceros a la izquierda de cada tramo numérico: A01 → A1, L04 → L4.
  return s.replace(/(^|[A-Z])0+(?=\d)/g, '$1');
}

/** Expande un rango del plano ("A-30 a 39") en códigos canónicos. */
export function rangoCodigos(prefijo: string, desde: number, hasta: number): string[] {
  const codigos: string[] = [];
  for (let n = desde; n <= hasta; n++) codigos.push(`${prefijo}${n}`);
  return codigos;
}

/** ¿El texto libre parece un código de aula (y no un nombre)? */
export function pareceCodigo(texto: string): boolean {
  const n = normalizarCodigo(texto);
  return /^[A-Z]\d+$/.test(n);
}
