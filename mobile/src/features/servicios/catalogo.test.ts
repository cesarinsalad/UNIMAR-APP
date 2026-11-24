import { CATALOGO_SERVICIOS, REVISADO_EL } from './datos/catalogo';
import type { ServicioAcademico } from './types';

function urlsDe(servicio: ServicioAcademico): string[] {
  const urls: string[] = [];
  if (servicio.tipo === 'enlace') urls.push(servicio.url);
  if (servicio.tipo === 'tramite') urls.push(servicio.urlOficial);
  if (servicio.tipo === 'ficha') {
    if (servicio.urlOficial) urls.push(servicio.urlOficial);
    for (const bloque of servicio.bloques) {
      if (bloque.tipo === 'enlaces') {
        urls.push(...bloque.items.map((item) => item.url));
      }
    }
  }
  return urls;
}

describe('catálogo de servicios académicos', () => {
  it('usa ids únicos y slugs de ruta válidos', () => {
    const ids = CATALOGO_SERVICIOS.map((servicio) => servicio.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('solo enlaza URLs https', () => {
    for (const servicio of CATALOGO_SERVICIOS) {
      for (const url of urlsDe(servicio)) {
        expect(url).toMatch(/^https:\/\//);
      }
    }
  });

  it('todo trámite tiene pasos para cada modalidad declarada', () => {
    const tramites = CATALOGO_SERVICIOS.filter((servicio) => servicio.tipo === 'tramite');
    expect(tramites.length).toBeGreaterThan(0);

    for (const tramite of tramites) {
      if (tramite.tipo !== 'tramite') continue;
      const variantes = tramite.variantes ?? [];
      const tienePasos =
        variantes.length > 0 || (tramite.pasos?.length ?? 0) > 0;
      expect(tienePasos).toBe(true);
      for (const variante of variantes) {
        expect(variante.pasos.length).toBeGreaterThan(0);
      }
    }
  });

  it('cada categoría visible tiene al menos un servicio', () => {
    for (const categoria of ['tramites', 'pagos', 'apoyo', 'recursos'] as const) {
      const hayServicio = CATALOGO_SERVICIOS.some(
        (servicio) => servicio.categoria === categoria && servicio.destacado !== true,
      );
      expect(hayServicio).toBe(true);
    }
  });

  it('usa un icono distinto dentro de cada categoría', () => {
    for (const categoria of ['tramites', 'pagos', 'apoyo', 'recursos'] as const) {
      const iconos = CATALOGO_SERVICIOS.filter(
        (servicio) => servicio.categoria === categoria,
      ).map((servicio) => servicio.icono);
      expect(new Set(iconos).size).toBe(iconos.length);
    }
  });

  it('no publica servicios que la universidad no presta (biblioteca)', () => {
    for (const servicio of CATALOGO_SERVICIOS) {
      const texto = `${servicio.id} ${servicio.titulo}`.toLowerCase();
      expect(texto).not.toContain('biblioteca');
    }
  });

  it('la fecha de revisión es una fecha ISO válida', () => {
    expect(REVISADO_EL).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(REVISADO_EL))).toBe(false);
  });
});
