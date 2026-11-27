import * as THREE from 'three';

import { COLOR_CAICO, METROS_POR_PISO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearQuad3D,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
  crearTechoUnAguaMesh,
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
      crearCajaPlanta(a1, posFija - 0.5, a2, posFija + 0.5, zBase, alto, vidrioMat),
      crearCajaPlanta(a1 - 0.7, posFija - 0.65, a2 + 0.7, posFija + 0.65, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.55);
    const [wx2] = aMundo(a2, posFija + sign * 0.55);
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
      crearCajaPlanta(posFija - 0.5, a1, posFija + 0.5, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.65, a1 - 0.7, posFija + 0.65, a2 + 0.7, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.55, a1);
    const [, wz2] = aMundo(posFija + sign * 0.55, a2);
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

function crearTinajaBarro(x: number, y: number, yBase: number, escala: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);

  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.28 * escala, 8, 6), mat);
  cuerpo.scale.set(1, 1.15, 1);
  cuerpo.position.y = 0.28 * escala;
  cuerpo.castShadow = true;

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * escala, 0.14 * escala, 0.16 * escala, 8), mat);
  cuello.position.y = 0.6 * escala;
  cuello.castShadow = true;

  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * escala, 0.11 * escala, 0.06 * escala, 8), mat);
  boca.position.y = 0.69 * escala;

  g.add(cuerpo, cuello, boca);
  return g;
}

/**
 * Esculpe el complejo arquitectónico de:
 * - Biblioteca (1 piso, ventanal panorámico oeste, entrada central y ala norte del patio)
 * - Centro de Idiomas (ala sur de 1 piso cerrando la U del patio)
 * - Servicio Comunitario (porche cubierto al oeste con 2 accesos)
 * - Patio interno en U (jardinera central con trinitaria magenta y palmeras, escalón azul y tinajas)
 * - Uniradio (PB) + Rectorado (Piso 1) en bloque de 2 pisos con escalera exterior de caico al este
 *   y ventana de radio al norte.
 */
