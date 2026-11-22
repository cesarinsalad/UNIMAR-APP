import { z } from 'zod';

/**
 * Contrato único de validación de identidad institucional.
 *
 * Estas reglas viven en el shared kernel para que el borde HTTP, los casos de
 * uso y cualquier adaptador externo (p. ej. la API de la universidad) validen
 * exactamente lo mismo. La barrera definitiva sigue siendo PostgreSQL.
 *
 * Cédula: se guarda en formato canónico `V-20123456` / `E-12345678`
 * (prefijo V o E + guion + 7–9 dígitos). La entrada puede venir con puntos,
 * espacios o sin prefijo; se normaliza antes de validar.
 *
 * Email: obligatorio, minúsculas y dominio institucional `@unimar.edu.ve`.
 */

export const DOMINIO_EMAIL_INSTITUCIONAL = 'unimar.edu.ve';

export const CEDULA_REGEX = /^[VE]-[0-9]{7,9}$/;

/** Normaliza una cédula a su forma canónica. Deja intacto lo inválido para que el schema lo rechace. */
export function normalizarCedula(valor: string): string {
  const limpio = valor.trim().toUpperCase().replace(/[\s.]/g, '');

  const conPrefijo = /^([VE])-?([0-9]{7,9})$/.exec(limpio);
  if (conPrefijo) {
    return `${conPrefijo[1]}-${conPrefijo[2]}`;
  }

  if (/^[0-9]{7,9}$/.test(limpio)) {
    return `V-${limpio}`;
  }

  return valor.trim();
}

/** Solo los dígitos de la cédula. Es el formato que espera la API académica de UNIMAR. */
export function digitosCedula(valor: string): string {
  return valor.replace(/\D/g, '');
}

export function esCedulaValida(valor: string): boolean {
  return CEDULA_REGEX.test(normalizarCedula(valor));
}

export const cedulaSchema = z
  .string()
  .trim()
  .min(1, 'La cédula es requerida')
  .transform(normalizarCedula)
  .pipe(
    z
      .string()
      .regex(
        CEDULA_REGEX,
        'La cédula debe tener el formato V-12345678 o E-12345678 (7 a 9 dígitos)',
      ),
  );

export const emailInstitucionalSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('Correo institucional inválido').max(120, 'Máximo 120 caracteres'))
  .refine(
    (email) => email.endsWith(`@${DOMINIO_EMAIL_INSTITUCIONAL}`),
    `Usa tu correo institucional @${DOMINIO_EMAIL_INSTITUCIONAL}`,
  );

export const nombrePersonaSchema = z
  .string()
  .trim()
  .min(2, 'Mínimo 2 caracteres')
  .max(120, 'Máximo 120 caracteres');
