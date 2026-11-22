import { ApiError } from '@/shared/api/axios';

import { mapearErrorAdmin } from './erroresAdmin';

function apiError(mensaje: string, status = 409): ApiError {
  return new ApiError(mensaje, status, 'CONFLICT', {} as never);
}

describe('mapearErrorAdmin', () => {
  it('ancla la cédula duplicada al campo cédula', () => {
    expect(
      mapearErrorAdmin(apiError('Ya existe un usuario registrado con esa cédula')),
    ).toEqual({
      campo: 'cedula',
      mensaje: 'Ya existe un usuario registrado con esa cédula',
    });
  });

  it('ancla el último administrador a los roles', () => {
    expect(
      mapearErrorAdmin(apiError('Debe existir al menos un administrador del sistema activo')),
    ).toEqual({
      campo: 'perfiles',
      mensaje: 'Debe existir al menos un administrador del sistema activo',
    });
  });

  it('deja en banner los errores que no pertenecen a un campo', () => {
    expect(mapearErrorAdmin(apiError('Error interno del servidor', 500))).toEqual({
      mensaje: 'Error interno del servidor',
    });
  });

  it('cae a un mensaje propio si el error no viene del API', () => {
    expect(mapearErrorAdmin(new Error('boom'))).toEqual({
      mensaje: 'No pudimos guardar los cambios. Intenta de nuevo.',
    });
  });
});
