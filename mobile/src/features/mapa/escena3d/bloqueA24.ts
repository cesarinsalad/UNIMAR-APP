import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearQuad3D,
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

function agregarPilastra(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  coord: number,
  hMuro: number,
  maderaMat: THREE.Material,
  yIni = 0.66,
) {
  const halfW = 0.375;
  const relieve = 0.55;
  const alto = hMuro - yIni;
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

function crearAgave(x: number, y: number, hojaMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0.02, wz);

  const hojas = 8;
  for (let i = 0; i < hojas; i++) {
    const ang = (i / hojas) * Math.PI * 2;
    const largo = i % 2 === 0 ? 0.92 : 0.72;
    const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.11, largo, 4), hojaMat);
    const pivote = new THREE.Group();
    pivote.rotation.y = ang;
    hoja.position.set(0, largo * 0.36, largo * 0.34);
    hoja.rotation.x = i % 2 === 0 ? 0.78 : 0.52;
    hoja.castShadow = true;
    hoja.receiveShadow = true;
    pivote.add(hoja);
    g.add(pivote);
  }
  return g;
}

/**
 * Construye el pabellón colonial en U continua de las aulas A-24, A-25 y A-26 (`411..566, 117..212`):
 * - `techo-bloque-a24`: dos aguas norte-sur en los extremos alargados (A-24 y A-26) con hastiales
 *   hacia el sur, unidos atrás sin intervalo por el techo de A-25 (`117..167`) con cuñas de encuentro
 *   y porche frontal techado (`167..179`) con sofito blanco y cabrios oscuros.
 * - `fachada-bloque-a24`: ventanas enrejadas con dinteles oscuros, pilastras verticales, suelo azul
 *   del porche (`167..179`) donde abren las puertas de A-24, A-25 y A-26 bajo el tejado continuo,
 *   y cartel amarillo junto a la puerta de A-25.
 * - `patio-a24-26`: caminerías de concreto con franjas de caico, palma areca frondosa, macetero
 *   con piedras, agave y rejilla de drenaje.
 */
