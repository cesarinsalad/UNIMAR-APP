import * as THREE from 'three';

import { COLOR_CAICO, ESCALA, METROS_POR_PISO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearQuad3D,
  crearTriangulo3D,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaReja(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  a1: number,
  a2: number,
  zBase: number,
  alto: number,
  vidrioMat: THREE.Material,
  rejaMat: THREE.Material,
  maderaMat: THREE.Material,
) {
  const esSurNorte = orientacion === 'N' || orientacion === 'S';
  const sign = orientacion === 'S' || orientacion === 'E' ? 1 : -1;

  if (esSurNorte) {
    grupo.add(
      crearCajaPlanta(a1, posFija - 0.45, a2, posFija + 0.45, zBase, alto, vidrioMat),
      crearCajaPlanta(a1 - 0.6, posFija - 0.6, a2 + 0.6, posFija + 0.6, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.5);
    const [wx2] = aMundo(a2, posFija + sign * 0.5);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.04, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.038, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.45, a1, posFija + 0.45, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.6, a1 - 0.6, posFija + 0.6, a2 + 0.6, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.5, a1);
    const [, wz2] = aMundo(posFija + sign * 0.5, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.04, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.038, rejaMat));
    }
  }
}

function agregarPosteFarol(
  grupo: THREE.Group,
  x: number,
  y: number,
  dirX: number,
  dirZ: number,
  zocaloMat: THREE.Material,
  farolMat: THREE.Material,
  luzMat: THREE.Material,
) {
  const [fx, fz] = aMundo(x, y);
  grupo.add(
    crearCajaPlanta(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 0, 0.62, zocaloMat),
    crearBarraEntre([fx, 0.62, fz], [fx, 4.1, fz], 0.11, farolMat, true),
    crearBarraEntre([fx, 4.05, fz], [fx + dirX, 4.25, fz + dirZ], 0.075, farolMat),
  );
  const foco = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), luzMat);
  foco.position.set(fx + dirX, 4.14, fz + dirZ);
  grupo.add(foco);
}

/**
 * Esculpe el bloque de 3 pisos A-01 a 04 / Lab. 4 / CST / Decanato de Derecho:
 * - Cubierta continua plana de tejas con ligera curvatura hacia atrás sobre la L exacta.
 * - Frente norte con vestíbulo/escalera interior de caico al oeste, pared PB con puerta a
 *   Decanatos al este, balcones abiertos P1/P2 y pared sólida cerrando el costado este.
 * - Esquina suroeste en L retranqueada con jaula A/C + seto bajo Lab. 4 y puerta de Lab. 4 en el retorno.
 */
