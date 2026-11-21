import type { Rol } from '@/features/identidad/types';

import { accionesPermitidas } from './accionesPermitidas';

function contexto(rol: Rol | null, esAutor: boolean) {
  return { rol, esAutor };
}

const sinAcciones = {
  puedeEditar: false,
  puedeSolicitarRevision: false,
  puedeAprobar: false,
  puedeRechazar: false,
  puedePublicar: false,
  puedeArchivar: false,
  puedeDesarchivar: false,
  puedeEliminar: false,
};

describe('accionesPermitidas', () => {
  it('sin sesión → nada', () => {
    expect(accionesPermitidas({ ...contexto(null, false), estado: 'BORRADOR' })).toEqual(sinAcciones);
  });

  it.each(['ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'ADMIN_SISTEMA'] as const)(
    '%s nunca ve acciones (aunque sea del staff ajeno)',
    (rol) => {
      const todas: Array<'BORRADOR' | 'PENDIENTE' | 'PUBLICADO' | 'ARCHIVADO'> = [
        'BORRADOR',
        'PENDIENTE',
        'PUBLICADO',
        'ARCHIVADO',
      ];
      for (const estado of todas) {
        expect(accionesPermitidas({ ...contexto(rol, false), estado })).toEqual(sinAcciones);
      }
    },
  );

  it('COMUNICADOR autor en BORRADOR → editar, solicitar revisión y archivar NO aplican', () => {
    const r = accionesPermitidas({
      ...contexto('COMUNICADOR', true),
      estado: 'BORRADOR',
    });
    expect(r.puedeEditar).toBe(true);
    expect(r.puedeSolicitarRevision).toBe(true);
    expect(r.puedeArchivar).toBe(false);
    expect(r.puedeAprobar).toBe(false);
    expect(r.puedeRechazar).toBe(false);
    expect(r.puedePublicar).toBe(false);
    expect(r.puedeDesarchivar).toBe(false);
    expect(r.puedeEliminar).toBe(true);
  });

  it('COMUNICADOR autor de un AVISO en BORRADOR → publica directo, sin revisión', () => {
    const r = accionesPermitidas({
      ...contexto('COMUNICADOR', true),
      estado: 'BORRADOR',
      tipo: 'AVISO_DECANATO',
    });
    expect(r.puedeEditar).toBe(true);
    expect(r.puedePublicar).toBe(true);
    expect(r.puedeSolicitarRevision).toBe(false);
    expect(r.puedeAprobar).toBe(false);
    expect(r.puedeRechazar).toBe(false);
  });

  it('ADMIN no tiene acciones sobre un AVISO_DECANATO en ningún estado', () => {
    for (const estado of ['BORRADOR', 'PENDIENTE', 'PUBLICADO', 'ARCHIVADO'] as const) {
      expect(
        accionesPermitidas({
          ...contexto('ADMIN', false),
          estado,
          tipo: 'AVISO_DECANATO',
        }),
      ).toEqual(sinAcciones);
    }
  });

  it('COMUNICADOR ajeno → nada (ni siquiera PUBLICADO)', () => {
    for (const estado of ['PENDIENTE', 'PUBLICADO'] as const) {
      expect(accionesPermitidas({ ...contexto('COMUNICADOR', false), estado })).toEqual(sinAcciones);
    }
  });

  it('COMUNICADOR autor en PENDIENTE → solo eliminar (sin salida editorial)', () => {
    const r = accionesPermitidas({
      ...contexto('COMUNICADOR', true),
      estado: 'PENDIENTE',
    });
    expect(r.puedeEliminar).toBe(true);
    expect(r.puedeEditar).toBe(false);
    expect(r.puedeArchivar).toBe(false);
    expect(r.puedeDesarchivar).toBe(false);
  });

  it('COMUNICADOR autor en PUBLICADO → editar y archivar', () => {
    const r = accionesPermitidas({
      ...contexto('COMUNICADOR', true),
      estado: 'PUBLICADO',
    });
    expect(r.puedeEditar).toBe(true);
    expect(r.puedeArchivar).toBe(true);
    expect(r.puedeSolicitarRevision).toBe(false);
    expect(r.puedeEliminar).toBe(true);
  });

  it('ADMIN en PENDIENTE ajeno → aprobar y rechazar', () => {
    const r = accionesPermitidas({
      ...contexto('ADMIN', false),
      estado: 'PENDIENTE',
    });
    expect(r.puedeAprobar).toBe(true);
    expect(r.puedeRechazar).toBe(true);
    expect(r.puedePublicar).toBe(false);
    expect(r.puedeSolicitarRevision).toBe(false);
    expect(r.puedeEliminar).toBe(true);
  });

  it('ADMIN en BORRADOR ajeno → editar y publicar directo, sin rechazar', () => {
    const r = accionesPermitidas({
      ...contexto('ADMIN', false),
      estado: 'BORRADOR',
    });
    expect(r.puedeEditar).toBe(true);
    expect(r.puedePublicar).toBe(true);
    expect(r.puedeAprobar).toBe(false);
    expect(r.puedeRechazar).toBe(false);
    expect(r.puedeEliminar).toBe(true);
  });

  it('ADMIN en ARCHIVADO → solo desarchivar (el único camino de salida)', () => {
    const r = accionesPermitidas({ ...contexto('ADMIN', false), estado: 'ARCHIVADO' });
    expect(r).toEqual({
      puedeEditar: false,
      puedeSolicitarRevision: false,
      puedeAprobar: false,
      puedeRechazar: false,
      puedePublicar: false,
      puedeArchivar: false,
      puedeDesarchivar: true,
      puedeEliminar: true,
    });
  });

  it('COMUNICADOR autor desarchiva su ARCHIVADO; ajeno no', () => {
    expect(
      accionesPermitidas({ ...contexto('COMUNICADOR', true), estado: 'ARCHIVADO' }).puedeDesarchivar,
    ).toBe(true);
    expect(
      accionesPermitidas({ ...contexto('COMUNICADOR', false), estado: 'ARCHIVADO' }).puedeDesarchivar,
    ).toBe(false);
  });
});