export function construirBloqueA24(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueA24A25A26';

  const concretoClaroMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const escalonTurquesaMat = new THREE.MeshLambertMaterial({ color: '#3C849A' });
  const placaAmarillaMat = new THREE.MeshLambertMaterial({ color: '#E8C23A' });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F0ECE3', side: THREE.DoubleSide });
  const rejillaGrisMat = new THREE.MeshLambertMaterial({ color: '#8A929A' });
  const macetaBarroMat = new THREE.MeshLambertMaterial({ color: '#A35A3C' });
  const piedraMat = new THREE.MeshLambertMaterial({ color: '#6E665D' });

  // =========================================================================
  // 1. TECHOS EN U CONTINUA (`techo-bloque-a24`)
  // =========================================================================
  const techoGrupo = new THREE.Group();
  techoGrupo.name = 'techo-bloque-a24';
  techoGrupo.add(
    crearTechoDosAguasMesh(411, 117, 458, 212, 3.68, {
      eje: 'y',
      altura: 1.85,
      alero: { n: 2.0, s: 2.2, e: 1.6, o: 2.0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    crearTechoDosAguasMesh(519, 117, 566, 212, 3.68, {
      eje: 'y',
      altura: 1.85,
      alero: { n: 2.0, s: 2.2, e: 2.0, o: 1.6 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    crearTechoDosAguasMesh(456, 117, 521, 167, 3.68, {
      eje: 'x',
      altura: 1.0,
      alero: { n: 2.0, s: 0, e: 0, o: 0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );

  // Cuñas de encuentro (limahoyas) estrictamente dentro de `y = 117.5..166.5`
  const hN = 3.68 + ((117.5 - 115) / 26) * 1.0;
  const hS = 3.68 + ((167 - 166.5) / 26) * 1.0;
  const hTop = 4.68;
  const [, wzLimN] = aMundo(456, 117.5);
  const [, wzLimMid] = aMundo(456, 141);
  const [, wzLimS] = aMundo(456, 166.5);

  for (const [xIni, xFin, xCumIni, xCumFin] of [
    [445, 456, 446, 456],
    [521, 532, 521, 531],
  ] as const) {
    const [wx1] = aMundo(xIni, 141);
    const [wx2] = aMundo(xFin, 141);
    const [wcx1] = aMundo(xCumIni, 141);
    const [wcx2] = aMundo(xCumFin, 141);
    techoGrupo.add(
      crearQuad3D([wx1, hN, wzLimN], [wx2, hN, wzLimN], [wx2, hTop, wzLimMid], [wx1, hTop, wzLimMid], 2.8, 2.2, mat.tejaHito),
      crearQuad3D([wx2, hS, wzLimS], [wx1, hS, wzLimS], [wx1, hTop, wzLimMid], [wx2, hTop, wzLimMid], 2.8, 2.2, mat.tejaHito),
      crearBarraEntre([wcx1, 4.74, wzLimMid], [wcx2, 4.74, wzLimMid], 0.28, mat.tejaCumbrera),
    );
  }

  // Faldón continuo del porche frontal de A-25 (`457.5..519.5, 167..179`)
  const [pxT1, pzTN] = aMundo(457.5, 167);
  const [pxT2, pzTS] = aMundo(519.5, 179);
  const [sx1, szN] = aMundo(458, 167);
  const [sx2, szS] = aMundo(519, 179);
  techoGrupo.add(
    crearQuad3D([pxT1, 3.68, pzTN], [pxT2, 3.68, pzTN], [pxT2, 3.16, pzTS], [pxT1, 3.16, pzTS], 2.8, 2.2, mat.tejaHito),
    crearBarraEntre([sx1, 3.1, szS], [sx2, 3.1, szS], 0.16, mat.madera),
    crearQuad3D([sx1, 3.64, szN], [sx2, 3.64, szN], [sx2, 3.12, szS], [sx1, 3.12, szS], 2.0, 1.5, sofitoBlancoMat),
  );
  for (let i = 0; i < 7; i++) {
    const cx = 461 + (i / 6) * 55;
    const [wx, wz1] = aMundo(cx, 167);
    const [, wz2] = aMundo(cx, 179);
    techoGrupo.add(crearBarraEntre([wx, 3.58, wz1], [wx, 3.06, wz2], 0.045, mat.madera));
  }

  registrarTechoColonial(techoGrupo);
  grupo.add(techoGrupo);

  // =========================================================================
  // 2. FACHADAS, VENTANAS, PUERTAS BAJO EL TEJADO Y PILASTRAS (`fachada-bloque-a24`)
  // =========================================================================
  const fachada = new THREE.Group();
  fachada.name = 'fachada-bloque-a24';

  // --- Ala oeste A-24 (`411..458, 117..212`) ---
  agregarPilastra(fachada, 'S', 212, 416, 4.12, mat.madera);
  agregarPilastra(fachada, 'S', 212, 456.5, 3.65, mat.madera);
  agregarVentanaColonial(fachada, 'S', 212, 434, 446, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);

  for (const py of [119, 146, 172, 198, 211]) {
    agregarPilastra(fachada, 'O', 411, py, 3.65, mat.madera);
  }
  for (const [v1, v2] of [
    [128, 140],
    [152, 164],
    [178, 190],
  ] as const) {
    agregarVentanaColonial(fachada, 'O', 411, v1, v2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  // Puerta de A-24 en el muro interior (`x = 458`) bajo el tejado del porche sobre suelo azul
  fachada.add(
    crearCajaPlanta(457.5, 170, 458.5, 177, 0.14, 2.61, mat.hierro),
    crearCajaPlanta(457.3, 169.2, 458.7, 177.8, 2.75, 0.14, mat.madera),
  );
  agregarPilastra(fachada, 'E', 458, 179.5, 3.65, mat.madera);
  agregarVentanaColonial(fachada, 'N', 117, 428, 440, 0.85, 1.9, mat.vidrio, mat.hierro, mat.madera);

  // --- Ala central continua A-25 (`458..519, 117..167`) ---
  fachada.add(
    crearCajaPlanta(458, 167, 519, 179, 0, 0.14, escalonTurquesaMat),
    crearCajaPlanta(484, 166.5, 492, 167.5, 0.14, 2.61, mat.hierro),
    crearCajaPlanta(483.2, 166.3, 492.8, 167.7, 2.75, 0.14, mat.madera),
    crearCajaPlanta(476.5, 167.1, 478.5, 167.7, 1.65, 0.4, placaAmarillaMat),
  );
  for (const px of [460, 479, 497, 517]) {
    agregarPilastra(fachada, 'S', 167, px, 3.65, mat.madera);
  }
  for (const [v1, v2] of [
    [464, 473],
    [502, 511],
  ] as const) {
    agregarVentanaColonial(fachada, 'S', 167, v1, v2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  for (const px of [460, 488, 517]) {
    agregarPilastra(fachada, 'N', 117, px, 3.65, mat.madera);
  }
  for (const [v1, v2] of [
    [468, 478],
    [496, 506],
  ] as const) {
    agregarVentanaColonial(fachada, 'N', 117, v1, v2, 0.85, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Ala este A-26 (`519..566, 117..212`) ---
  agregarPilastra(fachada, 'S', 212, 520.5, 3.65, mat.madera);
  agregarPilastra(fachada, 'S', 212, 564.5, 3.65, mat.madera);
  agregarVentanaColonial(fachada, 'S', 212, 531, 543, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);

  // Puerta de A-26 en el muro interior (`x = 519`) bajo el tejado del porche sobre suelo azul
  fachada.add(
    crearCajaPlanta(518.5, 170, 519.5, 177, 0.14, 2.61, mat.hierro),
    crearCajaPlanta(518.3, 169.2, 519.7, 177.8, 2.75, 0.14, mat.madera),
  );
  agregarPilastra(fachada, 'O', 519, 179.5, 3.65, mat.madera);

  for (const py of [119, 146, 172, 198, 211]) {
    agregarPilastra(fachada, 'E', 566, py, 3.65, mat.madera);
  }
  for (const [v1, v2] of [
    [128, 140],
    [152, 164],
    [178, 190],
  ] as const) {
    agregarVentanaColonial(fachada, 'E', 566, v1, v2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarVentanaColonial(fachada, 'N', 117, 536, 548, 0.85, 1.9, mat.vidrio, mat.hierro, mat.madera);

  grupo.add(fachada);

  // =========================================================================
  // 3. PATIO FRONTAL AJARDINADO (`patio-a24-26`)
  // =========================================================================
  const patio = new THREE.Group();
  patio.name = 'patio-a24-26';

  // Acceso central A-25 (`464..486, 179..215`) + 5 franjas de caico hasta el suelo azul
  patio.add(crearCajaPlanta(464, 179, 486, 215, 0, 0.055, concretoClaroMat));
  for (const cy of [184, 191, 198, 205, 212]) {
    patio.add(crearCajaPlanta(464, cy - 0.35, 486, cy + 0.35, 0.055, 0.01, caicoMat));
  }

  // Acceso derecho A-26 (`508..528, 198..215`) + 2 franjas de caico
  patio.add(crearCajaPlanta(508, 198, 528, 215, 0, 0.055, concretoClaroMat));
  for (const cy of [204, 211]) {
    patio.add(crearCajaPlanta(508, cy - 0.35, 528, cy + 0.35, 0.055, 0.01, caicoMat));
  }

  // Palma areca frondosa frente al porche + arbusto base
  patio.add(
    crearArbolRealista(495, 185, 6.5, 'palmera', 150, mat),
    crearArbolRealista(501, 189, 6.5, 'palmera', 151, mat),
    crearArbustoLowPoly(497, 187, 2.6, mat.copaBrillante),
  );

  // Cantero derecho con piedras, maceta de barro y arbusto
  for (const [px, py, rad, seed] of [
    [496, 197, 1.1, 21],
    [500, 203, 1.0, 22],
    [504, 205, 1.05, 23],
    [512, 204, 0.95, 24],
  ] as const) {
    patio.add(crearPiedraLowPoly(px, py, rad, 0.02, seed, piedraMat));
  }
  const [mx, mz] = aMundo(503, 200);
  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.34, 8), macetaBarroMat);
  maceta.position.set(mx, 0.18, mz);
  maceta.castShadow = true;
  maceta.receiveShadow = true;
  const bordeMaceta = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.25, 0.06, 8), macetaBarroMat);
  bordeMaceta.position.set(mx, 0.36, mz);
  bordeMaceta.castShadow = true;
  patio.add(maceta, bordeMaceta, crearArbustoLowPoly(507, 203, 1.4, mat.copaClara));

  // Detalles frente a A-24: agave, rejilla de drenaje y dos piedras
  patio.add(
    crearAgave(455, 208, mat.copaOscura),
    crearCajaPlanta(456, 200, 461, 204, 0, 0.06, concretoClaroMat),
    crearCajaPlanta(457.2, 200.8, 459.8, 203.2, 0.06, 0.015, rejillaGrisMat),
    crearPiedraLowPoly(449, 207, 1.0, 0.02, 25, piedraMat),
    crearPiedraLowPoly(452, 205, 0.85, 0.02, 26, piedraMat),
  );

  grupo.add(patio);
  return grupo;
}
