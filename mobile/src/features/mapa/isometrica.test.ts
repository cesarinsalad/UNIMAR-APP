import { lugarPorId } from './catalogo';
import { LUGARES } from './datos/campus';
import {
  ALTO_ISO,
  ANCHO_ISO,
  baseIso,
  centroTechoIso,
  descomponerRects,
  lugarEnPuntoIso,
  ordenPintor,
  proyectarIso,
  techoIso,
} from './isometrica';
import type { Lugar } from './types';

describe('proyección isométrica', () => {
  it('mantiene bases y techos de todo el campus dentro del lienzo 2400×1300', () => {
    for (const lugar of LUGARES) {
      for (const pts of [baseIso(lugar), techoIso(lugar)]) {
        for (const [x, y] of pts) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(ANCHO_ISO);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(ALTO_ISO);
        }
      }
    }
  });

  it('descompone rectángulos en 1 pieza y las formas en L en 2 piezas', () => {
    const a21 = lugarPorId('a-21')!;
    const a30 = lugarPorId('a-30-39')!;
    const biblioteca = lugarPorId('biblioteca')!;
    const administracion = lugarPorId('administracion')!;

    expect(descomponerRects(a21.poligono)).toHaveLength(1);
    expect(descomponerRects(a30.poligono)).toHaveLength(1);
    expect(descomponerRects(biblioteca.poligono)).toHaveLength(2);
    expect(descomponerRects(administracion.poligono)).toHaveLength(2);
  });

  it('ordenPintor cubre todos los lugares y respeta oclusiones de bloques en L', () => {
    const piezas = ordenPintor(LUGARES);
    const ids = new Set(piezas.map((p) => p.lugar.id));
    expect(ids.size).toBe(LUGARES.length);

    const idxBibNorte = piezas.findIndex(
      (p) => p.lugar.id === 'biblioteca' && p.caja.minY === 232,
    );
    const idxServ = piezas.findIndex((p) => p.lugar.id === 'servicio-comunitario');
    const idxBibSur = piezas.findIndex(
      (p) => p.lugar.id === 'biblioteca' && p.caja.minY === 318,
    );
    expect(idxBibNorte).toBeGreaterThanOrEqual(0);
    expect(idxServ).toBeGreaterThan(idxBibNorte);
    expect(idxBibSur).toBeGreaterThan(idxServ);

    const idxA30Norte = piezas.findIndex(
      (p) => p.lugar.id === 'a-30-39' && p.caja.minY === 10,
    );
    const idxBanosNorte = piezas.findIndex((p) => p.lugar.id === 'banos-norte');
    expect(idxA30Norte).toBeGreaterThanOrEqual(0);
    expect(idxBanosNorte).toBeGreaterThan(idxA30Norte);
  });

  it('lugarEnPuntoIso identifica techos de 3 pisos, 2 pisos y zonas planas', () => {
    const a30 = lugarPorId('a-30-39')!;
    const a01 = lugarPorId('a-01-04')!;
    const a21 = lugarPorId('a-21')!;
    const biblioteca = lugarPorId('biblioteca')!;
    const canchas = lugarPorId('canchas')!;
    const serv = lugarPorId('servicio-comunitario')!;

    expect(lugarEnPuntoIso(centroTechoIso(a30), LUGARES)?.id).toBe('a-30-39');
    expect(lugarEnPuntoIso(centroTechoIso(a01), LUGARES)?.id).toBe('a-01-04');
    expect(lugarEnPuntoIso(centroTechoIso(a21), LUGARES)?.id).toBe('a-21');
    expect(lugarEnPuntoIso(centroTechoIso(biblioteca), LUGARES)?.id).toBe('biblioteca');
    expect(lugarEnPuntoIso(centroTechoIso(canchas), LUGARES)?.id).toBe('canchas');
    expect(lugarEnPuntoIso(centroTechoIso(serv), LUGARES)?.id).toBe('servicio-comunitario');
  });

  it('lugarEnPuntoIso da prioridad al edificio frontal cuando oculta a uno trasero', () => {
    const trasero: Lugar = {
      id: 'trasero',
      nombre: 'Trasero',
      tipo: 'AULA',
      pisos: 1,
      poligono: [
        [440, 480],
        [500, 480],
        [500, 520],
        [440, 520],
      ],
    };
    const frontal: Lugar = {
      id: 'frontal',
      nombre: 'Frontal',
      tipo: 'AULA',
      pisos: 2,
      poligono: [
        [440, 520],
        [500, 520],
        [500, 560],
        [440, 560],
      ],
    };
    const puntoSolapado = proyectarIso(460, 522, 28);
    expect(lugarEnPuntoIso(puntoSolapado, [trasero, frontal])?.id).toBe('frontal');
  });
});
