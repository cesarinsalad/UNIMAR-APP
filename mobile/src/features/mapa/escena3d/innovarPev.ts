import * as THREE from 'three';

import { COLOR_CAICO, ESCALA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearQuad3D,
  crearTechoUnAguaMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaVertical(
  grupo: THREE.Group,
  x1: number,
  x2: number,
  yCara: number,
  zBase: number,
  alto: number,
  vidrioMat: THREE.Material,
  marcoMat: THREE.Material,
) {
  grupo.add(
    crearCajaPlanta(x1 - 0.35, yCara - 0.45, x2 + 0.35, yCara + 0.3, zBase - 0.06, alto + 0.12, marcoMat),
    crearCajaPlanta(x1, yCara - 0.52, x2, yCara + 0.36, zBase, alto, vidrioMat),
  );
}

/**
 * Esculpe el edificio de 2 pisos de INNOVAR / PEV / Consejo Superior en piedra
 * cálida color arenisca (sin zócalo azul), con su loggia/balcón abierto de doble
 * altura al norte, antepecho blanco liso en Piso 1, 3 ventanas verticales largas
 * en el ala oeste, caminería con franjas de caico, farol y palmas frontales.
 */
export function construirInnovarPev(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'innovar-pev-hito';
  // Desplazado -58 al oeste y +42 al sur detrás de Extensión
  grupo.position.set(-58 * ESCALA, 0, 42 * ESCALA);

  const piedraMediaMat = new THREE.MeshStandardMaterial({
    color: '#9D825D',
    roughness: 0.88,
    flatShading: true,
  });
  const piedraClaraMat = new THREE.MeshStandardMaterial({
    color: '#C2A983',
    roughness: 0.86,
    flatShading: true,
  });
  const piedraOscuraMat = new THREE.MeshStandardMaterial({
    color: '#8F7552',
    roughness: 0.9,
    flatShading: true,
  });
  const maderaCedroMat = new THREE.MeshStandardMaterial({ color: '#5E3A2A', roughness: 0.78 });
  const cieloMaderaMat = new THREE.MeshStandardMaterial({
    color: '#3B281E',
    roughness: 0.84,
    side: THREE.DoubleSide,
  });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.8 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#EFE9DC', roughness: 0.84 });
  const piedraRioMats = [
    new THREE.MeshStandardMaterial({ color: '#7D776D', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#989185', roughness: 0.86, flatShading: true }),
  ] as const;
  const farolPosteMat = new THREE.MeshStandardMaterial({ color: '#363E47', roughness: 0.55, metalness: 0.25 });
  const luzFarolMat = new THREE.MeshStandardMaterial({
    color: '#FFF2B8',
    emissive: '#FFD05B',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };

  // ── 1. Cubierta a un agua hacia el norte + cielorraso oscuro y pares ────
  const techoInnovar = new THREE.Group();
  techoInnovar.name = 'techo-innovar-pev';
  const yBase = 8.25;
  const alturaTecho = 1.45;
  techoInnovar.add(
    crearTechoUnAguaMesh(452, 698, 567, 737, yBase, 'N', {
      altura: alturaTecho,
      alero: { n: 2.2, s: 1.8, e: 1.8, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: piedraMediaMat,
      materialMadera: maderaCedroMat,
    }),
  );
  {
    const [rx1, rz1] = aMundo(452 - 1.8, 698 - 2.2);
    const [, rz2] = aMundo(567 + 1.8, 737 + 1.8);
    const [lx1, lz1] = aMundo(492, 696);
    const [lx2, lz2] = aMundo(552, 714);
    const pendiente = alturaTecho / Math.max(0.01, rz2 - rz1);
    const yCielo = (z: number) => yBase + (z - rz1) * pendiente - 0.08;
    void rx1;

    techoInnovar.add(
      crearQuad3D(
        [lx1, yCielo(lz1), lz1],
        [lx2, yCielo(lz1), lz1],
        [lx2, yCielo(lz2), lz2],
        [lx1, yCielo(lz2), lz2],
        2.5,
        2.5,
        cieloMaderaMat,
      ),
    );
    for (let i = 0; i < 9; i++) {
      const px = lx1 + 0.35 + (i / 8) * (lx2 - lx1 - 0.7);
      techoInnovar.add(
        crearBarraEntre([px, yCielo(lz1) - 0.07, lz1], [px, yCielo(lz2) - 0.07, lz2], 0.1, maderaCedroMat),
      );
    }
  }
  registrarTechoColonial(techoInnovar);
  grupo.add(techoInnovar);

  // ── 2. Loggia / balcón abierto de 2 pisos (492..552, 698..714) ───────────
  const loggia = new THREE.Group();
  loggia.name = 'loggia-innovar-pev';
  loggia.add(
    // Paredes interiores blancas lisas en fondo y laterales de la loggia
    crearCajaPlanta(492, 713.3, 552, 714.0, 0.18, yBase - 0.18, mat.estuco),
    crearCajaPlanta(492.0, 698, 492.7, 713.5, 0.18, yBase - 0.18, mat.estuco),
    crearCajaPlanta(551.3, 698, 552.0, 713.5, 0.18, yBase - 0.18, mat.estuco),
    // Piso claro PB + losa de entrepiso + antepecho blanco liso Piso 1
    crearCajaPlanta(492, 698, 552, 714, 0, 0.18, concretoMat),
    crearCajaPlanta(492, 698, 552, 714, 3.85, 0.35, mat.estuco),
    crearCajaPlanta(492, 697.8, 552, 700.2, 3.75, 1.4, mat.estuco),
    // Puertas y ventanas interiores PB y Piso 1
    crearCajaPlanta(551.0, 703, 552.1, 709, 0.18, 2.47, mat.hierro),
    crearCajaPlanta(526, 712.9, 535, 713.9, 0.18, 2.47, mat.hierro),
    crearCajaPlanta(508, 712.9, 516, 713.9, 4.2, 2.55, mat.hierro),
    crearCajaPlanta(530, 712.9, 538, 713.9, 4.9, 1.8, mat.vidrio),
    // Postes y columna central de madera cedro
    crearCajaPlanta(521.1, 698.2, 522.9, 699.8, 5.15, yBase - 5.15, maderaCedroMat),
    crearCajaPlanta(550.8, 697.8, 552.4, 699.4, 0.18, yBase - 0.18, maderaCedroMat),
    crearCajaPlanta(491.8, 697.8, 493.2, 699.4, 3.75, yBase - 3.75, maderaCedroMat),
  );

  // Baranda horizontal delgada sobre el antepecho blanco del Piso 1
  {
    const [bx1, bz] = aMundo(492.5, 698.8);
    const [bx2] = aMundo(551.5, 698.8);
    loggia.add(
      crearBarraEntre([bx1, 5.48, bz], [bx2, 5.48, bz], 0.05, mat.hierro),
      crearBarraEntre([bx1, 5.32, bz], [bx2, 5.32, bz], 0.035, mat.hierro),
    );
    for (let i = 1; i <= 5; i++) {
      const px = bx1 + (i / 6) * (bx2 - bx1);
      loggia.add(crearBarraEntre([px, 5.15, bz], [px, 5.48, bz], 0.045, mat.hierro));
    }
  }
  const arbustoBalcon = crearArbustoLowPoly(546, 703, 2.6, mat.copaOscura);
  arbustoBalcon.position.y = 4.2;
  loggia.add(arbustoBalcon);
  grupo.add(loggia);

  // ── 3. Fachada de piedra en bajorrelieve low-poly y ventanales ───────────
  const fachadaPiedra = new THREE.Group();
  fachadaPiedra.name = 'fachada-piedra-innovar';
  const piedraMats = [piedraMediaMat, piedraClaraMat, piedraOscuraMat] as const;

  // Bloques en bajorrelieve sobre ala oeste (452..492) y pilastra este (552..567)
  const bloquesOeste: readonly [number, number, number, number][] = [
    [454, 0.2, 7.2, 1.3],
    [462, 0.4, 8.2, 1.1],
    [471, 0.2, 6.8, 1.2],
    [479, 0.3, 9.2, 1.3],
    [455, 1.7, 7.6, 1.4],
    [464, 1.6, 8.0, 1.3],
    [481, 1.9, 8.4, 1.2],
    [454, 3.3, 9.5, 1.2],
    [466, 3.1, 8.8, 1.3],
    [477, 3.4, 9.6, 1.2],
    [454, 4.9, 6.4, 1.5],
    [454, 6.6, 6.8, 1.3],
    [487, 5.2, 4.4, 1.8],
    [467, 7.3, 7.4, 0.85],
  ];
  bloquesOeste.forEach(([bx, byZ, bw, bh], i) => {
    fachadaPiedra.add(
      crearCajaPlanta(bx, 697.45, bx + bw, 697.95, byZ, bh, piedraMats[i % piedraMats.length]!),
    );
  });
  for (let row = 0; row < 5; row++) {
    const byZ = 0.3 + row * 1.6;
    fachadaPiedra.add(
      crearCajaPlanta(553, 697.45, 566, 697.95, byZ, 1.35, piedraMats[(row + 1) % piedraMats.length]!),
    );
  }

  // Contrafuertes en extremos exteriores
  fachadaPiedra.add(
    crearCajaPlanta(451.4, 697.5, 454.0, 703, 0, 3.6, piedraOscuraMat),
    crearCajaPlanta(565.0, 697.5, 567.6, 703, 0, 3.6, piedraOscuraMat),
  );

  // 3 ventanas verticales estrechas Piso 1 + 1 ventanita cuadrada PB en ala oeste
  for (const wx of [462, 472, 482]) {
    agregarVentanaVertical(fachadaPiedra, wx, wx + 3.5, 697.7, 4.65, 2.6, mat.vidrio, mat.estuco);
  }
  fachadaPiedra.add(
    crearCajaPlanta(473.6, 697.2, 479.9, 698.1, 1.6, 0.98, mat.hierro),
    crearCajaPlanta(474.3, 697.1, 479.2, 698.2, 1.68, 0.82, mat.vidrio),
    // Ventanas traseras (y = 737) y laterales para vista 360°
    crearCajaPlanta(466, 736.5, 484, 737.5, 4.9, 1.8, mat.vidrio),
    crearCajaPlanta(502, 736.5, 524, 737.5, 4.9, 1.8, mat.vidrio),
    crearCajaPlanta(538, 736.5, 554, 737.5, 4.9, 1.8, mat.vidrio),
    crearCajaPlanta(468, 736.5, 486, 737.5, 1.2, 1.8, mat.vidrio),
    crearCajaPlanta(506, 736.5, 530, 737.5, 1.2, 1.8, mat.vidrio),
    crearCajaPlanta(566.5, 706, 567.5, 722, 4.9, 1.7, mat.vidrio),
    crearCajaPlanta(451.5, 708, 452.5, 724, 4.9, 1.7, mat.vidrio),
  );
  grupo.add(fachadaPiedra);

  // ── 4. Caminería con franjas de caico, farol, palmas y jardín frontal ────
  grupo.add(crearCajaPlanta(518, 680, 550, 698, 0, 0.05, concretoMat));
  for (let y = 680; y <= 694; y += 7) {
    grupo.add(crearCajaPlanta(518, y, 548, y + 1.5, 0.01, 0.055, caicoMat));
  }

  // Poste farol con pedestal azul UNIMAR en (524, 686)
  {
    const [fx, fz] = aMundo(524, 686);
    grupo.add(
      crearCajaPlanta(522.2, 684.2, 525.8, 687.8, 0, 0.65, mat.zocalo),
      crearBarraEntre([fx, 0.65, fz], [fx, 4.1, fz], 0.12, farolPosteMat, true),
      crearBarraEntre([fx, 4.05, fz], [fx - 0.8, 4.25, fz + 0.5], 0.08, farolPosteMat),
    );
    const foco = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), luzFarolMat);
    foco.position.set(fx - 0.8, 4.15, fz + 0.5);
    grupo.add(foco);
  }

  // Palmas tupidas frente al porche (sin tapar entrada este), palma esbelta, piedras y árboles laterales
  const palmaTupida1 = crearArbolRealista(502, 694, 6.2, 'palmera', 141, matArbol);
  palmaTupida1.scale.set(0.65, 0.62, 0.65);
  const palmaTupida2 = crearArbolRealista(513, 694, 5.8, 'palmera', 142, matArbol);
  palmaTupida2.scale.set(0.62, 0.58, 0.62);
  const palmaAlaPiedra = crearArbolRealista(486, 693.5, 6.5, 'palmera', 143, matArbol);
  palmaAlaPiedra.scale.set(0.75, 0.85, 0.75);

  grupo.add(
    palmaTupida1,
    palmaTupida2,
    palmaAlaPiedra,
    crearArbustoLowPoly(552, 688, 2.4, mat.copaBrillante),
    crearArbolRealista(442, 718, 12.5, 'frondoso', 144, matArbol),
    crearArbolRealista(578, 706, 12, 'frondoso', 145, matArbol),
  );
  for (let i = 0; i < 9; i++) {
    grupo.add(crearPiedraLowPoly(480 + i * 5.6, 695.5, 1.5, 0.02, i + 160, piedraRioMats[i % 2]!));
  }

  return grupo;
}
