import {
  CORREOS_DIRECTORIO,
  REVISADO_EL,
  TELEFONOS_DIRECTORIO,
  URL_DIRECTORIO,
} from './datos/directorio';

const CORREO_INSTITUCIONAL = /^[a-z0-9._%+-]+@unimar\.edu\.ve$/;
const TELEFONO_VISIBLE = /^\+58 412-\d{7}$/;
const TELEFONO_DESTINO = /^tel:\+58412\d{7}$/;

describe('directorio académico', () => {
  it('publica los correos y teléfonos de la web', () => {
    expect(CORREOS_DIRECTORIO).toHaveLength(16);
    expect(TELEFONOS_DIRECTORIO).toHaveLength(11);
  });

  it('usa destinos únicos y dependencias con nombre', () => {
    const contactos = [...CORREOS_DIRECTORIO, ...TELEFONOS_DIRECTORIO];
    const destinos = contactos.map((contacto) => contacto.destino);
    expect(new Set(destinos).size).toBe(destinos.length);
    for (const contacto of contactos) {
      expect(contacto.dependencia.trim()).toBe(contacto.dependencia);
      expect(contacto.dependencia.length).toBeGreaterThan(2);
    }
  });

  it('los correos son institucionales y abren mailto:', () => {
    for (const contacto of CORREOS_DIRECTORIO) {
      expect(contacto.tipo).toBe('email');
      expect(contacto.valor).toMatch(CORREO_INSTITUCIONAL);
      expect(contacto.destino).toBe(`mailto:${contacto.valor}`);
    }
  });

  it('los teléfonos se pueden marcar', () => {
    for (const contacto of TELEFONOS_DIRECTORIO) {
      expect(contacto.tipo).toBe('telefono');
      expect(contacto.valor).toMatch(TELEFONO_VISIBLE);
      expect(contacto.destino).toMatch(TELEFONO_DESTINO);
      expect(contacto.destino).toBe(`tel:+58${contacto.valor.replace(/\D/g, '').slice(2)}`);
    }
  });

  it('enlaza la página oficial por https', () => {
    expect(URL_DIRECTORIO).toMatch(/^https:\/\/(www\.)?unimar\.edu\.ve\//);
  });

  it('la fecha de revisión es una fecha ISO válida', () => {
    expect(REVISADO_EL).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(REVISADO_EL))).toBe(false);
  });
});
