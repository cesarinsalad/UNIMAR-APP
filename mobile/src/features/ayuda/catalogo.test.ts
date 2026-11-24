import { CATALOGO_AYUDA, REVISADO_EL } from './datos/catalogo';
import { temasParaRol } from './helpers';

describe('catálogo de ayuda', () => {
  it('usa slugs únicos y válidos para cada tema', () => {
    const ids = CATALOGO_AYUDA.map((tema) => tema.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
  });

  it('usa ids únicos de pregunta dentro de cada tema y texto no vacío', () => {
    for (const tema of CATALOGO_AYUDA) {
      expect(tema.preguntas.length).toBeGreaterThan(0);
      const ids = tema.preguntas.map((p) => p.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const p of tema.preguntas) {
        expect(p.pregunta.trim().length).toBeGreaterThan(0);
        expect(p.respuesta.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it('usa iconos distintos por tema', () => {
    const iconos = CATALOGO_AYUDA.map((tema) => tema.icono);
    expect(new Set(iconos).size).toBe(iconos.length);
  });

  it('expone temas equilibrados para cada rol con acceso a Perfil', () => {
    expect(temasParaRol(CATALOGO_AYUDA, 'ESTUDIANTE').map((t) => t.id)).toEqual([
      'primeros-pasos',
      'noticias-y-agenda',
      'clases-y-pensum',
      'tramites-y-cuotas',
    ]);
    expect(temasParaRol(CATALOGO_AYUDA, 'COMUNICADOR').map((t) => t.id)).toEqual([
      'primeros-pasos',
      'noticias-y-agenda',
      'publicar-comunicados',
      'avisos-de-decanato',
    ]);
    expect(temasParaRol(CATALOGO_AYUDA, 'ADMIN').map((t) => t.id)).toEqual([
      'primeros-pasos',
      'noticias-y-agenda',
      'publicar-comunicados',
      'revision-eventos-alertas',
    ]);
  });

  it('la fecha de revisión es una fecha ISO válida', () => {
    expect(REVISADO_EL).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(Number.isNaN(Date.parse(REVISADO_EL))).toBe(false);
  });
});
