import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearQuad3D,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaColonial(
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
      crearCajaPlanta(a1, posFija - 0.52, a2, posFija + 0.52, zBase, alto, vidrioMat),
      crearCajaPlanta(a1 - 0.7, posFija - 0.72, a2 + 0.7, posFija + 0.72, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.58);
    const [wx2] = aMundo(a2, posFija + sign * 0.58);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.032, rejaMat));
    }
    for (const frac of [0.25, 0.52, 0.78]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.03, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.52, a1, posFija + 0.52, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.72, a1 - 0.7, posFija + 0.72, a2 + 0.7, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.58, a1);
    const [, wz2] = aMundo(posFija + sign * 0.58, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.032, rejaMat));
    }
    for (const frac of [0.25, 0.52, 0.78]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.03, rejaMat));
    }
  }
}

function agregarPilastraAltura(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  coord: number,
  yIni: number,
  yFin: number,
  maderaMat: THREE.Material,
) {
  const halfW = 0.375;
  const relieve = 0.55;
  const alto = yFin - yIni;
  if (orientacion === 'N' || orientacion === 'S') {
    grupo.add(
      crearCajaPlanta(coord - halfW, posFija - relieve, coord + halfW, posFija + relieve, yIni, alto, maderaMat),
    );
  } else {
    grupo.add(
      crearCajaPlanta(posFija - relieve, coord - halfW, posFija + relieve, coord + halfW, yIni, alto, maderaMat),
    );
  }
}

function crearJaulaAC(
  x: number,
  y: number,
  hierroMat: THREE.Material,
  acMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0, wz);

  const unidad = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.58, 0.55), acMat);
  unidad.position.y = 0.34;
  unidad.castShadow = true;
  unidad.receiveShadow = true;
  g.add(unidad);

  const hx = 0.52;
  const hz = 0.36;
  const topY = 0.76;
  for (const [px, pz] of [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ] as const) {
    g.add(crearBarraEntre([px, 0.02, pz], [px, topY, pz], 0.025, hierroMat));
  }
  g.add(
    crearBarraEntre([-hx, topY, -hz], [hx, topY, -hz], 0.022, hierroMat),
    crearBarraEntre([hx, topY, -hz], [hx, topY, hz], 0.022, hierroMat),
    crearBarraEntre([hx, topY, hz], [-hx, topY, hz], 0.022, hierroMat),
    crearBarraEntre([-hx, topY, hz], [-hx, topY, -hz], 0.022, hierroMat),
  );
  return g;
}

/**
 * Esculpe el pabellón colonial de Laboratorios 3, 5 y 6 y Aulas 27, 28 y 29 (`274..390, 124..212`):
 * - `techo-labs-356`: cubierta a dos aguas de 1 piso con alero frontal continuo sobre puntales
 *   inclinados (Fotos 1 y 3) y volumen superior de 2 pisos para Lab. 5/6 con cubierta a cuatro
 *   aguas, sofito blanco, cabrios y pies de amigo (Foto 3).
 * - `fachada-labs-356`: pasillo sur con accesos de A-28, Lab. 5 y A-27; lado este con ventanas,
 *   jaula de A/C y acceso a Lab. 3 (Foto 2); lado oeste hacia el cafetín con puerta del Aula 29
 *   en la esquina noroeste y 3 ventanas; y lado posterior norte solo con ventanas.
 * - `entorno-labs-356`: pasillo lateral con franjas de caico, rampa frontal de A-28, accesos,
 *   borde de piedras, rejilla de drenaje y vegetación.
 */