export function construirBibliotecaRectorado(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'biblioteca-rectorado-hito';

  const h1 = 3.75;
  const h2 = 2 * METROS_POR_PISO;

  const maderaOscuraMat = new THREE.MeshStandardMaterial({ color: '#2E221C', roughness: 0.78 });
  const cielorrasoMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.8 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#EFE9DC', roughness: 0.84 });
  const cespedPatioMat = new THREE.MeshStandardMaterial({ color: '#78BA5B', roughness: 0.88 });
  const setoOscuroMat = new THREE.MeshStandardMaterial({
    color: '#2E6A3A',
    roughness: 0.85,
    flatShading: true,
  });
  const trinitariaMat = new THREE.MeshStandardMaterial({
    color: '#D93B86',
    roughness: 0.72,
    flatShading: true,
  });
  const tinajaMat = new THREE.MeshStandardMaterial({
    color: '#B55638',
    roughness: 0.76,
    flatShading: true,
  });
  const relieveMat = new THREE.MeshStandardMaterial({
    color: '#C9A47B',
    roughness: 0.78,
    flatShading: true,
  });
  const barandaMat = new THREE.MeshStandardMaterial({
    color: '#B8C4D0',
    metalness: 0.45,
    roughness: 0.35,
  });
  const piedraMats = [
    new THREE.MeshStandardMaterial({ color: '#7D776D', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#989185', roughness: 0.86, flatShading: true }),
  ] as const;
  const alarmaMat = new THREE.MeshStandardMaterial({ color: '#D6453A', roughness: 0.6 });
  const senalMat = new THREE.MeshStandardMaterial({ color: '#7E8894', roughness: 0.6 });

  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };

  // ── A. Patio interno en U (380..456, 272..318, Fotos 1, 3 y 4) ────────
  const patio = new THREE.Group();
  patio.name = 'patio-biblioteca';
  patio.add(
    // Piso peatonal en U y terraza norte elevada con escalón azul UNIMAR + borde caico
    crearCajaPlanta(380, 272, 452, 318, 0.01, 0.06, concretoMat),
    crearCajaPlanta(380, 272, 434, 286, 0.06, 0.28, mat.zocalo),
    crearCajaPlanta(380, 272, 434, 286, 0.34, 0.06, concretoMat),
    crearCajaPlanta(380, 284.8, 434, 286.2, 0.35, 0.06, caicoMat),
    crearCajaPlanta(432.6, 272, 434, 286, 0.35, 0.06, caicoMat),
    // Juntas de caico en pisos del patio
    crearCajaPlanta(380, 306, 452, 307.4, 0.02, 0.06, caicoMat),
    crearCajaPlanta(433, 286, 434.4, 318, 0.02, 0.06, caicoMat),
    // Isleta central de césped + bordillo azul/caico
    crearCajaPlanta(394, 286, 432, 306, 0.02, 0.07, cespedPatioMat),
    // Tinaja en esquina del escalón norte (Fotos 1 y 3)
    crearTinajaBarro(433.5, 287.2, 0.07, 1.0, tinajaMat),
    // Frente sureste hacia caminería (Foto 4): montículo de piedras, cajetín azul y par de tinajas
    crearCajaPlanta(456.5, 306, 460.5, 310, 0.05, 0.28, mat.zocalo),
    crearTinajaBarro(455, 336, 0.06, 1.05, tinajaMat),
    crearTinajaBarro(456, 352, 0.06, 0.9, tinajaMat),
  );

  // Montículo de piedras en frente sureste del acceso (Foto 4)
  for (let i = 0; i < 4; i++) {
    patio.add(crearPiedraLowPoly(444 + i * 1.8, 305 + (i % 2) * 1.4, 1.5, 0.02, i + 12, piedraMats[i % 2]!));
  }

  // Arbusto de trinitaria magenta + 2 palmeras en isleta del patio (Foto 1)
  const trinitaria = crearArbustoLowPoly(420, 295, 3.6, setoOscuroMat);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rad = 0.45 + (i % 3) * 0.35;
    const flor = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), trinitariaMat);
    flor.position.set(Math.cos(ang) * rad, 0.72 + (i % 3) * 0.24, Math.sin(ang) * rad);
    trinitaria.add(flor);
  }
  patio.add(
    trinitaria,
    crearArbolRealista(402, 291, 6.8, 'palmera', 110, matArbol),
    crearArbolRealista(407, 298, 7.2, 'palmera', 111, matArbol),
    crearArbolRealista(454, 344, 6.5, 'palmera', 112, matArbol),
  );
  grupo.add(patio);

  // ── B. Centro de Idiomas — Ala sur de 1 piso (380..452, 318..361) ────
  const techoIdiomas = crearTechoDosAguasMesh(380, 318, 452, 361, h1 + 0.03, {
    eje: 'x',
    altura: 1.67,
    alero: { n: 2.2, s: 2.0, e: 2.2, o: 0 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: maderaOscuraMat,
  });
  techoIdiomas.name = 'techo-centro-idiomas';
  registrarTechoColonial(techoIdiomas);
  grupo.add(techoIdiomas);

  // Pares expuestos en alero norte de Idiomas mirando al patio y detalles fachada (Fotos 1, 3 y 4)
  {
    const [wx1] = aMundo(380, 318);
    const [wx2, wzN] = aMundo(452, 318);
    const [, wzAlero] = aMundo(452, 315.8);
    for (let i = 0; i < 9; i++) {
      const px = wx1 + 0.4 + (i / 8) * (wx2 - wx1 - 0.6);
      grupo.add(crearBarraEntre([px, h1 - 0.14, wzAlero], [px, h1 + 0.18, wzN], 0.08, maderaOscuraMat));
    }
    // Poste esquinero oscuro con tornapunta en (452, 318) y placa "VIA DE ESCAPE" (Foto 3)
    grupo.add(
      crearBarraEntre([wx2, 0.66, wzN], [wx2, h1, wzN], 0.22, maderaOscuraMat),
      crearBarraEntre([wx2, h1 - 0.85, wzN], [wx2, h1, wzAlero + 0.1], 0.12, maderaOscuraMat),
      crearCajaPlanta(449.2, 317.8, 451.4, 318.2, 2.2, 0.28, senalMat),
      // Puertas y ventanas en cara norte hacia el patio
      crearCajaPlanta(392, 317.4, 400, 318.5, 0.66, 2.2, maderaOscuraMat),
      crearCajaPlanta(438, 317.4, 447, 318.5, 0.66, 2.2, maderaOscuraMat),
      crearCajaPlanta(406, 317.5, 407.4, 318.2, 1.55, 0.55, alarmaMat),
      crearArbustoLowPoly(455, 323, 2.3, setoOscuroMat),
    );
  }
  agregarVentanaReja(grupo, 'N', 318, 412, 424, 1.05, 1.8, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'E', 452, 325, 336, 1.05, 1.85, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'E', 452, 343, 354, 1.05, 1.85, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'S', 361, 396, 408, 1.05, 1.8, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'S', 361, 424, 436, 1.05, 1.8, mat.vidrio, mat.hierro, maderaOscuraMat);

  // ── C. Biblioteca (1 piso, 272..380 + ala norte patio 380..412, 244..272) ─
  // Ala norte de 1 piso conectando Biblioteca con el bloque Rectorado/Uniradio
  grupo.add(
    crearCajaPlanta(380, 244, 412, 272, 0, 0.66, mat.zocalo),
    crearCajaPlanta(380, 244, 412, 272, 0.66, h1 - 0.66, mat.estuco),
    crearCajaPlanta(399, 271.4, 407, 272.5, 0.66, 2.25, maderaOscuraMat),
    crearCajaPlanta(379.4, 289, 380.6, 301, 0.66, 2.35, maderaOscuraMat),
    crearCajaPlanta(379.6, 305, 380.5, 313, 1.45, 0.9, mat.vidrio),
  );
  agregarVentanaReja(grupo, 'S', 272, 385, 394, 1.05, 1.8, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'N', 244, 388, 402, 1.1, 1.7, mat.vidrio, mat.hierro, maderaOscuraMat);

  // Cubierta unificada de Biblioteca (cuatro aguas principal + ala sur + ala norte patio)
  const techoBiblioteca = new THREE.Group();
  techoBiblioteca.name = 'techo-biblioteca';
  techoBiblioteca.add(
    crearTechoCuatroAguasMesh(272, 232, 380, 318, h1 + 0.03, {
      altura: 2.05,
      alero: { n: 2.0, s: 1.4, e: 2.2, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: maderaOscuraMat,
    }),
    crearTechoDosAguasMesh(272, 318, 380, 361, h1 + 0.03, {
      eje: 'x',
      altura: 1.75,
      alero: { n: 0, s: 2.0, e: 2.0, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: maderaOscuraMat,
    }),
    crearTechoDosAguasMesh(380, 244, 412, 272, h1 + 0.03, {
      eje: 'x',
      altura: 1.47,
      alero: { n: 1.4, s: 2.2, e: 0, o: 0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: maderaOscuraMat,
    }),
  );
  {
    const [ax1, azS] = aMundo(380, 272);
    const [ax2, azAlero] = aMundo(412, 274.2);
    for (let i = 0; i < 6; i++) {
      const px = ax1 + 0.3 + (i / 5) * (ax2 - ax1 - 0.6);
      techoBiblioteca.add(crearBarraEntre([px, h1 + 0.12, azS], [px, h1 - 0.14, azAlero], 0.08, maderaOscuraMat));
    }
  }
  registrarTechoColonial(techoBiblioteca);
  grupo.add(techoBiblioteca);

  // Ventanal panorámico trasero oeste de Biblioteca (Foto 2 izquierda)
  const ventanalBib = new THREE.Group();
  ventanalBib.name = 'ventanal-biblioteca';
  ventanalBib.add(
    crearCajaPlanta(264, 244, 272, 312, 0, 0.55, mat.zocalo),
    crearCajaPlanta(264, 244, 272, 312, 0.55, 0.8, mat.estuco),
    crearCajaPlanta(264.3, 244.4, 272.2, 311.6, 1.35, 2.18, mat.vidrio),
    crearTechoUnAguaMesh(264, 244, 272, 312, 3.55, 'O', {
      altura: 0.72,
      alero: { n: 1.0, s: 1.0, e: 0, o: 1.6 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: maderaOscuraMat,
    }),
  );
  for (let i = 0; i <= 6; i++) {
    const py = 244.5 + (i / 6) * (311.5 - 244.5);
    const [px, pz] = aMundo(264.2, py);
    ventanalBib.add(crearBarraEntre([px, 0.55, pz], [px, 3.55, pz], 0.12, maderaOscuraMat));
  }
  grupo.add(ventanalBib);

  // Palmeras y arbustos con borde de piedras frente al ventanal oeste (Foto 2)
  for (const [idx, py] of [252, 276, 300, 326].entries()) {
    grupo.add(
      crearArbolRealista(260, py, 7.2, 'palmera', 120 + idx, matArbol),
      crearArbustoLowPoly(262, py + 7, 2.0, mat.copaBrillante),
      crearPiedraLowPoly(257, py + 3, 1.5, 0.02, idx + 40, piedraMats[idx % 2]!),
    );
  }

  // ── D. Servicio Comunitario — Porche cubierto oeste (272..282, 318..361) ─
  const galeriaServ = new THREE.Group();
  galeriaServ.name = 'galeria-servicio-comunitario';
  galeriaServ.add(
    crearCajaPlanta(271, 318, 283, 361, 0, 0.16, concretoMat),
    crearCajaPlanta(272, 318, 273.5, 361, 3.46, 0.26, maderaOscuraMat),
    crearCajaPlanta(281.5, 330, 282.5, 338, 0.66, 2.25, maderaOscuraMat),
    crearCajaPlanta(281.5, 342, 282.5, 350, 0.66, 2.25, maderaOscuraMat),
    crearCajaPlanta(281.6, 321, 282.5, 327, 1.15, 1.65, mat.vidrio),
    crearCajaPlanta(281.3, 339.2, 282.6, 341.2, 1.65, 0.55, concretoMat),
  );
  for (const py of [321, 340, 359]) {
    const [wx, wz] = aMundo(272.7, py);
    galeriaServ.add(crearBarraEntre([wx, 0.16, wz], [wx, 3.55, wz], 0.2, maderaOscuraMat));
  }
  grupo.add(galeriaServ);

  // ── E. Bloque 2 pisos: Uniradio (PB) + Rectorado (Piso 1) (412..452, 232..272) ─
  const techoRectorado = new THREE.Group();
  techoRectorado.name = 'techo-rectorado-uniradio';
  techoRectorado.add(
    crearTechoCuatroAguasMesh(412, 232, 452, 272, h2 + 0.02, {
      altura: 2.15,
      alero: { n: 2.6, s: 2.6, e: 2.6, o: 2.6 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: maderaOscuraMat,
    }),
  );
  {
    const [rx1, rz1] = aMundo(412 - 2.6, 232 - 2.6);
    const [rx2, rz2] = aMundo(452 + 2.6, 272 + 2.6);
    const [wx1, wz1] = aMundo(412, 232);
    const [wx2, wz2] = aMundo(452, 272);
    // Cielorraso blanco bajo los aleros salientes y pares oscuros en las 4 caras (Foto 5)
    techoRectorado.add(
      crearQuad3D([rx1, h2 - 0.06, rz2], [rx1, h2 - 0.06, rz1], [rx2, h2 - 0.06, rz1], [rx2, h2 - 0.06, rz2], 2, 2, cielorrasoMat),
    );
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.5) / 7;
      const px = wx1 + t * (wx2 - wx1);
      const pz = wz1 + t * (wz2 - wz1);
      techoRectorado.add(
        crearBarraEntre([px, h2 - 0.1, wz1], [px, h2 - 0.1, rz1 + 0.05], 0.09, maderaOscuraMat),
        crearBarraEntre([px, h2 - 0.1, wz2], [px, h2 - 0.1, rz2 - 0.05], 0.09, maderaOscuraMat),
        crearBarraEntre([wx1, h2 - 0.1, pz], [rx1 + 0.05, h2 - 0.1, pz], 0.09, maderaOscuraMat),
        crearBarraEntre([wx2, h2 - 0.1, pz], [rx2 - 0.05, h2 - 0.1, pz], 0.09, maderaOscuraMat),
      );
    }
  }
  registrarTechoColonial(techoRectorado);
  grupo.add(techoRectorado);

  // Pilastras oscuras esquineras/centrales y vigas cortas de entrepiso (Fotos 3, 4 y 5)
  for (const [px, py] of [
    [412, 232],
    [452, 232],
    [412, 272],
    [452, 272],
    [432, 232],
    [432, 272],
  ] as const) {
    const [wx, wz] = aMundo(px, py);
    grupo.add(crearBarraEntre([wx, 0.66, wz], [wx, h2, wz], 0.22, maderaOscuraMat));
  }
  grupo.add(
    crearCajaPlanta(415, 231.5, 424, 232.3, 4.15, 0.22, maderaOscuraMat),
    crearCajaPlanta(438, 231.5, 447, 232.3, 4.15, 0.22, maderaOscuraMat),
    crearCajaPlanta(451.7, 238, 452.5, 246, 4.15, 0.22, maderaOscuraMat),
  );

  // Fachada sur (y = 272): relieves escultóricos, seto rectangular, rejas y acceso Uniradio (Fotos 3 y 4)
  for (const [rx, ryZ] of [
    [416, 2.8],
    [422, 3.0],
    [428, 2.7],
    [425, 1.8],
  ] as const) {
    grupo.add(crearCajaPlanta(rx, 271.7, rx + 2.2, 272.7, ryZ, 0.65, relieveMat));
  }
  grupo.add(
    crearCajaPlanta(413, 272.8, 441, 277.2, 0.04, 1.22, setoOscuroMat),
    crearCajaPlanta(414, 271.5, 419, 272.4, 7.15, 0.6, mat.vidrio),
    crearCajaPlanta(443, 271.4, 450, 272.5, 0.66, 2.75, maderaOscuraMat),
    crearCajaPlanta(443, 272, 452, 276, 0, 0.42, mat.zocalo),
    crearCajaPlanta(443, 272, 452, 274, 0.42, 0.24, mat.zocalo),
    crearCajaPlanta(451.2, 272, 452.4, 276.2, 0, 1.15, mat.estuco),
  );
  agregarVentanaReja(grupo, 'S', 272, 438, 446, 4.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'S', 272, 434, 441, 0.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);

  // Escalera exterior este hacia Rectorado (452..459.5, 233..268, Foto 5 izquierda)
  const escaleraRectorado = new THREE.Group();
  escaleraRectorado.name = 'escalera-rectorado';
  const peldanos = 14;
  for (let i = 0; i < peldanos; i++) {
    const sy1 = 233 + i * (27 / peldanos);
    const sy2 = sy1 + 27 / peldanos + 0.1;
    const alto = ((i + 1) / peldanos) * 4.2;
    escaleraRectorado.add(
      crearCajaPlanta(452, sy1, 459.2, sy2, 0, alto, mat.estuco),
      crearCajaPlanta(452, sy1, 459.2, sy2, alto - 0.12, 0.14, caicoMat),
      crearCajaPlanta(458.8, sy1, 459.7, sy2, alto, 0.68, mat.estuco),
    );
  }
  escaleraRectorado.add(
    // Descanso superior en y = 260..268 (h = 4.2) + murete blanco + puerta Rectorado + tejado
    crearCajaPlanta(452, 260, 459.5, 268, 0, 4.2, mat.estuco),
    crearCajaPlanta(452, 260, 459.5, 268, 4.1, 0.14, caicoMat),
    crearCajaPlanta(458.8, 260, 459.7, 268.2, 4.2, 0.72, mat.estuco),
    crearCajaPlanta(452, 267.4, 459.7, 268.2, 4.2, 0.72, mat.estuco),
    crearCajaPlanta(451.4, 261, 452.5, 267, 4.24, 2.55, maderaOscuraMat),
    crearTechoUnAguaMesh(452, 260, 459.5, 269, 7.05, 'E', {
      altura: 0.75,
      alero: { n: 0.8, s: 0.8, e: 1.0, o: 0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: maderaOscuraMat,
    }),
  );
  {
    const [bx1, bz1] = aMundo(452.5, 233);
    const [, bz2] = aMundo(452.5, 260);
    escaleraRectorado.add(crearBarraEntre([bx1, 0.9, bz1], [bx1, 5.05, bz2], 0.06, barandaMat));
  }
  const arbustoEscalera = crearArbustoLowPoly(457.5, 250, 3.2, setoOscuroMat);
  escaleraRectorado.add(arbustoEscalera);
  grupo.add(escaleraRectorado);

  agregarVentanaReja(grupo, 'E', 452, 238, 245, 4.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'E', 452, 249, 256, 4.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);

  // Fachada norte (y = 232): ventanas Piso 1 + ventana Uniradio en PB (Foto 5 derecha)
  agregarVentanaReja(grupo, 'N', 232, 419, 427, 4.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaReja(grupo, 'N', 232, 435, 443, 4.9, 2.5, mat.vidrio, mat.hierro, maderaOscuraMat);

  const ventanaUniradio = new THREE.Group();
  ventanaUniradio.name = 'ventana-uniradio';
  ventanaUniradio.add(
    crearCajaPlanta(417, 231.4, 428, 232.4, 1.35, 1.7, mat.vidrio),
    crearCajaPlanta(416.3, 231.2, 428.7, 232.5, 3.05, 0.14, maderaOscuraMat),
    crearCajaPlanta(420, 231.3, 425, 232.0, 3.35, 0.28, maderaOscuraMat),
    crearCajaPlanta(414, 224, 452, 225.5, 0.03, 0.06, mat.zocalo),
  );
  grupo.add(ventanaUniradio);

  return grupo;
}
