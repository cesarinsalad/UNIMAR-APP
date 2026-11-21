import { useMemo } from 'react';

import { useSesionStore } from '../store/sesion.store';
import { estaEnDesarrollo as rolEnDesarrollo, type Rol } from '../types';

export interface Permisos {
  puedeCrearComunicado: boolean;
  puedeAprobar: boolean;
  puedeRechazar: boolean;
  puedeArchivar: boolean;
  puedeCrearEventoOficial: boolean;
  esAdmin: boolean;
  esComunicador: boolean;
  esEstudiante: boolean;
  esProfesor: boolean;
  esPersonal: boolean;
  esAdminSistema: boolean;
  estaEnDesarrollo: boolean;
}

const permisosDefaultInvitado: Permisos = {
  puedeCrearComunicado: false,
  puedeAprobar: false,
  puedeRechazar: false,
  puedeArchivar: false,
  puedeCrearEventoOficial: false,
  esAdmin: false,
  esComunicador: false,
  esEstudiante: false,
  esProfesor: false,
  esPersonal: false,
  esAdminSistema: false,
  estaEnDesarrollo: false,
};

/**
 * Espejo del RBAC del BFF:
 *  - COMUNICADOR y ADMIN (Dirección de Comunicación) forman la escalera
 *    editorial.
 *  - ADMIN es el único que aprueba/rechaza/publica.
 *  - ADMIN_SISTEMA queda fuera de la editorial: su alcance es la consola
 *    propia de administración de usuarios y roles (/admin).
 *  - PROFESOR y PERSONAL ven "En desarrollo" por ahora.
 */
function construirPermisos(rol: Rol | null | undefined): Permisos {
  if (!rol) return permisosDefaultInvitado;
  const esAdmin = rol === 'ADMIN';
  const esComunicador = rol === 'COMUNICADOR';
  const esStaffEditorial = esAdmin || esComunicador;
  return {
    puedeCrearComunicado: esStaffEditorial,
    puedeAprobar: esAdmin,
    puedeRechazar: esAdmin,
    puedeArchivar: esStaffEditorial,
    puedeCrearEventoOficial: esStaffEditorial,
    esAdmin,
    esComunicador,
    esEstudiante: rol === 'ESTUDIANTE',
    esProfesor: rol === 'PROFESOR',
    esPersonal: rol === 'PERSONAL',
    esAdminSistema: rol === 'ADMIN_SISTEMA',
    estaEnDesarrollo: rolEnDesarrollo(rol),
  };
}

export function usePermisos(): Permisos {
  const rol = useSesionStore((s) => s.usuario?.rol ?? null);
  return useMemo(() => construirPermisos(rol), [rol]);
}
