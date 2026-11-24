import { CATALOGO_DECANATOS } from './datos/decanatos';
import {
  buscarDecanato,
  contactosDe,
  decanatosDe,
  iniciales,
} from './helpers';

describe('iniciales', () => {
  it('toma la primera y la segunda palabra significativa', () => {
    expect(iniciales('Damelis Vásquez de Villegas')).toBe('DV');
    expect(iniciales('Julianny F. Marcano S.')).toBe('JM');
    expect(iniciales('Flavio J. Rosales S.')).toBe('FR');
    expect(iniciales('Verónica Ruiz Suárez')).toBe('VR');
    expect(iniciales('Benito Marcano')).toBe('BM');
  });

  it('no devuelve conectores ni iniciales sueltas', () => {
    expect(iniciales('de la Cruz')).toBe('C');
    expect(iniciales('')).toBe('');
  });
});

describe('selección del catálogo', () => {
  it('separa pregrado de investigación y postgrado', () => {
    expect(decanatosDe(CATALOGO_DECANATOS, 'pregrado')).toHaveLength(5);
    expect(decanatosDe(CATALOGO_DECANATOS, 'postgrado')).toHaveLength(2);
  });

  it('busca por slug y devuelve undefined si no existe', () => {
    expect(buscarDecanato(CATALOGO_DECANATOS, 'ingenieria-afines')?.nombre).toBe(
      'Ingeniería y Afines',
    );
    expect(buscarDecanato(CATALOGO_DECANATOS, 'no-existe')).toBeUndefined();
    expect(buscarDecanato(CATALOGO_DECANATOS, undefined)).toBeUndefined();
  });
});

describe('contactosDe', () => {
  it('arma el correo y el teléfono listos para marcar', () => {
    const decanato = buscarDecanato(CATALOGO_DECANATOS, 'ingenieria-afines');
    if (!decanato) throw new Error('Falta el decanato de fixture');

    const [correo, telefono] = contactosDe(decanato);
    expect(correo).toMatchObject({
      tipo: 'email',
      valor: 'decanato.ingenieria@unimar.edu.ve',
      destino: 'mailto:decanato.ingenieria@unimar.edu.ve',
    });
    expect(telefono).toMatchObject({
      tipo: 'telefono',
      destino: 'tel:+584122265836',
    });
  });
});
