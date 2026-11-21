import type { Rol } from '@/features/identidad/types';
import type { EstadoComunicado, TipoComunicado } from '../types';

export interface AccionesComunicado {
  puedeEditar: boolean;
  puedeSolicitarRevision: boolean;
  puedeAprobar: boolean;
  puedeRechazar: boolean;
  puedePublicar: boolean;
  puedeArchivar: boolean;
  puedeDesarchivar: boolean;
  puedeEliminar: boolean;
}

const NADA: AccionesComunicado = {
  puedeEditar: false,
  puedeSolicitarRevision: false,
  puedeAprobar: false,
  puedeRechazar: false,
  puedePublicar: false,
  puedeArchivar: false,
  puedeDesarchivar: false,
  puedeEliminar: false,
};

/**
 * RBAC UI de comunicados — espejo de las reglas del BFF (comunicadosRoutes +
 * casos de uso + RLS). OCULTAR aquí es UX: la seguridad real se aplica en el
 * servidor (403/400). Opciones:
 *  - editar: autor o ADMIN (solo comunicados normales), solo BORRADOR/PUBLICADO (ESTADOS_EDITABLES).
 *  - solicitar-revisión: autor, BORRADOR de un comunicado normal.
 *  - aprobar: ADMIN, PENDIENTE de un comunicado normal.
 *  - publicar: ADMIN para comunicados; autor COMUNICADOR para su aviso.
 *  - rechazar: ADMIN, PENDIENTE (con motivo).
 *  - archivar: autor o ADMIN (solo comunicados normales), PUBLICADO.
 *  - desarchivar: autor o ADMIN (solo comunicados normales), ARCHIVADO (vuelve a BORRADOR determinista).
 *  - eliminar (borrado lógico): autor o ADMIN (solo comunicados normales), cualquier estado — es la
 *    única salida para un BORRADOR/PENDIENTE de pruebas.
 *  - Los avisos de decanato están reservados al decanato emisor: ADMIN no tiene acciones sobre ellos.
 */
export function accionesPermitidas(input: {
  rol: Rol | null;
  esAutor: boolean;
  estado: EstadoComunicado;
  /** Omitido = COMUNICADO (compatibilidad con llamadas existentes). */
  tipo?: TipoComunicado;
}): AccionesComunicado {
  const { rol, esAutor, estado, tipo = 'COMUNICADO' } = input;
  if (!rol) return NADA;

  const esAdmin = rol === 'ADMIN';
  const esAviso = tipo === 'AVISO_DECANATO';
  if (esAdmin && esAviso) return NADA;
  const puedeEscribir = esAdmin || (rol === 'COMUNICADOR' && esAutor);
  if (!puedeEscribir) return NADA;

  const estadosEditables = estado === 'BORRADOR' || estado === 'PUBLICADO';

  return {
    puedeEditar: estadosEditables,
    puedeSolicitarRevision: !esAviso && esAutor && estado === 'BORRADOR',
    puedeAprobar: !esAviso && esAdmin && estado === 'PENDIENTE',
    puedeRechazar: !esAviso && esAdmin && estado === 'PENDIENTE',
    puedePublicar:
      estado === 'BORRADOR' &&
      (esAviso
        ? rol === 'COMUNICADOR' && esAutor
        : esAdmin),
    puedeArchivar: (esAutor || esAdmin) && estado === 'PUBLICADO',
    puedeDesarchivar: (esAutor || esAdmin) && estado === 'ARCHIVADO',
    puedeEliminar: true,
  };
}
