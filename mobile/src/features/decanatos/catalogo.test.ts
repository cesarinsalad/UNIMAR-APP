import {
  CATALOGO_DECANATOS,
  HORARIO_DECANATOS,
  REVISADO_EL,
  URL_DIRECTORIO_CONTACTOS,
} from './datos/decanatos';

const CORREO_INSTITUCIONAL = /^[a-z0-9._%+-]+@unimar\.edu\.ve$/;

describe('catálogo de decanatos', () => {
  it('usa ids únicos y slugs de ruta válidos', () => {
    const ids = CATALOGO_DECANATOS.map((decanato) => decanato.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('cubre los 5 decanatos de pregrado y las 2 fichas de postgrado', () => {
    expect(
      CATALOGO_DECANATOS.filter((decanato) => decanato.grupo === 'pregrado'),
    ).toHaveLength(5);
    expect(
      CATALOGO_DECANATOS.filter((decanato) => decanato.grupo === 'postgrado'),
    ).toHaveLength(2);
  });

  it('publica correos institucionales válidos', () => {
    for (const decanato of CATALOGO_DECANATOS) {
      expect(decanato.correo).toMatch(CORREO_INSTITUCIONAL);
      for (const autoridad of decanato.autoridades) {
        expect(autoridad.correo).toMatch(CORREO_INSTITUCIONAL);
      }
    }
  });

  it('los teléfonos se pueden marcar', () => {
    for (const decanato of CATALOGO_DECANATOS) {
      expect(decanato.telefono).toMatch(/^\+58 /);
      expect(decanato.telefonoDestino).toMatch(/^tel:\+58\d+$/);
    }
  });

  it('toda ficha tiene autoridades, horario y URL oficial https', () => {
    for (const decanato of CATALOGO_DECANATOS) {
      expect(decanato.autoridades.length).toBeGreaterThan(0);
      expect(decanato.horario).toBe(HORARIO_DECANATOS);
      expect(decanato.urlOficial).toMatch(/^https:\/\//);
    }
  });

  it('no replica rellenos ni datos inventados de la web', () => {
    for (const decanato of CATALOGO_DECANATOS) {
      expect(decanato.nombre).not.toBe('Nombre');
      for (const autoridad of decanato.autoridades) {
        expect(autoridad.nombre).not.toBe('Nombre');
        expect(autoridad.nombre.trim().length).toBeGreaterThan(2);
        expect(autoridad.correo).not.toContain('asistenteinvestigacion');
      }
    }
  });

  it('enlaza el directorio completo por https', () => {
    expect(URL_DIRECTORIO_CONTACTOS).toMatch(/^https:\/\/(www\.)?unimar\.edu\.ve\//);
  });

  it('la fecha de revisión es una fecha ISO válida', () => {
    expect(REVISADO_EL).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(REVISADO_EL))).toBe(false);
  });
});
