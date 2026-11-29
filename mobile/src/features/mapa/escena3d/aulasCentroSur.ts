import * as THREE from 'three';

import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearTechoCuatroAguasMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaAlta(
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
      crearCajaPlanta(a1 - 0.5, posFija - 0.65, a2 + 0.5, posFija + 0.65, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.55);
    const [wx2] = aMundo(a2, posFija + sign * 0.55);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.036, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.035, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.5, a1, posFija + 0.5, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.65, a1 - 0.5, posFija + 0.65, a2 + 0.5, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.55, a1);
    const [, wz2] = aMundo(posFija + sign * 0.55, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.036, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.035, rejaMat));
    }
  }
}

function agregarPuertaAula(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  a1: number,
  a2: number,
  maderaMat: THREE.Material,
  marcoMat: THREE.Material,
  vidrioMat: THREE.Material,
) {
  const esSurNorte = orientacion === 'N' || orientacion === 'S';
  if (esSurNorte) {
    grupo.add(
      crearCajaPlanta(a1, posFija - 0.58, a2, posFija + 0.58, 0.05, 2.75, maderaMat),
      crearCajaPlanta(a1 - 0.35, posFija - 0.66, a2 + 0.35, posFija + 0.66, 2.8, 0.14, marcoMat),
      crearCajaPlanta(a1 + 0.3, posFija - 0.55, a2 - 0.3, posFija + 0.55, 2.94, 0.26, vidrioMat),
    );
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.58, a1, posFija + 0.58, a2, 0.05, 2.75, maderaMat),
      crearCajaPlanta(posFija - 0.66, a1 - 0.35, posFija + 0.66, a2 + 0.35, 2.8, 0.14, marcoMat),
      crearCajaPlanta(posFija - 0.55, a1 + 0.3, posFija + 0.55, a2 - 0.3, 2.94, 0.26, vidrioMat),
    );
  }
}

function agregarPilastra(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  coord: number,
  hMuro: number,
  maderaMat: THREE.Material,
) {
  const halfW = 0.375;
  const relieve = 0.55;
  if (orientacion === 'N' || orientacion === 'S') {
    grupo.add(
      crearCajaPlanta(coord - halfW, posFija - relieve, coord + halfW, posFija + relieve, 0.66, hMuro - 0.66, maderaMat),
    );
  } else {
    grupo.add(
      crearCajaPlanta(posFija - relieve, coord - halfW, posFija + relieve, coord + halfW, 0.66, hMuro - 0.66, maderaMat),
    );
  }
}

function crearBancaSinEspaldar(
  x: number,
  y: number,
  yBase: number,
  rotY: number,
  tableroMat: THREE.Material,
  pataMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);
  g.rotation.y = rotY;

  for (const lz of [-0.1, 0.1]) {
    const liston = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.16), tableroMat);
    liston.position.set(0, 0.44, lz);
    liston.castShadow = true;
    liston.receiveShadow = true;
    g.add(liston);
  }
  for (const px of [-0.85, 0, 0.85]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.32), pataMat);
    pata.position.set(px, 0.21, 0);
    pata.castShadow = true;
    g.add(pata);
  }
  return g;
}

function crearGranArbolSombra(x: number, y: number, mat: MaterialesSector1): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0, wz);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 3.8, 7), mat.tronco);
  tronco.position.set(0, 1.9, 0);
  tronco.rotation.z = -0.1;
  tronco.castShadow = true;
  tronco.receiveShadow = true;
  g.add(tronco);

  // Dos ramas maestras abiertas hacia la plaza de sillas
  for (const [rx, rz, rotX, rotZ] of [
    [0.7, 0.75, 0.45, -0.45],
    [-0.55, 0.85, 0.5, 0.38],
  ] as const) {
    const rama = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.4, 6), mat.tronco);
    rama.position.set(rx, 4.1, rz);
    rama.rotation.set(rotX, 0, rotZ);
    rama.castShadow = true;
    g.add(rama);
  }

  // Gran copa ancha tipo paraguas que cubre de sombra toda la plaza de espera
  const lobulos: readonly [number, number, number, number, number, THREE.Material][] = [
    [0, 5.7, 0, 3.4, 1.8, mat.copaOscura],
    [2.2, 5.3, 1.8, 2.7, 1.4, mat.copaClara],
    [-1.8, 5.4, 2.0, 2.5, 1.35, mat.copaBrillante],
    [2.6, 5.1, -0.8, 2.3, 1.25, mat.copaOscura],
    [-2.4, 5.2, -1.0, 2.2, 1.25, mat.copaClara],
    [0.5, 5.0, 2.9, 2.5, 1.3, mat.copaOscura],
    [0.3, 6.4, 0.4, 2.5, 1.35, mat.copaClara],
    [-0.6, 4.9, -2.2, 2.1, 1.2, mat.copaOscura],
    [1.6, 5.9, 1.1, 2.0, 1.15, mat.copaBrillante],
  ];
  lobulos.forEach(([ox, oy, oz, rad, altY, m], idx) => {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), m);
    blob.position.set(ox, oy, oz);
    blob.scale.set(1.08, altY / rad, 1.05);
    blob.rotation.y = idx * 0.55;
    blob.castShadow = true;
    blob.receiveShadow = true;
    g.add(blob);
  });

  return g;
}