export function construirBloqueA01(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'bloque-a01-hito';
  grupo.position.z = 12 * ESCALA;

  const h1 = METROS_POR_PISO;
  const h2 = 2 * METROS_POR_PISO;
  const h3 = 3 * METROS_POR_PISO;

  const maderaOscuraMat = new THREE.MeshStandardMaterial({ color: '#262422', roughness: 0.78 });
  const cielorrasoMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.8 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#EFE9DC', roughness: 0.84 });
  const setoMat = new THREE.MeshStandardMaterial({
    color: '#3B8C42',
    roughness: 0.84,
    flatShading: true,
  });
  const extintorMat = new THREE.MeshStandardMaterial({ color: '#C93B32', roughness: 0.5 });
  const farolMat = new THREE.MeshStandardMaterial({ color: '#333B44', roughness: 0.55, metalness: 0.25 });
  const luzFarolMat = new THREE.MeshStandardMaterial({
    color: '#FFF2B8',
    emissive: '#FFD05B',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  const senalMat = new THREE.MeshStandardMaterial({ color: '#55606E', roughness: 0.6 });

  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };

  // ── A. Techo plano inclinado recto hacia atrás sobre la L exacta ─────────
  const techoBloque = new THREE.Group();
  techoBloque.name = 'techo-bloque-a01';
  {
    const yN = 574.4;
    const yPaso = 620.4;
    const yS = 637.4;
    const tDeY = (y: number) => (y - yN) / (yS - yN);
    const yPlano = (t: number) => h3 + 1.32 - 1.08 * t;
    const hEnY = (y: number) => yPlano(tDeY(y));

    const [wxOesteAlero] = aMundo(508.6, yN);
    const [wxRetAlero] = aMundo(545.6, yPaso);
    const [wxEsteAlero] = aMundo(619.4, yS);

    const emitirTramoTecho = (yA: number, yB: number, pasos: number, wxMin: number, wxMax: number) => {
      for (let i = 0; i < pasos; i++) {
        const ya = yA + (i / pasos) * (yB - yA);
        const yb = yA + ((i + 1) / pasos) * (yB - yA);
        const [, za] = aMundo(511, ya);
        const [, zb] = aMundo(511, yb);
        const ha = hEnY(ya);
        const hb = hEnY(yb);
        techoBloque.add(
          crearQuad3D([wxMin, ha, za], [wxMax, ha, za], [wxMax, hb, zb], [wxMin, hb, zb], 2.8, 2.2, mat.tejaHito),
          crearQuad3D(
            [wxMin, ha - 0.1, za],
            [wxMax, ha - 0.1, za],
            [wxMax, hb - 0.1, zb],
            [wxMin, hb - 0.1, zb],
            2.8,
            2.2,
            cielorrasoMat,
          ),
          crearBarraEntre([wxMin, ha - 0.08, za], [wxMin, hb - 0.08, zb], 0.14, maderaOscuraMat),
          crearBarraEntre([wxMax, ha - 0.08, za], [wxMax, hb - 0.08, zb], 0.14, maderaOscuraMat),
        );
      }
    };

    // Tramo norte completo + ala este saliente compartiendo empalme exacto en yPaso = 620.4
    emitirTramoTecho(yN, yPaso, 1, wxOesteAlero, wxEsteAlero);
    emitirTramoTecho(yPaso, yS, 1, wxRetAlero, wxEsteAlero);

    // Fascias en los bordes E–O del perímetro en L
    const [, zN] = aMundo(511, yN);
    const [, zPaso] = aMundo(511, yPaso);
    const [, zS] = aMundo(511, yS);
    techoBloque.add(
      crearBarraEntre([wxOesteAlero, hEnY(yN) - 0.08, zN], [wxEsteAlero, hEnY(yN) - 0.08, zN], 0.16, maderaOscuraMat),
      crearBarraEntre([wxOesteAlero, hEnY(yPaso) - 0.08, zPaso], [wxRetAlero, hEnY(yPaso) - 0.08, zPaso], 0.16, maderaOscuraMat),
      crearBarraEntre([wxRetAlero, hEnY(yS) - 0.08, zS], [wxEsteAlero, hEnY(yS) - 0.08, zS], 0.16, maderaOscuraMat),
    );

    // Remates superiores en estuco entre y = h3 y yPlano(t) para sellar bajo la pendiente
    const yTopeN = hEnY(577) - 0.09;
    const yTopeSO = hEnY(618) - 0.09;
    const yTopeSE = hEnY(635) - 0.09;
    techoBloque.add(
      crearCajaPlanta(511, 576.9, 617, 578.0, h3, Math.max(0.05, yTopeN - h3), mat.estuco),
      crearCajaPlanta(511, 617.0, 548, 618.1, h3, Math.max(0.05, yTopeSO - h3), mat.estuco),
      crearCajaPlanta(548, 634.0, 617, 635.1, h3, Math.max(0.05, yTopeSE - h3), mat.estuco),
    );

    const agregarRellenoNS = (
      xCara: number,
      y0: number,
      y1: number,
      pasos: number,
      normal: [number, number, number],
    ) => {
      const [wx] = aMundo(xCara, y0);
      for (let i = 0; i < pasos; i++) {
        const ya = y0 + (i / pasos) * (y1 - y0);
        const yb = y0 + ((i + 1) / pasos) * (y1 - y0);
        const [, za] = aMundo(xCara, ya);
        const [, zb] = aMundo(xCara, yb);
        const ha = hEnY(ya) - 0.08;
        const hb = hEnY(yb) - 0.08;
        techoBloque.add(
          crearTriangulo3D([wx, h3, za], [wx, h3, zb], [wx, hb, zb], normal, mat.estuco),
          crearTriangulo3D([wx, h3, za], [wx, hb, zb], [wx, ha, za], normal, mat.estuco),
        );
      }
    };
    agregarRellenoNS(511.05, 577, 618, 1, [-1, 0, 0]);
    agregarRellenoNS(548.05, 618, 635, 1, [-1, 0, 0]);
    agregarRellenoNS(616.95, 577, 635, 1, [1, 0, 0]);

    // Pares oscuros expuestos saliendo bajo los 6 aleros
    const [wxOesteMuro, wzN] = aMundo(511, 577);
    const [wxRetMuro, wzSO] = aMundo(548, 618);
    const [wxEsteMuro, wzSE] = aMundo(617, 635);
    for (let i = 0; i < 12; i++) {
      const px = wxOesteMuro + 0.4 + (i / 11) * (wxEsteMuro - wxOesteMuro - 0.8);
      techoBloque.add(
        crearBarraEntre([px, hEnY(577) - 0.14, wzN], [px, hEnY(yN) - 0.14, zN + 0.05], 0.085, maderaOscuraMat),
      );
    }
    for (let i = 0; i < 4; i++) {
      const px = wxOesteMuro + 0.4 + (i / 3) * (wxRetMuro - wxOesteMuro - 0.8);
      techoBloque.add(
        crearBarraEntre([px, hEnY(618) - 0.14, wzSO], [px, hEnY(yPaso) - 0.14, zPaso - 0.05], 0.085, maderaOscuraMat),
      );
    }
    for (let i = 0; i < 8; i++) {
      const px = wxRetMuro + 0.4 + (i / 7) * (wxEsteMuro - wxRetMuro - 0.8);
      techoBloque.add(
        crearBarraEntre([px, hEnY(635) - 0.14, wzSE], [px, hEnY(yS) - 0.14, zS - 0.05], 0.085, maderaOscuraMat),
      );
    }
    for (let i = 0; i < 6; i++) {
      const py = 580 + (i / 5) * 35;
      const [, pz] = aMundo(511, py);
      const hp = hEnY(py) - 0.14;
      techoBloque.add(crearBarraEntre([wxOesteMuro, hp, pz], [wxOesteAlero + 0.05, hp, pz], 0.085, maderaOscuraMat));
    }
    for (let i = 0; i < 3; i++) {
      const py = 621 + (i / 2) * 12;
      const [, pz] = aMundo(548, py);
      const hp = hEnY(py) - 0.14;
      techoBloque.add(crearBarraEntre([wxRetMuro, hp, pz], [wxRetAlero + 0.05, hp, pz], 0.085, maderaOscuraMat));
    }
    for (let i = 0; i < 8; i++) {
      const py = 580 + (i / 7) * 52;
      const [, pz] = aMundo(617, py);
      const hp = hEnY(py) - 0.14;
      techoBloque.add(crearBarraEntre([wxEsteMuro, hp, pz], [wxEsteAlero - 0.05, hp, pz], 0.085, maderaOscuraMat));
    }
  }
  registrarTechoColonial(techoBloque);
  grupo.add(techoBloque);

  // ── B. Frente norte abierto + pared sólida cerrando el costado este ─────
  const corredorNorte = new THREE.Group();
  corredorNorte.name = 'corredor-norte-a01-04';
  corredorNorte.add(
    // Piso claro de vestíbulo abierto noroeste + acera perimetral oeste hasta y = 620
    crearCajaPlanta(511, 577, 535, 588, 0, 0.18, concretoMat),
    crearCajaPlanta(508, 577, 511, 620, 0, 0.18, concretoMat),
    // Pared cerrada de PB desde x = 534 hasta x = 617 (zócalo azul + estuco)
    crearCajaPlanta(534, 577, 617, 588, 0, 0.66, mat.zocalo),
    crearCajaPlanta(534, 577, 617, 588, 0.66, h1 - 0.66, mat.estuco),
    // Pared sólida cerrando por completo el costado este de los balcones (Foto 4)
    crearCajaPlanta(615.6, 577, 617.0, 588.2, 0, 0.66, mat.zocalo),
    crearCajaPlanta(615.6, 577, 617.0, 588.2, 0.66, h3 - 0.66, mat.estuco),
    // Puertas interiores en vestíbulo PB (CST) + gabinete extintor rojo
    crearCajaPlanta(523, 587.4, 528.5, 588.5, 0.18, 2.55, maderaOscuraMat),
    crearCajaPlanta(530, 587.4, 533.5, 588.5, 0.18, 2.45, maderaOscuraMat),
    crearCajaPlanta(529, 587.2, 530.4, 588.0, 1.15, 0.95, extintorMat),
    crearCajaPlanta(528.8, 587.4, 530.6, 588.0, 2.35, 0.35, senalMat),
    // Puerta de acceso a los Decanatos al final (este) de la pared norte
    crearCajaPlanta(598, 576.6, 609, 577.6, 0.66, 2.6, maderaOscuraMat),
    crearCajaPlanta(597, 576.4, 610, 577.7, 3.26, 0.16, maderaOscuraMat),
    // Losas de pasillo P1 y P2 + antepechos sólidos de estuco blanco (con retorno oeste; tope en x = 616)
    crearCajaPlanta(511, 577, 616, 588, h1 - 0.3, 0.32, mat.estuco),
    crearCajaPlanta(511, 577, 616, 588, h2 - 0.3, 0.32, mat.estuco),
    crearCajaPlanta(511, 577, 616, 578.6, h1, 1.15, mat.estuco),
    crearCajaPlanta(511, 577, 616, 578.6, h2, 1.15, mat.estuco),
    crearCajaPlanta(511, 577, 512.5, 588, h1, 1.15, mat.estuco),
    crearCajaPlanta(511, 577, 512.5, 588, h2, 1.15, mat.estuco),
  );

  for (const [wx1, wx2] of [
    [542, 552],
    [564, 574],
    [582, 592],
  ] as const) {
    agregarVentanaReja(corredorNorte, 'N', 577, wx1, wx2, 1.0, 2.2, mat.vidrio, mat.hierro, maderaOscuraMat);
  }

  for (const pisoY of [h1, h2]) {
    for (const ax of [540, 566, 592]) {
      corredorNorte.add(
        crearCajaPlanta(ax, 587.4, ax + 6.5, 588.5, pisoY, 2.55, maderaOscuraMat),
        crearCajaPlanta(ax + 9, 587.4, ax + 18, 588.5, pisoY + 0.9, 1.8, mat.vidrio),
      );
    }
    const [bx1, bz] = aMundo(511.5, 577.8);
    const [bx2] = aMundo(615.6, 577.8);
    corredorNorte.add(crearBarraEntre([bx1, pisoY + 1.45, bz], [bx2, pisoY + 1.45, bz], 0.048, mat.hierro));
    for (let i = 1; i <= 9; i++) {
      const px = bx1 + (i / 10) * (bx2 - bx1);
      corredorNorte.add(crearBarraEntre([px, pisoY + 1.15, bz], [px, pisoY + 1.45, bz], 0.04, mat.hierro));
    }
  }

  // Pilares oscuros continuos de 3 pisos en fachada norte
  for (const cx of [511.5, 534, 562, 590, 616.5]) {
    const [wx, wz] = aMundo(cx, 577.4);
    corredorNorte.add(crearBarraEntre([wx, 0.18, wz], [wx, h3, wz], 0.26, maderaOscuraMat));
  }
  grupo.add(corredorNorte);

  // ── C. Escalera interior noroeste hacia A-01..04 (sin triángulos azules) ─
  const escaleraA01 = new THREE.Group();
  escaleraA01.name = 'escalera-a01-04';
  const peldanos = 8;
  for (let i = 0; i < peldanos; i++) {
    const sy1 = 579 + i * (9 / peldanos);
    const sy2 = sy1 + 9 / peldanos + 0.08;
    const alto = 0.22 + ((i + 1) / peldanos) * 2.4;
    escaleraA01.add(
      crearCajaPlanta(512.8, sy1, 521.2, sy2, 0.18, alto - 0.18, mat.estuco),
      crearCajaPlanta(512.8, sy1, 521.2, sy2, alto - 0.1, 0.12, caicoMat),
    );
  }
  {
    const [bx1, bz1] = aMundo(521.2, 579);
    const [, bz2] = aMundo(521.2, 588);
    escaleraA01.add(crearBarraEntre([bx1, 1.05, bz1], [bx1, 3.25, bz2], 0.06, mat.hierro));
  }
  grupo.add(escaleraA01);

  // ── D. Esquina suroeste en L + Entrada Lab. 4 + Jaula A/C (Fotos 1 y 2) ──
  for (const [px, py] of [
    [511, 618],
    [548, 618],
    [548, 635],
    [582, 635],
    [617, 635],
    [617, 606],
  ] as const) {
    const [wx, wz] = aMundo(px, py);
    grupo.add(crearBarraEntre([wx, 0.66, wz], [wx, h3, wz], 0.26, maderaOscuraMat));
  }
  for (const pisoY of [h1 - 0.05, h2 - 0.05]) {
    grupo.add(
      crearCajaPlanta(510.7, 588, 511.5, 618.2, pisoY, 0.2, maderaOscuraMat),
      crearCajaPlanta(511, 617.7, 548.2, 618.5, pisoY, 0.2, maderaOscuraMat),
      crearCajaPlanta(547.7, 618, 548.5, 635.2, pisoY, 0.2, maderaOscuraMat),
      crearCajaPlanta(547.8, 634.7, 617.2, 635.5, pisoY, 0.2, maderaOscuraMat),
      crearCajaPlanta(616.6, 577, 617.5, 635.2, pisoY, 0.2, maderaOscuraMat),
    );
  }

  // Ventanas altas con rejas en fachada oeste acortada (y <= 618) y cara sur retranqueada (y = 618)
  agregarVentanaReja(grupo, 'O', 511, 602, 611, h1 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'O', 511, 602, 611, h2 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  for (const [wx1, wx2] of [
    [517, 526],
    [531, 540],
  ] as const) {
    agregarVentanaReja(grupo, 'S', 618, wx1, wx2, h1 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
    agregarVentanaReja(grupo, 'S', 618, wx1, wx2, h2 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  }

  // Ventanas sur del ala saliente (y = 635), cara este completa (x = 617) y retorno (x = 548)
  for (const [wx1, wx2] of [
    [556, 566],
    [577, 587],
    [598, 608],
  ] as const) {
    agregarVentanaReja(grupo, 'S', 635, wx1, wx2, 0.9, 2.4, mat.vidrio, mat.hierro, maderaOscuraMat);
    agregarVentanaReja(grupo, 'S', 635, wx1, wx2, h1 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
    agregarVentanaReja(grupo, 'S', 635, wx1, wx2, h2 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  }
  for (const [wy1, wy2] of [
    [592, 602],
    [614, 624],
  ] as const) {
    agregarVentanaReja(grupo, 'E', 617, wy1, wy2, 0.9, 2.4, mat.vidrio, mat.hierro, maderaOscuraMat);
    agregarVentanaReja(grupo, 'E', 617, wy1, wy2, h1 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
    agregarVentanaReja(grupo, 'E', 617, wy1, wy2, h2 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  }
  agregarVentanaReja(grupo, 'O', 548, 621, 631, h1 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'O', 548, 621, 631, h2 + 0.85, 2.3, mat.vidrio, mat.hierro, maderaOscuraMat);

  // Puerta oscura de entrada al Laboratorio 4 en el retorno oeste (x = 548, y = 625..633, Fotos 1 y 2)
  const entradaLab4 = new THREE.Group();
  entradaLab4.name = 'entrada-lab-4';
  entradaLab4.add(
    crearCajaPlanta(547.4, 625, 548.6, 633, 0.66, 2.7, mat.hierro),
    crearCajaPlanta(541, 623, 548, 635, 0, 0.16, concretoMat),
  );
  grupo.add(entradaLab4);

  // Jaula metálica negra A/C + seto tupido pegados bajo la pared sur retranqueada (y = 618..628)
  const jaulaAC = new THREE.Group();
  jaulaAC.name = 'jaula-ac-lab4';
  const [jx1, jz1] = aMundo(515, 618.5);
  const [jx2, jz2] = aMundo(538, 628);
  for (const [cx, cz] of [
    [jx1, jz1],
    [jx2, jz1],
    [jx1, jz2],
    [jx2, jz2],
  ] as const) {
    jaulaAC.add(crearBarraEntre([cx, 0.08, cz], [cx, 2.55, cz], 0.07, mat.hierro));
  }
  jaulaAC.add(
    crearBarraEntre([jx1, 2.55, jz1], [jx2, 2.55, jz1], 0.07, mat.hierro),
    crearBarraEntre([jx1, 2.55, jz2], [jx2, 2.55, jz2], 0.07, mat.hierro),
    crearBarraEntre([jx1, 2.55, jz1], [jx1, 2.55, jz2], 0.07, mat.hierro),
    crearBarraEntre([jx2, 2.55, jz1], [jx2, 2.55, jz2], 0.07, mat.hierro),
    crearCajaPlanta(514, 626.5, 539, 631, 0.05, 1.5, setoMat),
  );
  const palmeraLab4 = crearArbolRealista(542, 623, 6.8, 'palmera', 171, matArbol);
  palmeraLab4.scale.set(0.78, 0.78, 0.78);
  grupo.add(jaulaAC, palmeraLab4);

  // ── E. Caminerías con franjas de caico, 2 faroles y caja azul frontal ────
  grupo.add(
    crearCajaPlanta(509, 561, 620, 577, 0, 0.048, concretoMat),
    crearCajaPlanta(509, 631, 550, 640, 0, 0.05, concretoMat),
    crearCajaPlanta(564, 639, 574, 645, 0, 0.68, mat.zocalo),
    crearArbustoLowPoly(530, 573, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(506, 642, 2.2, setoMat),
  );
  for (let y = 578; y <= 638; y += 15) {
    grupo.add(crearCajaPlanta(486, y, 509, y + 1.4, 0.01, 0.05, caicoMat));
  }
  for (let x = 514; x <= 612; x += 18) {
    grupo.add(crearCajaPlanta(x, 561, x + 1.4, 576, 0.01, 0.05, caicoMat));
  }
  for (let x = 512; x <= 546; x += 12) {
    grupo.add(crearCajaPlanta(x, 632, x + 1.3, 640, 0.01, 0.05, caicoMat));
  }

  agregarPosteFarol(grupo, 505, 637, 0.7, -0.45, mat.zocalo, farolMat, luzFarolMat);
  agregarPosteFarol(grupo, 505, 620, 0.75, 0, mat.zocalo, farolMat, luzFarolMat);

  return grupo;
}
