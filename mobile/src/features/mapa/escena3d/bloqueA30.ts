import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
  crearTechoUnAguaMesh,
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
      crearCajaPlanta(a1 - 0.8, posFija - 0.72, a2 + 0.8, posFija + 0.72, zBase + alto, 0.15, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.58);
    const [wx2] = aMundo(a2, posFija + sign * 0.58);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.036, rejaMat));
    }
    for (const frac of [0.25, 0.52, 0.78]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.034, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.52, a1, posFija + 0.52, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.72, a1 - 0.8, posFija + 0.72, a2 + 0.8, zBase + alto, 0.15, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.58, a1);
    const [, wz2] = aMundo(posFija + sign * 0.58, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.036, rejaMat));
    }
    for (const frac of [0.25, 0.52, 0.78]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.034, rejaMat));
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
  const halfW = 0.4;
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
 * Esculpe el complejo colonial de 3 pisos de Aulas 30 a 39, Control de Estudios,
 * Bienestar Estudiantil y el módulo anexo más bajo de Baños Norte (`411..598, 10..96`):
 * - `techo-bloque-a30`: cubierta en L de 3 pisos.
 * - `portal-a30-39`: atrio central retranqueado con puentes en los 3 niveles, sofito de madera
 *   cálida, cartelera y ventanales apilados (Foto 1).
 * - `banos-norte-bloque` y `techo-banos-norte`: módulo anexo más bajo con murete divisor y
 *   puertas oscuras (Foto 2).
 * - `fachada-oeste-control-bienestar`: porche techado de taquillas y entrada de Control de
 *   Estudios, y acceso de Bienestar Estudiantil con anexo noroeste (Fotos 3 y 4).
 */
