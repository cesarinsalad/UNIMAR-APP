import { ApiError } from '@/shared/api/axios';

export type CampoErrorAdmin = 'cedula' | 'nombre' | 'email' | 'perfiles';

export interface ErrorAdminMapeado {
  campo?: CampoErrorAdmin;
  mensaje: string;
}

/**
 * Ancla el error del servidor al campo que lo causó. Los 409 del BFF comparten
 * el código genérico `CONFLICT`, así que el mapeo es por mensaje (el backend
 * ya devuelve textos en español dirigidos a la persona).
 */
export function mapearErrorAdmin(error: unknown): ErrorAdminMapeado {
  if (!(error instanceof ApiError)) {
    return { mensaje: 'No pudimos guardar los cambios. Intenta de nuevo.' };
  }

  const mensaje = error.message;
  const texto = mensaje.toLowerCase();

  if (texto.includes('cédula') || texto.includes('cedula')) {
    return { campo: 'cedula', mensaje };
  }
  if (texto.includes('administrador del sistema')) {
    return { campo: 'perfiles', mensaje };
  }
  if (texto.includes('correo') || texto.includes('email')) {
    return { campo: 'email', mensaje };
  }
  if (texto.includes('decanato')) {
    return { campo: 'perfiles', mensaje };
  }
  if (texto.includes('nombre')) {
    return { campo: 'nombre', mensaje };
  }
  return { mensaje };
}