/**
 * Esculpe los dos bloques coloniales de 1 piso de las aulas A-05 a A-14,
 * el pasillo central con pérgola vegetal entre ambos y la plaza de espera
 * bajo el árbol grande frente a las aulas A-13 y A-12 (Fotos 1, 2 y 3).
 */
export function construirAulasCentroSur(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloquesAulasCentroSur';

  const hMuro = 3.65;

  const concretoMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const florBlancaMat = new THREE.MeshLambertMaterial({ color: '#F4F2EA' });
  const trinitariaMat = new THREE.MeshLambertMaterial({ color: '#C42D7A' });
  const bancaMat = new THREE.MeshLambertMaterial({ color: '#24272B' });
  const aceroPosteMat = new THREE.MeshLambertMaterial({ color: '#1F2327' });
  const farolFocoMat = new THREE.MeshLambertMaterial({ color: '#FFF7D6' });
  const ramaMarronMat = new THREE.MeshLambertMaterial({ color: '#6B4E32' });
  const ramaOscuraMat = new THREE.MeshLambertMaterial({ color: '#543B24' });
  const ramaClaraMat = new THREE.MeshLambertMaterial({ color: '#7D5D3D' });

  // =========================================================================
  // 1. BLOQUE NORTE A-13, A-14, A-12, A-11, A-10 (`404..508, 399..466`, 1 PISO)
  // =========================================================================
  const techoNorte = crearTechoCuatroAguasMesh(404, 399, 508, 466, hMuro + 0.03, {
    altura: 1.85,
    alero: { n: 2.2, s: 2.2, e: 2.2, o: 2.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialMadera: mat.madera,
  });
  techoNorte.name = 'techo-aulas-10-14';
  registrarTechoColonial(techoNorte);
  grupo.add(techoNorte);

  const fachadaNorte = new THREE.Group();
  fachadaNorte.name = 'fachada-aulas-10-14';

  // Viga perimetral oscura bajo el alero
  fachadaNorte.add(
    crearCajaPlanta(403.5, 398.5, 508.5, 399.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(403.5, 465.5, 508.5, 466.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(403.5, 398.5, 404.5, 466.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(507.5, 398.5, 508.5, 466.5, 3.5, 0.16, mat.madera),
  );

  // Oeste (x = 404): A-13 y A-12 (Foto 1)
  for (const py of [400, 413, 426, 441, 454, 465]) {
    agregarPilastra(fachadaNorte, 'O', 404, py, hMuro, mat.madera);
  }
  for (const [y1, y2] of [
    [403, 410],
    [416, 423],
    [444, 451],
    [457, 463],
  ] as const) {
    agregarVentanaAlta(fachadaNorte, 'O', 404, y1, y2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarPuertaAula(fachadaNorte, 'O', 404, 429, 434, mat.hierro, mat.madera, mat.vidrio);
  agregarPuertaAula(fachadaNorte, 'O', 404, 435.5, 440.5, mat.hierro, mat.madera, mat.vidrio);

  // Jardines frontales y acceso central frente a A-13 y A-12 (x = 391..404)
  fachadaNorte.add(
    crearCajaPlanta(394, 400, 404, 427, 0, 0.06, mat.copaClara),
    crearArbustoLowPoly(399, 412, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(398, 418, 1.8, mat.copaClara),
    crearArbolRealista(396.5, 423, 9.5, 'palmera', 120, mat),
    crearCajaPlanta(391, 427, 404, 442, 0, 0.055, concretoMat),
    crearCajaPlanta(395, 442, 404, 465, 0, 0.06, mat.copaClara),
    crearArbolRealista(396.5, 456, 9.5, 'palmera', 121, mat),
  );
  for (const py of [445, 450, 456, 462]) {
    fachadaNorte.add(crearArbustoLowPoly(398, py, 1.7, mat.copaOscura));
  }

  // Norte (y = 399): A-13 y A-14
  for (const px of [405, 422, 440, 460, 476, 492, 507]) {
    agregarPilastra(fachadaNorte, 'N', 399, px, hMuro, mat.madera);
  }
  agregarPuertaAula(fachadaNorte, 'N', 399, 465, 472, mat.hierro, mat.madera, mat.vidrio);
  for (const [x1, x2] of [
    [409, 418],
    [426, 435],
    [445, 455],
    [480, 489],
    [495, 504],
  ] as const) {
    agregarVentanaAlta(fachadaNorte, 'N', 399, x1, x2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // Sur (y = 466, pasillo interno): A-12, A-11 y A-10
  for (const px of [405, 422, 440, 453, 465, 483, 495, 507]) {
    agregarPilastra(fachadaNorte, 'S', 466, px, hMuro, mat.madera);
  }
  agregarPuertaAula(fachadaNorte, 'S', 466, 456, 462, mat.hierro, mat.madera, mat.vidrio);
  agregarPuertaAula(fachadaNorte, 'S', 466, 486, 492, mat.hierro, mat.madera, mat.vidrio);
  for (const [x1, x2] of [
    [409, 418],
    [426, 435],
    [443, 451],
    [469, 479],
    [497, 504],
  ] as const) {
    agregarVentanaAlta(fachadaNorte, 'S', 466, x1, x2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // Este (x = 508): A-14 y A-10
  for (const py of [400, 416, 432, 449, 465]) {
    agregarPilastra(fachadaNorte, 'E', 508, py, hMuro, mat.madera);
  }
  for (const [y1, y2] of [
    [404, 413],
    [420, 429],
    [436, 445],
    [453, 462],
  ] as const) {
    agregarVentanaAlta(fachadaNorte, 'E', 508, y1, y2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }
  grupo.add(fachadaNorte);

  // =========================================================================
  // 2. PASILLO ENTRE EDIFICIOS CON TECHO DE RAMAS MARRONES (`401..508, 466..482`)
  // =========================================================================
  const pasilloGrupo = new THREE.Group();
  pasilloGrupo.name = 'pasillo-aulas-centro';

  // Postes y vigas de la pérgola continua a lo largo de todo el pasillo (`x = 401..508, y = 467..481`)
  for (const px of [402, 418, 434, 450, 466, 482, 498, 507]) {
    for (const py of [467.5, 480.5]) {
      const [wx, wz] = aMundo(px, py);
      pasilloGrupo.add(crearBarraEntre([wx, 0, wz], [wx, 3.15, wz], 0.075, mat.madera, true));
    }
  }
  for (const py of [467.5, 480.5]) {
    const [wx1, wz] = aMundo(401, py);
    const [wx2] = aMundo(508, py);
    pasilloGrupo.add(crearBarraEntre([wx1, 3.15, wz], [wx2, 3.15, wz], 0.085, mat.madera));
  }
  for (let px = 402; px <= 504; px += 6) {
    const [wx, wz1] = aMundo(px, 467);
    const [, wz2] = aMundo(px, 481);
    pasilloGrupo.add(crearBarraEntre([wx, 3.22, wz1], [wx, 3.22, wz2], 0.065, mat.madera));
  }

  // Techo continuo de ramas y matas color marrón SOLO en el techo (>= 3.24 m, sin llegar al piso)
  pasilloGrupo.add(crearCajaPlanta(401, 467, 507.5, 481, 3.24, 0.22, ramaOscuraMat));

  const matsRama = [ramaMarronMat, ramaOscuraMat, ramaClaraMat] as const;
  let idxRama = 0;
  for (let px = 403; px <= 505; px += 6) {
    for (const [py, rad] of [
      [470, 0.85],
      [474, 0.92],
      [478, 0.85],
    ] as const) {
      const [wx, wz] = aMundo(px + (idxRama % 2 === 0 ? 0.6 : -0.5), py);
      const ramaMound = new THREE.Mesh(
        new THREE.IcosahedronGeometry(rad, 0),
        matsRama[idxRama % matsRama.length]!,
      );
      ramaMound.position.set(wx, 3.5 + (idxRama % 3) * 0.1, wz);
      ramaMound.scale.set(1.35, 0.42, 1.25);
      ramaMound.rotation.y = idxRama * 0.65;
      ramaMound.castShadow = true;
      ramaMound.receiveShadow = true;
      pasilloGrupo.add(ramaMound);
      idxRama++;
    }
  }

  // Franjas transversales de caico/ladrillo en la caminería frente a ambos bloques
  for (const py of [416, 434, 452, 474, 498, 524, 548]) {
    const xFin = py === 498 || py === 524 ? 398 : 403.5;
    pasilloGrupo.add(crearCajaPlanta(391.5, py - 0.5, xFin, py + 0.5, 0.05, 0.008, caicoMat));
  }
  grupo.add(pasilloGrupo);

  // =========================================================================
  // 3. BLOQUE SUR A-07, A-08, A-09, A-06 Y A-05 (`404..508, 482..560`, 1 PISO)
  // =========================================================================
  const techoSur = crearTechoCuatroAguasMesh(404, 482, 508, 560, hMuro + 0.03, {
    altura: 2.0,
    alero: { n: 2.2, s: 2.2, e: 2.2, o: 2.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialMadera: mat.madera,
  });
  techoSur.name = 'techo-aulas-05-09';
  registrarTechoColonial(techoSur);
  grupo.add(techoSur);

  const fachadaSur = new THREE.Group();
  fachadaSur.name = 'fachada-aulas-05-09';

  fachadaSur.add(
    crearCajaPlanta(403.5, 481.5, 508.5, 482.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(403.5, 559.5, 508.5, 560.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(403.5, 481.5, 404.5, 560.5, 3.5, 0.16, mat.madera),
    crearCajaPlanta(507.5, 481.5, 508.5, 560.5, 3.5, 0.16, mat.madera),
  );

  // Oeste (x = 404, frente al Cafetín — A-07 y A-06 con sus puertas pareadas pegadas en y = 534)
  for (const py of [483, 495.5, 507.5, 518.5, 527.5, 534.2, 541.2, 551, 559]) {
    agregarPilastra(fachadaSur, 'O', 404, py, hMuro, mat.madera);
  }
  for (const [y1, y2] of [
    [486, 493],
    [498, 505],
    [510, 516.5],
    [520, 526],
    [543, 549.5],
    [552.5, 558],
  ] as const) {
    agregarVentanaAlta(fachadaSur, 'O', 404, y1, y2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarPuertaAula(fachadaSur, 'O', 404, 528.5, 533.5, mat.hierro, mat.madera, mat.vidrio);
  agregarPuertaAula(fachadaSur, 'O', 404, 535, 540, mat.hierro, mat.madera, mat.vidrio);

  // Jardín frontal continuo frente a A-07 (x = 398..404, y = 482..527.5, área rosada)
  fachadaSur.add(
    crearCajaPlanta(398, 482, 404, 527.5, 0, 0.065, mat.copaClara),
    crearArbustoLowPoly(401, 490, 1.7, mat.copaClara),
    crearArbustoLowPoly(401.2, 490.5, 0.75, florBlancaMat),
    crearArbustoLowPoly(401, 502, 1.8, mat.copaOscura),
    crearArbustoLowPoly(401, 513, 1.8, mat.copaOscura),
    crearArbustoLowPoly(400.8, 523, 1.6, mat.copaBrillante),
    crearArbolRealista(400, 556, 9.5, 'palmera', 122, mat),
  );

  // Norte (y = 482, dentro del pasillo — A-07, A-08 y A-09)
  for (const px of [405, 422, 440, 452, 461, 471, 480, 489, 499, 507]) {
    agregarPilastra(fachadaSur, 'N', 482, px, hMuro, mat.madera);
  }
  agregarPuertaAula(fachadaSur, 'N', 482, 463, 469, mat.hierro, mat.madera, mat.vidrio);
  agregarPuertaAula(fachadaSur, 'N', 482, 491, 497, mat.hierro, mat.madera, mat.vidrio);
  for (const [x1, x2] of [
    [409, 418],
    [426, 435],
    [443, 450],
    [473, 478.5],
    [500.5, 505.5],
  ] as const) {
    agregarVentanaAlta(fachadaSur, 'N', 482, x1, x2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // Sur (y = 560, frente a Aula Extensión — A-06 y A-05 en planta baja)
  for (const px of [405, 422, 440, 456, 466, 482, 493, 507]) {
    agregarPilastra(fachadaSur, 'S', 560, px, hMuro, mat.madera);
  }
  agregarPuertaAula(fachadaSur, 'S', 560, 484, 491, mat.hierro, mat.madera, mat.vidrio);
  for (const [x1, x2] of [
    [409, 418],
    [426, 435],
    [443, 453],
    [469, 479],
    [496, 504],
  ] as const) {
    agregarVentanaAlta(fachadaSur, 'S', 560, x1, x2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // Este (x = 508): A-09 y A-05
  for (const py of [483, 502, 520, 540, 559]) {
    agregarPilastra(fachadaSur, 'E', 508, py, hMuro, mat.madera);
  }
  for (const [y1, y2] of [
    [487, 498],
    [506, 516],
    [525, 536],
    [544, 555],
  ] as const) {
    agregarVentanaAlta(fachadaSur, 'E', 508, y1, y2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }
  grupo.add(fachadaSur);

  // =========================================================================
  // 4. ESPACIO DE ESPERA FRENTE A A-13 Y A-12 (`356..391, 410..445`, FOTO 3)
  // =========================================================================
  const plazaEsperaGrupo = new THREE.Group();
  plazaEsperaGrupo.name = 'plaza-espera-a12-13';
  const rejillaMat = new THREE.MeshLambertMaterial({ color: '#A6B0B9' });

  plazaEsperaGrupo.add(
    crearCajaPlanta(356, 410, 391, 445, 0.042, 0.014, gravillaMat),
    crearCajaPlanta(344, 445, 391, 522, 0, 0.045, gravillaMat),
    crearBancaSinEspaldar(375, 437, 0.056, 0.06, bancaMat, aceroPosteMat),
    crearBancaSinEspaldar(366, 428, 0.056, Math.PI / 2 - 0.08, bancaMat, aceroPosteMat),
    crearBancaSinEspaldar(375, 419, 0.056, -0.1, bancaMat, aceroPosteMat),
    crearCajaPlanta(382, 435, 384, 437, 0.05, 0.44, mat.zocalo),
    crearCajaPlanta(382, 461, 384, 463, 0.05, 0.44, mat.zocalo),
    crearGranArbolSombra(363, 411, mat),
    crearArbustoLowPoly(366, 413, 2.3, mat.copaOscura),
    crearArbustoLowPoly(358, 434, 2.4, trinitariaMat),
    crearArbustoLowPoly(377, 452, 1.9, mat.copaOscura),
    crearArbustoLowPoly(349, 512, 2.5, mat.copaOscura),
    // Seto verde continuo frente a A-13 y A-12 y esquina delantera con rejilla
    crearCajaPlanta(398, 406, 404, 464, 0, 0.055, mat.copaClara),
    crearCajaPlanta(396, 390, 404, 404, 0.045, 0.011, mat.copaClara),
    crearCajaPlanta(397.5, 395, 400.5, 398.5, 0.056, 0.016, rejillaMat),
  );
  for (const sy of [410, 419, 428, 437, 446, 455, 462]) {
    plazaEsperaGrupo.add(crearArbustoLowPoly(400.5, sy, 1.55, mat.copaBrillante));
  }
  for (const jy of [412, 434, 456, 478, 500, 518]) {
    plazaEsperaGrupo.add(crearCajaPlanta(391, jy - 0.35, 398, jy + 0.35, 0.05, 0.01, caicoMat));
  }
  for (const fy of [436, 462]) {
    const [wxFarE, wzFarE] = aMundo(383, fy);
    const lampEspera = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.13, 7), farolFocoMat);
    lampEspera.position.set(wxFarE, 3.3, wzFarE + 0.28);
    plazaEsperaGrupo.add(
      crearBarraEntre([wxFarE, 0.49, wzFarE], [wxFarE, 3.35, wzFarE], 0.065, aceroPosteMat, true),
      crearBarraEntre([wxFarE, 3.32, wzFarE], [wxFarE, 3.42, wzFarE + 0.28], 0.035, aceroPosteMat),
      lampEspera,
    );
  }
  grupo.add(plazaEsperaGrupo);

  return grupo;
}
