import { CATALOGO_AYUDA } from './datos/catalogo';
import {
  buscarTemaParaRol,
  etiquetaCantidadPreguntas,
  temasParaRol,
} from './helpers';

describe('helpers de ayuda', () => {
  it('filtra preguntas internas por rol dentro de un tema compartido', () => {
    const publicarComunicador = buscarTemaParaRol(
      CATALOGO_AYUDA,
      'publicar-comunicados',
      'COMUNICADOR',
    );
    const publicarAdmin = buscarTemaParaRol(
      CATALOGO_AYUDA,
      'publicar-comunicados',
      'ADMIN',
    );

    expect(
      publicarComunicador?.preguntas.some(
        (p) => p.id === 'flujo-revision-comunicador',
      ),
    ).toBe(true);
    expect(
      publicarComunicador?.preguntas.some(
        (p) => p.id === 'publicacion-directa-admin',
      ),
    ).toBe(false);

    expect(
      publicarAdmin?.preguntas.some((p) => p.id === 'publicacion-directa-admin'),
    ).toBe(true);
    expect(
      publicarAdmin?.preguntas.some((p) => p.id === 'flujo-revision-comunicador'),
    ).toBe(false);
  });

  it('oculta temas de otro rol al buscar por slug', () => {
    expect(
      buscarTemaParaRol(CATALOGO_AYUDA, 'clases-y-pensum', 'COMUNICADOR'),
    ).toBeUndefined();
    expect(
      buscarTemaParaRol(CATALOGO_AYUDA, 'avisos-de-decanato', 'ADMIN'),
    ).toBeUndefined();
    expect(
      buscarTemaParaRol(CATALOGO_AYUDA, 'revision-eventos-alertas', 'ESTUDIANTE'),
    ).toBeUndefined();
  });

  it('solo devuelve temas públicos cuando no hay rol activo', () => {
    const sinRol = temasParaRol(CATALOGO_AYUDA, null);
    expect(sinRol.map((t) => t.id)).toEqual([
      'primeros-pasos',
      'noticias-y-agenda',
    ]);
  });

  it('formatea el conteo en singular y plural', () => {
    expect(etiquetaCantidadPreguntas(1)).toBe('1 pregunta');
    expect(etiquetaCantidadPreguntas(4)).toBe('4 preguntas');
  });
});