export function construirBloqueLabs356(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueLabs356';

  const concretoClaroMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F0ECE3', side: THREE.DoubleSide });
  const tierraMat = new THREE.MeshLambertMaterial({ color: '#A6835D' });
  const cespedMat = new THREE.MeshLambertMaterial({ color: '#6E9450' });
  const piedraMat = new THREE.MeshLambertMaterial({ color: '#6E665D' });
  const rejillaGrisMat = new THREE.MeshLambertMaterial({ color: '#8A929A' });
  const cajaAzulMat = new THREE.MeshLambertMaterial({ color: '#3A6E82' });
  const acGrisMat = new THREE.MeshLambertMaterial({ color: '#9DA5AD' });
  const placaOscuraMat = new THREE.MeshLambertMaterial({ color: '#202428' });
  const blancoLuminariaMat = new THREE.MeshLambertMaterial({ color: '#F5F4EE' });

  // =========================================================================
  // 1. TECHOS (`techo-labs-356`)
  // =========================================================================
  const techoGrupo = new THREE.Group();
  techoGrupo.name = 'techo-labs-356';

  techoGrupo.add(
    crearTechoDosAguasMesh(274, 124, 390, 212, 3.65, {
      eje: 'x',
      altura: 1.95,
      alero: { n: 2.2, s: 0, e: 2.4, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );

  // Alero frontal sur continuo (`271.8..392.4, 212..217.5`)
  const [axO, azN] = aMundo(271.8, 212);
  const [axE, azS] = aMundo(392.4, 217.5);
  techoGrupo.add(
    crearQuad3D([axO, 3.65, azN], [axE, 3.65, azN], [axE, 3.12, azS], [axO, 3.12, azS], 2.8, 2.2, mat.tejaHito),
    crearQuad3D([axO, 3.6, azN], [axE, 3.6, azN], [axE, 3.07, azS], [axO, 3.07, azS], 2.0, 1.5, sofitoBlancoMat),
    crearBarraEntre([axO, 3.05, azS], [axE, 3.05, azS], 0.14, mat.madera),
  );
  for (let i = 0; i < 18; i++) {
    const cx = 276 + (i / 17) * 112;
    const [wx] = aMundo(cx, 212);
    techoGrupo.add(crearBarraEntre([wx, 3.55, azN], [wx, 3.02, azS], 0.04, mat.madera));
  }

  // Techo 2do piso de Lab. 5/6 (`310..352, 168..212`)
  techoGrupo.add(
    crearTechoCuatroAguasMesh(310, 168, 352, 212, 6.95, {
      altura: 1.65,
      alero: { n: 2.8, s: 3.2, e: 2.8, o: 3.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
  );

  // Sofito blanco perimetral bajo alero 2do piso (`306.8..354.8, 165.2..215.2`)
  const [soxO, sozN] = aMundo(306.8, 165.2);
  const [soxE, sozS] = aMundo(354.8, 215.2);
  const [sixO, sizN] = aMundo(310, 168);
  const [sixE, sizS] = aMundo(352, 212);
  techoGrupo.add(
    crearQuad3D([soxO, 6.9, sizS], [soxE, 6.9, sizS], [soxE, 6.9, sozS], [soxO, 6.9, sozS], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([soxO, 6.9, sozN], [soxE, 6.9, sozN], [soxE, 6.9, sizN], [soxO, 6.9, sizN], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([soxO, 6.9, sizN], [sixO, 6.9, sizN], [sixO, 6.9, sizS], [soxO, 6.9, sizS], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([sixE, 6.9, sizN], [soxE, 6.9, sizN], [soxE, 6.9, sizS], [sixE, 6.9, sizS], 2.0, 1.5, sofitoBlancoMat),
  );

  // Cabrios oscuros bajo los aleros del 2do piso
  for (let i = 0; i < 7; i++) {
    const cx = 311 + (i / 6) * 40;
    const [wx] = aMundo(cx, 212);
    techoGrupo.add(crearBarraEntre([wx, 6.86, sizS], [wx, 6.86, sozS], 0.04, mat.madera));

    const cy = 169 + (i / 6) * 42;
    const [, wz] = aMundo(310, cy);
    techoGrupo.add(
      crearBarraEntre([soxO, 6.86, wz], [sixO, 6.86, wz], 0.04, mat.madera),
      crearBarraEntre([sixE, 6.86, wz], [soxE, 6.86, wz], 0.04, mat.madera),
    );
  }

  // 4 pies de amigo diagonales en esquinas del alero 2do piso
  for (const [pxWall, pyWall, pxAl, pyAl] of [
    [310.6, 211.6, 307.6, 214.4],
    [351.4, 211.6, 354.0, 214.4],
    [310.6, 168.4, 307.6, 165.8],
    [351.4, 168.4, 354.0, 165.8],
  ] as const) {
    const [w1x, w1z] = aMundo(pxWall, pyWall);
    const [w2x, w2z] = aMundo(pxAl, pyAl);
    techoGrupo.add(crearBarraEntre([w1x, 6.25, w1z], [w2x, 6.88, w2z], 0.055, mat.madera));
  }

  registrarTechoColonial(techoGrupo);
  grupo.add(techoGrupo);

  // =========================================================================
  // 2. FACHADAS (`fachada-labs-356`)
  // =========================================================================
  const fachada = new THREE.Group();
  fachada.name = 'fachada-labs-356';

  // --- Frente Sur PB (`y = 212`, Fotos 1 y 3) ---
  const [, wzWallS] = aMundo(300, 212.5);
  const [, wzEaveS] = aMundo(300, 216.9);
  for (const pxPuntal of [276, 290, 304, 316, 333, 349, 356, 369, 384, 389.5]) {
    const [wx] = aMundo(pxPuntal, 212);
    fachada.add(crearBarraEntre([wx, 0.22, wzWallS], [wx, 3.08, wzEaveS], 0.065, mat.madera));
  }

  // A-28 (`274..310`)
  agregarPilastraAltura(fachada, 'S', 212, 275, 0.66, 3.65, mat.madera);
  agregarPilastraAltura(fachada, 'S', 212, 309.5, 0.66, 3.65, mat.madera);
  agregarVentanaColonial(fachada, 'S', 212, 278, 287, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  fachada.add(
    crearCajaPlanta(294, 211.5, 301, 212.5, 0.14, 2.58, mat.hierro),
    crearCajaPlanta(293.2, 211.3, 301.8, 212.7, 2.72, 0.14, mat.madera),
    crearCajaPlanta(296.5, 212.1, 298.5, 212.7, 2.88, 0.24, placaOscuraMat),
  );

  // Lab. 5/6 PB (`310..352`)
  fachada.add(
    crearCajaPlanta(323, 211.5, 330, 212.5, 0.14, 2.58, mat.hierro),
    crearCajaPlanta(322.2, 211.3, 330.8, 212.7, 2.72, 0.14, mat.madera),
  );
  agregarVentanaColonial(fachada, 'S', 212, 337, 346, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  agregarPilastraAltura(fachada, 'S', 212, 351.5, 0.66, 3.65, mat.madera);

  // A-27 (`352..390`)
  fachada.add(
    crearCajaPlanta(358, 211.5, 365, 212.5, 0.14, 2.58, mat.hierro),
    crearCajaPlanta(357.2, 211.3, 365.8, 212.7, 2.72, 0.14, mat.madera),
    crearCajaPlanta(382.5, 212.1, 384.2, 212.7, 2.3, 0.42, cajaAzulMat),
  );
  agregarVentanaColonial(fachada, 'S', 212, 373, 381, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  agregarPilastraAltura(fachada, 'S', 212, 389.5, 0.66, 3.65, mat.madera);

  // Lab. 5/6 2do piso (`310..352, 168..212, z = 3.65..6.95`)
  for (const px of [310.8, 331, 351.2]) {
    agregarPilastraAltura(fachada, 'S', 212, px, 3.65, 6.95, mat.madera);
    agregarPilastraAltura(fachada, 'N', 168, px, 5.6, 6.95, mat.madera);
  }
  for (const [vx1, vx2] of [
    [317, 325],
    [336, 344],
  ] as const) {
    agregarVentanaColonial(fachada, 'S', 212, vx1, vx2, 4.55, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const [vx1, vx2] of [
    [317, 326],
    [336, 345],
  ] as const) {
    agregarVentanaColonial(fachada, 'N', 168, vx1, vx2, 5.75, 0.85, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const py of [169, 190, 211]) {
    agregarPilastraAltura(fachada, 'O', 310, py, 5.1, 6.95, mat.madera);
    agregarPilastraAltura(fachada, 'E', 352, py, 5.1, 6.95, mat.madera);
  }
  for (const [vy1, vy2] of [
    [175, 186],
    [194, 205],
  ] as const) {
    agregarVentanaColonial(fachada, 'O', 310, vy1, vy2, 5.55, 1.0, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaColonial(fachada, 'E', 352, vy1, vy2, 5.55, 1.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Fachada Este (`x = 390`, Fotos 1 y 2) ---
  for (const [py, yTop] of [
    [210.5, 3.65],
    [196, 4.2],
    [167, 5.45],
    [142, 4.45],
    [125.5, 3.65],
  ] as const) {
    agregarPilastraAltura(fachada, 'E', 390, py, 0.66, yTop, mat.madera);
  }
  for (const [vy1, vy2] of [
    [199, 208],
    [182, 191],
    [168, 176],
    [150, 158],
  ] as const) {
    agregarVentanaColonial(fachada, 'E', 390, vy1, vy2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }
  fachada.add(
    // Puerta de Lab. 3 al extremo norte (`y = 132..140`)
    crearCajaPlanta(389.5, 132, 390.5, 140, 0.08, 2.67, mat.hierro),
    crearCajaPlanta(389.3, 131.2, 390.7, 140.8, 2.75, 0.14, mat.madera),
    crearCajaPlanta(390.1, 134.8, 390.7, 137.2, 2.92, 0.26, placaOscuraMat),
    // Reflector, luminaria bajo hastial y jaula de A/C sobre losa
    crearCajaPlanta(390.1, 202.8, 390.8, 204.2, 3.15, 0.3, placaOscuraMat),
    crearCajaPlanta(390.1, 165.4, 390.8, 166.6, 4.65, 0.25, blancoLuminariaMat),
    crearCajaPlanta(390, 184, 393.5, 189, 0.05, 0.1, concretoClaroMat),
    crearJaulaAC(392.2, 186.5, mat.hierro, acGrisMat),
  );

  // --- Fachada Oeste (`x = 274`, lado cafetín: puerta de Aula 29 al noroeste y 3 ventanas) ---
  for (const [py, yTop] of [
    [125.5, 3.65],
    [146, 4.6],
    [167, 5.45],
    [190, 4.5],
    [210.5, 3.65],
  ] as const) {
    agregarPilastraAltura(fachada, 'O', 274, py, 0.66, yTop, mat.madera);
  }
  fachada.add(
    crearCajaPlanta(273.5, 132, 274.5, 140, 0.08, 2.64, mat.hierro),
    crearCajaPlanta(273.3, 131.2, 274.7, 140.8, 2.72, 0.14, mat.madera),
    crearCajaPlanta(266, 131, 274, 141, 0, 0.08, concretoClaroMat),
  );
  for (const [vy1, vy2] of [
    [151, 160],
    [175, 184],
    [194, 203],
  ] as const) {
    agregarVentanaColonial(fachada, 'O', 274, vy1, vy2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Fachada Norte (`y = 124`, lado posterior: solo ventanas) ---
  for (const px of [275.5, 294, 314, 333, 359, 388.5]) {
    agregarPilastraAltura(fachada, 'N', 124, px, 0.66, 3.65, mat.madera);
  }
  for (const [vx1, vx2] of [
    [280, 290],
    [299, 309],
    [318, 328],
    [341, 351],
    [366, 376],
  ] as const) {
    agregarVentanaColonial(fachada, 'N', 124, vx1, vx2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  grupo.add(fachada);

  // =========================================================================
  // 3. ENTORNO, CAMINERÍAS Y VEGETACIÓN (`entorno-labs-356`)
  // =========================================================================
  const entorno = new THREE.Group();
  entorno.name = 'entorno-labs-356';

  // Pasillo este con franjas de caico (Foto 2) + franja verde + vegetación lateral
  entorno.add(
    crearCajaPlanta(396, 122, 406, 216, 0.05, 0.015, concretoClaroMat),
    crearCajaPlanta(390, 124, 396, 212, 0.05, 0.02, cespedMat),
  );
  for (let cy = 126; cy <= 210; cy += 7) {
    entorno.add(crearCajaPlanta(396, cy - 0.35, 406, cy + 0.35, 0.065, 0.01, caicoMat));
  }
  entorno.add(
    crearArbolRealista(393.5, 194, 8.5, 'frondoso', 160, mat),
    crearArbustoLowPoly(392.5, 142, 1.8, mat.copaBrillante),
    crearArbustoLowPoly(392.5, 130, 1.6, mat.copaClara),
  );

  // Esquina sureste (`366..396, 212..220`): tierra, borde de piedras, rejilla y árboles (Foto 1)
  entorno.add(
    crearCajaPlanta(366, 212, 396, 220, 0.05, 0.025, tierraMat),
    crearCajaPlanta(391, 218, 395, 221, 0.05, 0.02, concretoClaroMat),
    crearCajaPlanta(391.8, 218.5, 394.2, 220.5, 0.07, 0.015, rejillaGrisMat),
    crearArbolRealista(389.5, 216, 8.0, 'frondoso', 161, mat),
    crearArbustoLowPoly(386, 215, 1.5, mat.copaClara),
  );
  for (const [px, py, rad, seed] of [
    [368, 219.5, 0.9, 41],
    [373, 219.8, 0.95, 42],
    [378, 219.4, 0.85, 43],
    [383, 219.8, 0.95, 44],
    [388, 219.5, 0.9, 45],
    [393, 217.2, 0.85, 46],
  ] as const) {
    entorno.add(crearPiedraLowPoly(px, py, rad, 0.05, seed, piedraMat));
  }

  // Frente sur (`274..366, 212..220`): césped, accesos con caico y arbustos (Foto 3)
  entorno.add(
    crearCajaPlanta(274, 212, 366, 220, 0.05, 0.025, cespedMat),
    // Rampa A-28
    crearCajaPlanta(292, 212, 303, 223, 0.05, 0.06, concretoClaroMat),
    // Accesos Lab. 5 y A-27
    crearCajaPlanta(321, 212, 332, 222, 0.05, 0.05, concretoClaroMat),
    crearCajaPlanta(356, 212, 367, 222, 0.05, 0.05, concretoClaroMat),
  );
  for (const cy of [214.5, 218, 221.5]) {
    entorno.add(crearCajaPlanta(292, cy - 0.32, 303, cy + 0.32, 0.11, 0.01, caicoMat));
  }
  for (const cy of [215, 219.5]) {
    entorno.add(
      crearCajaPlanta(321, cy - 0.32, 332, cy + 0.32, 0.1, 0.01, caicoMat),
      crearCajaPlanta(356, cy - 0.32, 367, cy + 0.32, 0.1, 0.01, caicoMat),
    );
  }
  for (const ax of [313, 338, 346, 372]) {
    entorno.add(crearArbustoLowPoly(ax, 217, 1.9, mat.copaBrillante));
  }
  entorno.add(crearArbolRealista(310, 219, 5.0, 'palmera', 162, mat));

  grupo.add(entorno);
  return grupo;
}