export function construirBloqueA30(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueA30ControlBienestar';

  const h3 = 12.6;

  const concretoMat = new THREE.MeshLambertMaterial({ color: '#D4CCC0' });
  const concretoPorcheMat = new THREE.MeshLambertMaterial({ color: '#C8C0B0' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const sofitoMaderaMat = new THREE.MeshLambertMaterial({ color: '#7A4A28' });
  const vestibuloOscuroMat = new THREE.MeshLambertMaterial({ color: '#1D2126' });
  const placaOscuraMat = new THREE.MeshLambertMaterial({ color: '#202428' });
  const canteroOscuroMat = new THREE.MeshLambertMaterial({ color: '#50565C' });
  const acGrisMat = new THREE.MeshLambertMaterial({ color: '#9DA5AD' });
  const blancoLuminariaMat = new THREE.MeshLambertMaterial({ color: '#F5F4EE' });
  const placaAzulMat = new THREE.MeshLambertMaterial({ color: '#1E66B5' });

  // =========================================================================
  // 1. TECHO PRINCIPAL DE 3 PISOS (`411..530, 10..96`)
  // =========================================================================
  const techoPrincipal = new THREE.Group();
  techoPrincipal.name = 'techo-bloque-a30';
  techoPrincipal.add(
    crearTechoCuatroAguasMesh(411, 10, 530, 96, h3 + 0.02, {
      altura: 2.35,
      alero: { n: 2.4, s: 2.6, e: 2.2, o: 2.4 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
  );
  registrarTechoColonial(techoPrincipal);
  grupo.add(techoPrincipal);

  // =========================================================================
  // 2. PORTAL CENTRAL DE 3 PISOS Y FACHADA SUR A-30 A 39 (`411..530, 86..96`, FOTO 1)
  // =========================================================================
  const portalGrupo = new THREE.Group();
  portalGrupo.name = 'portal-a30-39';

  // Atrio retranqueado (x = 488..508, y = 86..96)
  portalGrupo.add(
    crearCajaPlanta(488, 86, 508, 97, 0, 0.08, concretoMat),
    crearCajaPlanta(488, 88.6, 508, 89.4, 0.08, 0.01, caicoMat),
    crearCajaPlanta(488, 93.6, 508, 94.4, 0.08, 0.01, caicoMat),
    crearCajaPlanta(491, 85.4, 505, 86.6, 0.08, 3.02, vestibuloOscuroMat),
    // Cartelera acristalada en pared interior oeste y placa "AULAS 30 a 39"
    crearCajaPlanta(488.0, 88.5, 488.7, 93.5, 1.2, 1.05, mat.madera),
    crearCajaPlanta(488.2, 88.8, 488.85, 93.2, 1.28, 0.89, mat.vidrio),
    crearCajaPlanta(485, 96.1, 487.5, 96.7, 1.85, 0.4, placaOscuraMat),
    // Puentes/balcones en Piso 1 y Piso 2 cubriendo 488..508, 86..94.5
    crearCajaPlanta(488, 86, 508, 94.5, 4.1, 0.28, mat.estuco),
    crearCajaPlanta(488, 93.9, 508, 94.6, 4.38, 0.85, mat.estuco),
    crearCajaPlanta(488, 86, 508, 94.5, 8.3, 0.28, mat.estuco),
    crearCajaPlanta(488, 93.9, 508, 94.6, 8.58, 0.85, mat.estuco),
    // Luminaria lineal en cielo raso del puente y sofito cálido de madera en lo alto
    crearCajaPlanta(495, 89.5, 501, 90.2, 8.22, 0.06, blancoLuminariaMat),
    crearCajaPlanta(488, 86, 508, 98.2, 12.42, 0.12, sofitoMaderaMat),
  );
  const [wxBrO, wzBr] = aMundo(488, 94.25);
  const [wxBrE] = aMundo(508, 94.25);
  portalGrupo.add(
    crearBarraEntre([wxBrO, 5.45, wzBr], [wxBrE, 5.45, wzBr], 0.04, mat.hierro),
    crearBarraEntre([wxBrO, 9.65, wzBr], [wxBrE, 9.65, wzBr], 0.04, mat.hierro),
  );
  for (const pxCab of [490, 494, 498, 502, 506]) {
    const [wxC, wzCabN] = aMundo(pxCab, 86);
    const [, wzCabS] = aMundo(pxCab, 98.2);
    portalGrupo.add(crearBarraEntre([wxC, 12.32, wzCabN], [wxC, 12.32, wzCabS], 0.065, mat.madera));
  }

  for (const pxPil of [412, 438, 464, 487.5, 508.5, 529.5]) {
    agregarPilastraAltura(portalGrupo, 'S', 96, pxPil, 0.66, h3, mat.madera);
  }
  for (const [vx1, vx2] of [
    [418, 428],
    [444, 454],
    [470, 480],
    [514, 524],
  ] as const) {
    for (const zVent of [0.95, 5.15, 9.35]) {
      agregarVentanaColonial(portalGrupo, 'S', 96, vx1, vx2, zVent, 2.05, mat.vidrio, mat.hierro, mat.madera);
    }
  }
  portalGrupo.add(
    crearArbolRealista(472, 100, 9.5, 'palmera', 140, mat),
    crearArbolRealista(521, 100, 9.5, 'palmera', 141, mat),
    crearJaulaAC(467, 97.6, mat.hierro, acGrisMat),
    crearJaulaAC(526, 97.6, mat.hierro, acGrisMat),
    crearArbustoLowPoly(516, 98.5, 1.8, mat.copaBrillante),
    crearArbustoLowPoly(524, 98.5, 1.7, mat.copaClara),
  );
  grupo.add(portalGrupo);

  // =========================================================================
  // 3. MÓDULO ANEXO BAÑOS NORTE (`530..598, 72..96`, FOTO 2)
  // =========================================================================
  const techoBanos = crearTechoDosAguasMesh(530, 72, 598, 96, 5.42, {
    eje: 'x',
    altura: 1.45,
    alero: { n: 1.6, s: 2.0, e: 1.8, o: 0 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoBanos.name = 'techo-banos-norte';
  registrarTechoColonial(techoBanos);
  grupo.add(techoBanos);

  const banosGrupo = new THREE.Group();
  banosGrupo.name = 'banos-norte-bloque';

  agregarPilastraAltura(banosGrupo, 'S', 96, 530.5, 0.66, 5.4, mat.madera);
  agregarPilastraAltura(banosGrupo, 'S', 96, 597.5, 0.66, 5.4, mat.madera);
  banosGrupo.add(
    // Dos puertas oscuras de acceso y murete divisor blanco perpendicular (Foto 2)
    crearCajaPlanta(550, 95.4, 559, 96.6, 0.08, 2.37, placaOscuraMat),
    crearCajaPlanta(549.6, 95.3, 559.4, 96.7, 2.45, 0.14, mat.madera),
    crearCajaPlanta(566, 95.4, 576, 96.6, 0.08, 2.37, placaOscuraMat),
    crearCajaPlanta(565.6, 95.3, 576.4, 96.7, 2.45, 0.14, mat.madera),
    crearCajaPlanta(561.5, 96, 563.5, 101.2, 0.08, 1.98, mat.estuco),
    crearCajaPlanta(570, 96.4, 572, 96.8, 1.85, 0.25, placaAzulMat),
    crearCajaPlanta(559.5, 96.2, 560.7, 96.7, 4.6, 0.24, blancoLuminariaMat),
  );
  agregarVentanaColonial(banosGrupo, 'S', 96, 545, 555, 3.25, 1.45, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(banosGrupo, 'S', 96, 566, 578, 3.25, 1.45, mat.vidrio, mat.hierro, mat.madera);

  for (const pxCaico of [468, 498, 535, 565, 590]) {
    banosGrupo.add(crearCajaPlanta(pxCaico - 0.5, 98, pxCaico + 0.5, 113, 0.05, 0.008, caicoMat));
  }
  grupo.add(banosGrupo);

  // =========================================================================
  // 4. FACHADA OESTE: CONTROL DE ESTUDIOS Y BIENESTAR ESTUDIANTIL (`397..411`)
  // =========================================================================
  const oesteGrupo = new THREE.Group();
  oesteGrupo.name = 'fachada-oeste-control-bienestar';

  for (const pyPil of [11, 22, 39, 51, 66, 81, 95]) {
    agregarPilastraAltura(oesteGrupo, 'O', 411, pyPil, 0.66, h3, mat.madera);
  }
  for (const [vy1, vy2] of [
    [14, 20],
    [28, 35],
    [42, 48],
    [56, 63],
    [70, 77],
    [84, 91],
  ] as const) {
    agregarVentanaColonial(oesteGrupo, 'O', 411, vy1, vy2, 5.15, 2.05, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaColonial(oesteGrupo, 'O', 411, vy1, vy2, 9.35, 2.05, mat.vidrio, mat.hierro, mat.madera);
  }

  // Porche techado de Control de Estudios (`403..411, 48..95`, Foto 3)
  const marquesinaControl = crearTechoUnAguaMesh(403, 48, 411, 95, 3.2, 'O', {
    altura: 0.72,
    alero: { n: 0.8, s: 0.8, e: 0.2, o: 1.2 },
    materialTecho: mat.tejaHito,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  marquesinaControl.name = 'marquesina-control-estudios';
  registrarTechoColonial(marquesinaControl);
  oesteGrupo.add(marquesinaControl);

  oesteGrupo.add(
    crearCajaPlanta(403, 48, 411, 95, 0, 0.24, concretoPorcheMat),
    // Puerta de Control de Estudios (y = 54..61) y mostrador corrido volado debajo de taquillas
    crearCajaPlanta(410.4, 54, 411.6, 61, 0.24, 2.41, placaOscuraMat),
    crearCajaPlanta(410.3, 53.6, 411.7, 61.4, 2.65, 0.14, mat.madera),
    crearCajaPlanta(409.6, 62.5, 411, 93.5, 1.15, 0.08, placaOscuraMat),
    // Cantero oscuro frente a la columna central y 2 rampas de acceso con caico
    crearCajaPlanta(397.5, 62, 403, 74, 0, 0.12, canteroOscuroMat),
    crearArbustoLowPoly(400.2, 64.5, 1.5, mat.copaBrillante),
    crearArbustoLowPoly(400.2, 68, 1.7, mat.copaClara),
    crearArbustoLowPoly(400.2, 71.5, 1.5, mat.copaOscura),
    crearCajaPlanta(397, 50, 403, 62, 0, 0.14, concretoPorcheMat),
    crearCajaPlanta(397, 74, 403, 92, 0, 0.14, concretoPorcheMat),
    crearCajaPlanta(397.5, 55.5, 402.8, 56.3, 0.14, 0.008, caicoMat),
    crearCajaPlanta(397.5, 80, 402.8, 80.8, 0.14, 0.008, caicoMat),
    crearCajaPlanta(397.5, 86, 402.8, 86.8, 0.14, 0.008, caicoMat),
  );
  for (const pyCol of [49.5, 64.5, 79.5, 93.5]) {
    const [wxCol, wzCol] = aMundo(403.8, pyCol);
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.0, 10), placaOscuraMat);
    col.position.set(wxCol, 1.74, wzCol);
    col.castShadow = true;
    col.receiveShadow = true;
    oesteGrupo.add(col);
  }
  for (const [ty1, ty2] of [
    [63, 68],
    [69.5, 74.5],
    [76, 81],
    [82.5, 87.5],
    [89, 93],
  ] as const) {
    oesteGrupo.add(
      crearCajaPlanta(410.45, ty1, 411.2, ty2, 1.35, 0.95, mat.madera),
      crearCajaPlanta(410.35, ty1 + 0.35, 411.1, ty2 - 0.35, 1.43, 0.79, mat.vidrio),
    );
  }

  // Bienestar Estudiantil (`10..50`, Foto 4): puerta, cartelera, ventana, palmeras y anexo NW
  oesteGrupo.add(
    crearCajaPlanta(410.4, 24, 411.6, 30, 0.08, 2.57, placaOscuraMat),
    crearCajaPlanta(410.3, 23.6, 411.7, 30.4, 2.65, 0.14, mat.madera),
    crearCajaPlanta(410.4, 32, 411.2, 38, 1.25, 1.0, mat.madera),
    crearCajaPlanta(410.3, 32.4, 411.1, 37.6, 1.33, 0.84, mat.vidrio),
    crearCajaPlanta(403, 29, 410.5, 47, 0, 0.12, canteroOscuroMat),
    crearArbolRealista(406, 33, 7.5, 'palmera', 142, mat),
    crearArbolRealista(406, 43, 7.5, 'palmera', 143, mat),
    crearArbustoLowPoly(406, 39, 1.5, mat.copaClara),
    // Anexo bajo de 1 piso en esquina noroeste (`400..411, 10..20`)
    crearCajaPlanta(400, 10, 411, 20, 0, 0.66, mat.zocalo),
    crearCajaPlanta(400, 10, 411, 20, 0.66, 2.54, mat.estuco),
  );
  agregarVentanaColonial(oesteGrupo, 'O', 411, 42, 48, 0.95, 1.95, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(oesteGrupo, 'O', 400, 13, 18, 0.95, 1.75, mat.vidrio, mat.hierro, mat.madera);
  const techoAnexoNW = crearTechoUnAguaMesh(400, 10, 411, 20, 3.2, 'O', {
    altura: 0.75,
    alero: { n: 0.8, s: 0.8, e: 0.2, o: 1.0 },
    materialTecho: mat.tejaHito,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  techoAnexoNW.name = 'techo-anexo-bienestar';
  registrarTechoColonial(techoAnexoNW);
  oesteGrupo.add(techoAnexoNW);
  grupo.add(oesteGrupo);

  // =========================================================================
  // 5. FACHADAS EXTERIORES NORTE (`y = 10`) Y ESTE (`x = 530`, BAÑOS SOBRESALIENDO AL ESTE)
  // =========================================================================
  for (const vx of [420, 444, 468, 492, 514]) {
    agregarPilastraAltura(grupo, 'N', 10, vx - 4, 0.66, h3, mat.madera);
    for (const zVent of [0.95, 5.15, 9.35]) {
      agregarVentanaColonial(grupo, 'N', 10, vx, vx + 10, zVent, 2.05, mat.vidrio, mat.hierro, mat.madera);
    }
  }
  for (const pyPil of [11, 32, 52, 71]) {
    agregarPilastraAltura(grupo, 'E', 530, pyPil, 0.66, h3, mat.madera);
  }
  for (const [vy1, vy2] of [
    [16, 26],
    [36, 46],
    [56, 66],
  ] as const) {
    for (const zVent of [0.95, 5.15, 9.35]) {
      agregarVentanaColonial(grupo, 'E', 530, vy1, vy2, zVent, 2.05, mat.vidrio, mat.hierro, mat.madera);
    }
  }
  agregarVentanaColonial(grupo, 'E', 530, 78, 88, 9.35, 2.05, mat.vidrio, mat.hierro, mat.madera);

  return grupo;
}
