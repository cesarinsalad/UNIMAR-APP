import { CATALOGO_SERVICIOS } from './datos/catalogo';
import {
  buscarServicio,
  pasosDeVariante,
  serviciosDe,
  serviciosDestacados,
} from './helpers';

describe('selección del catálogo', () => {
  it('separa los accesos destacados de las secciones', () => {
    expect(serviciosDestacados(CATALOGO_SERVICIOS).map((servicio) => servicio.id)).toEqual(
      ['pagos-en-linea', 'aula-multimodal'],
    );
    expect(
      serviciosDe(CATALOGO_SERVICIOS, 'tramites').some((servicio) => servicio.destacado),
    ).toBe(false);
    expect(serviciosDe(CATALOGO_SERVICIOS, 'tramites')).toHaveLength(6);
  });

  it('busca por slug y devuelve undefined si no existe', () => {
    expect(buscarServicio(CATALOGO_SERVICIOS, 'becas')?.titulo).toBe(
      'Becas estudiantiles',
    );
    expect(buscarServicio(CATALOGO_SERVICIOS, 'no-existe')).toBeUndefined();
    expect(buscarServicio(CATALOGO_SERVICIOS, undefined)).toBeUndefined();
  });
});

describe('pasosDeVariante', () => {
  it('devuelve los pasos de la modalidad elegida y la nota común', () => {
    const tramite = buscarServicio(CATALOGO_SERVICIOS, 'retiro-de-materia');
    if (tramite?.tipo !== 'tramite') throw new Error('Falta el trámite de fixture');

    const presencial = pasosDeVariante(tramite, 'presencial');
    const online = pasosDeVariante(tramite, 'online');

    expect(presencial.pasos[0]).toContain('Acude al Departamento');
    expect(online.pasos[0]).toContain('control.estudios@unimar.edu.ve');
    expect(presencial.pasos).not.toEqual(online.pasos);
    expect(presencial.nota).toBe(online.nota);
    expect(presencial.nota).toContain('3 semanas');
  });

  it('usa los pasos comunes cuando la web no separa por modalidad', () => {
    const tramite = buscarServicio(CATALOGO_SERVICIOS, 'extra-creditos');
    if (tramite?.tipo !== 'tramite') throw new Error('Falta el trámite de fixture');

    const { pasos } = pasosDeVariante(tramite, null);
    expect(pasos).toHaveLength(3);
  });
});
