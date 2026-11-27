import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearPiedraLowPoly,
  crearQuad3D,
  crearTechoUnAguaMesh,
  crearTriangulo3D,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaRejaSur(
  grupo: THREE.Group,
  x1: number,
  x2: number,
  yCara: number,
  zBase: number,
  alto: number,
  vidrioMat: THREE.Material,
  rejaMat: THREE.Material,
  maderaMat: THREE.Material,
  afiches = false,
) {
  grupo.add(
    crearCajaPlanta(x1, yCara - 0.5, x2, yCara + 0.5, zBase, alto, vidrioMat),
    crearCajaPlanta(x1 - 0.8, yCara - 0.7, x2 + 0.8, yCara + 0.7, zBase + alto, 0.14, maderaMat),
    crearCajaPlanta(x1, yCara - 0.65, x2, yCara + 0.65, zBase - 0.08, 0.1, maderaMat),
  );
  if (afiches) {
    const colores = ['#E55B4D', '#F2C14E', '#4598DC'];
    const ancho = (x2 - x1) / 3.4;
    colores.forEach((hex, idx) => {
      const m = new THREE.MeshStandardMaterial({ color: hex, roughness: 0.7 });
      const ax1 = x1 + 0.7 + idx * ancho * 1.08;
      grupo.add(crearCajaPlanta(ax1, yCara + 0.35, ax1 + ancho * 0.75, yCara + 0.6, zBase + 0.2, alto * 0.68, m));
    });
  }
  const [wx1, wz] = aMundo(x1, yCara + 0.55);
  const [wx2] = aMundo(x2, yCara + 0.55);
  for (let i = 1; i <= 3; i++) {
    const bx = wx1 + (i / 4) * (wx2 - wx1);
    grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.045, rejaMat));
  }
  for (const frac of [0.35, 0.68]) {
    const by = zBase + alto * frac;
    grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.04, rejaMat));
  }
}

function agregarVentanaRejaEste(
  grupo: THREE.Group,
  xCara: number,
  y1: number,
  y2: number,
  zBase: number,
  alto: number,
  vidrioMat: THREE.Material,
  rejaMat: THREE.Material,
  maderaMat: THREE.Material,
) {
  grupo.add(
    crearCajaPlanta(xCara - 0.5, y1, xCara + 0.5, y2, zBase, alto, vidrioMat),
    crearCajaPlanta(xCara - 0.7, y1 - 0.8, xCara + 0.7, y2 + 0.8, zBase + alto, 0.14, maderaMat),
    crearCajaPlanta(xCara - 0.65, y1, xCara + 0.65, y2, zBase - 0.08, 0.1, maderaMat),
  );
  const [wx, wz1] = aMundo(xCara + 0.55, y1);
  const [, wz2] = aMundo(xCara + 0.55, y2);
  for (let i = 1; i <= 3; i++) {
    const bz = wz1 + (i / 4) * (wz2 - wz1);
    grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.045, rejaMat));
  }
  for (const frac of [0.35, 0.68]) {
    const by = zBase + alto * frac;
    grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.04, rejaMat));
  }
}

function crearRosetaAgave(x: number, y: number, yBase: number, scale: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.2;
    const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.11 * scale, 0.55 * scale, 4), mat);
    hoja.position.set(Math.sin(ang) * 0.14 * scale, 0.22 * scale, Math.cos(ang) * 0.14 * scale);
    hoja.rotation.z = -Math.sin(ang) * 0.55;
    hoja.rotation.x = Math.cos(ang) * 0.55;
    hoja.castShadow = true;
    g.add(hoja);
  }
  return g;
}

function crearYucaBifurcada(
  x: number,
  y: number,
  yBase: number,
  troncoMat: THREE.Material,
  hojaMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);

  const puntas: readonly [number, number, number][] = [
    [-0.24, 1.55, 0.08],
    [0.22, 1.85, -0.06],
  ];
  for (const [px, py, pz] of puntas) {
    g.add(crearBarraEntre([0, 0, 0], [px, py, pz], 0.08, troncoMat, true));
    for (let i = 0; i < 5; i++) {
      const ang = (i / 5) * Math.PI * 2;
      const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 4), hojaMat);
      hoja.position.set(px + Math.sin(ang) * 0.15, py + 0.1, pz + Math.cos(ang) * 0.15);
      hoja.rotation.z = -Math.sin(ang) * 0.72;
      hoja.rotation.x = Math.cos(ang) * 0.72;
      hoja.castShadow = true;
      g.add(hoja);
    }
  }
  return g;
}

/**
 * Esculpe el Centro de Copiado (bloque estrecho de muro 3.45 m al este con
 * escalera en L azul/caico, rejas, afiches y cantero floral) y los Baños
 * traseros mirando hacia el oeste detrás de Copiado (techo más alto E-O,
 * anexo noroeste escalonado, mampara ventilada, cantero triangular y pipote azul).
 */
export function construirCopiadoBanos(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'copiado-banos-hito';

  const maderaOscuraMat = new THREE.MeshStandardMaterial({ color: '#34251E', roughness: 0.78 });
  const cielorrasoMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.8 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#F4EFE4', roughness: 0.82 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7A5B40', roughness: 0.92 });
  const cespedJardinMat = new THREE.MeshStandardMaterial({ color: '#7FC160', roughness: 0.88 });
  const verdeSalidaMat = new THREE.MeshStandardMaterial({ color: '#22A852', roughness: 0.55 });
  const agaveMat = new THREE.MeshStandardMaterial({ color: '#6D9C76', roughness: 0.8, flatShading: true });
  const florRosaMat = new THREE.MeshStandardMaterial({ color: '#E95B78', roughness: 0.72, flatShading: true });
  const piedraMats = [
    new THREE.MeshStandardMaterial({ color: '#7E786E', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#9A9387', roughness: 0.86, flatShading: true }),
  ] as const;

  // ── 1. Juntas de caico en caminería oeste (frente a Baños) y sur (Copiado) ─
  grupo.add(
    crearCajaPlanta(456, 232, 472, 233.4, 0.01, 0.05, caicoMat),
    crearCajaPlanta(500, 300, 572, 301.5, 0.01, 0.05, caicoMat),
  );
  for (let y = 236; y <= 296; y += 20) {
    grupo.add(crearCajaPlanta(456, y, 473, y + 1.4, 0.01, 0.05, caicoMat));
  }
  for (let x = 504; x <= 566; x += 22) {
    grupo.add(crearCajaPlanta(x, 300, x + 1.5, 312, 0.01, 0.05, caicoMat));
  }

  // ── 2. Centro de Copiado más estrecho (506..563, 254..290, muro 3.45 m) ─
  const techoCopiado = new THREE.Group();
  techoCopiado.name = 'techo-centro-copiado';
  {
    const [wx2] = aMundo(563, 290);
    const [rx1, rz1] = aMundo(506, 251.8);
    const [rx2, rz2] = aMundo(565.2, 292.6);
    const yBase = 3.48;
    const yTop = 4.98;
    const zMid = (rz1 + rz2) / 2;

    techoCopiado.add(
      crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [rx2, yTop, zMid], [rx1, yTop, zMid], 2.8, 2.2, mat.tejaHito),
      crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [rx1, yTop, zMid], [rx2, yTop, zMid], 2.8, 2.2, mat.tejaHito),
      crearQuad3D([rx1, yBase - 0.07, rz1], [rx2, yBase - 0.07, rz1], [rx2, yTop - 0.07, zMid], [rx1, yTop - 0.07, zMid], 2.8, 2.2, cielorrasoMat),
      crearQuad3D([rx2, yBase - 0.07, rz2], [rx1, yBase - 0.07, rz2], [rx1, yTop - 0.07, zMid], [rx2, yTop - 0.07, zMid], 2.8, 2.2, cielorrasoMat),
      crearBarraEntre([rx1, yTop + 0.05, zMid], [rx2, yTop + 0.05, zMid], 0.24, mat.tejaCumbrera),
      crearBarraEntre([rx1, yBase - 0.06, rz1], [rx2, yBase - 0.06, rz1], 0.16, maderaOscuraMat),
      crearBarraEntre([rx1, yBase - 0.06, rz2], [rx2, yBase - 0.06, rz2], 0.16, maderaOscuraMat),
      // Hastial blanco este con poste central y remates oscuros (Foto 2)
      crearTriangulo3D([wx2, yBase, rz1 + 0.12], [wx2, yBase, rz2 - 0.12], [wx2, yTop - 0.04, zMid], [1, 0, 0], mat.estuco),
      crearBarraEntre([wx2 + 0.04, yBase - 0.05, zMid], [wx2 + 0.04, yTop - 0.04, zMid], 0.12, maderaOscuraMat),
      crearBarraEntre([rx2, yBase - 0.08, rz1], [rx2, yTop - 0.06, zMid], 0.12, maderaOscuraMat),
      crearBarraEntre([rx2, yBase - 0.08, rz2], [rx2, yTop - 0.06, zMid], 0.12, maderaOscuraMat),
    );

    for (let i = 0; i < 11; i++) {
      const px = rx1 + 0.35 + (i / 10) * (rx2 - rx1 - 0.7);
      techoCopiado.add(
        crearBarraEntre([px, yBase - 0.11, rz1 + 0.06], [px, yTop - 0.11, zMid], 0.09, maderaOscuraMat),
        crearBarraEntre([px, yBase - 0.11, rz2 - 0.06], [px, yTop - 0.11, zMid], 0.09, maderaOscuraMat),
      );
    }
    const [wxPos, wzPos] = aMundo(563, 290);
    techoCopiado.add(crearBarraEntre([wxPos, 0.66, wzPos], [wxPos, yBase, wzPos], 0.2, maderaOscuraMat));
  }
  registrarTechoColonial(techoCopiado);
  grupo.add(techoCopiado);

  // Fachada y aberturas de Copiado (puerta este + SALIDA + rejas sur/este/norte)
  grupo.add(
    crearCajaPlanta(562.6, 279, 563.8, 288.5, 0.66, 2.24, mat.hierro),
    crearCajaPlanta(559.5, 290.1, 561.5, 290.4, 2.05, 0.33, verdeSalidaMat),
  );
  agregarVentanaRejaEste(grupo, 563, 260, 271, 1.05, 1.85, mat.vidrio, mat.hierro, maderaOscuraMat);
  agregarVentanaRejaSur(grupo, 539, 552, 290, 1.05, 1.85, mat.vidrio, mat.hierro, maderaOscuraMat, true);
  agregarVentanaRejaSur(grupo, 516, 528, 290, 1.05, 1.85, mat.vidrio, mat.hierro, maderaOscuraMat, false);
  agregarVentanaRejaSur(grupo, 518, 530, 254, 1.05, 1.75, mat.vidrio, mat.hierro, maderaOscuraMat, false);
  agregarVentanaRejaSur(grupo, 540, 552, 254, 1.05, 1.75, mat.vidrio, mat.hierro, maderaOscuraMat, false);

  // Escalera en L azul UNIMAR + caico envolviendo esquina sureste (Foto 2)
  const escalerasCopiado = new THREE.Group();
  escalerasCopiado.name = 'escaleras-copiado';
  escalerasCopiado.add(
    crearCajaPlanta(556, 290, 565.5, 293.2, 0, 0.62, mat.zocalo),
    crearCajaPlanta(563, 276, 565.5, 290, 0, 0.62, mat.zocalo),
    crearCajaPlanta(556, 290, 565.5, 293.2, 0.6, 0.06, caicoMat),
    crearCajaPlanta(563, 276, 565.5, 290, 0.6, 0.06, caicoMat),
    crearCajaPlanta(556, 293.2, 568, 296.4, 0, 0.4, mat.zocalo),
    crearCajaPlanta(565.5, 276, 568, 293.2, 0, 0.4, mat.zocalo),
    crearCajaPlanta(556, 293.2, 568, 296.4, 0.38, 0.05, concretoMat),
    crearCajaPlanta(565.5, 276, 568, 293.2, 0.38, 0.05, concretoMat),
    crearCajaPlanta(556, 295.9, 568, 296.4, 0.4, 0.04, caicoMat),
    crearCajaPlanta(556, 296.4, 570.2, 299.6, 0, 0.2, mat.zocalo),
    crearCajaPlanta(568, 276, 570.2, 296.4, 0, 0.2, mat.zocalo),
    crearCajaPlanta(556, 296.4, 570.2, 299.6, 0.18, 0.05, concretoMat),
    crearCajaPlanta(568, 276, 570.2, 296.4, 0.18, 0.05, concretoMat),
    crearCajaPlanta(556, 299.1, 570.2, 299.6, 0.2, 0.04, caicoMat),
  );
  grupo.add(escalerasCopiado);

  // Zócalo-repisa azul sur + cantero con seto, arbusto floreado y arbustos norte
  grupo.add(
    crearCajaPlanta(506, 290, 556, 293.6, 0, 0.72, mat.zocalo),
    crearCajaPlanta(508, 293.6, 554, 300.2, 0.02, 0.06, cespedJardinMat),
    crearArbustoLowPoly(522, 244, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(548, 245, 2.1, mat.copaClara),
  );
  for (const sx of [512, 522, 532, 542, 551]) {
    grupo.add(crearArbustoLowPoly(sx, 299.4, 1.75, mat.copaBrillante));
  }
  const arbustoFlor = crearArbustoLowPoly(525, 295.6, 3.0, mat.copaClara);
  arbustoFlor.name = 'arbusto-flor-copiado';
  for (const [fx, fy, fz] of [
    [-0.45, 0.8, 0.35],
    [0.38, 0.72, 0.42],
    [0.05, 1.05, 0.2],
    [-0.25, 0.68, -0.38],
    [0.42, 0.85, -0.25],
    [0.12, 0.55, 0.52],
  ] as const) {
    const flor = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), florRosaMat);
    flor.position.set(fx, fy, fz);
    arbustoFlor.add(flor);
  }
  grupo.add(arbustoFlor);

  // ── 3. Baños mirando hacia el oeste detrás de Copiado (477..506, 236..292) ─
  const techoBanos = new THREE.Group();
  techoBanos.name = 'techo-banos-copiado';
  {
    const [wxOeste] = aMundo(477, 264);
    const [wxEste] = aMundo(506, 264);
    const [rx1, rz1] = aMundo(474.4, 233.8);
    const [rx2, rz2] = aMundo(508, 294.4);
    const yBase = 4.24;
    const yTop = 6.38;
    const zMid = (rz1 + rz2) / 2;

    techoBanos.add(
      crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [rx2, yTop, zMid], [rx1, yTop, zMid], 2.8, 2.2, mat.tejaHito),
      crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [rx1, yTop, zMid], [rx2, yTop, zMid], 2.8, 2.2, mat.tejaHito),
      crearQuad3D([rx1, yBase - 0.07, rz1], [rx2, yBase - 0.07, rz1], [rx2, yTop - 0.07, zMid], [rx1, yTop - 0.07, zMid], 2.8, 2.2, cielorrasoMat),
      crearQuad3D([rx2, yBase - 0.07, rz2], [rx1, yBase - 0.07, rz2], [rx1, yTop - 0.07, zMid], [rx2, yTop - 0.07, zMid], 2.8, 2.2, cielorrasoMat),
      crearBarraEntre([rx1, yTop + 0.05, zMid], [rx2, yTop + 0.05, zMid], 0.26, mat.tejaCumbrera),
      crearBarraEntre([rx1, yBase - 0.06, rz1], [rx2, yBase - 0.06, rz1], 0.16, maderaOscuraMat),
      crearBarraEntre([rx1, yBase - 0.06, rz2], [rx2, yBase - 0.06, rz2], 0.16, maderaOscuraMat),
      // Hastiales blancos oeste (Foto 1) y este (Foto 2) con poste central y remates inclinados
      crearTriangulo3D([wxOeste, yBase, rz1 + 0.14], [wxOeste, yBase, rz2 - 0.14], [wxOeste, yTop - 0.04, zMid], [-1, 0, 0], mat.estuco),
      crearTriangulo3D([wxEste, yBase, rz1 + 0.14], [wxEste, yBase, rz2 - 0.14], [wxEste, yTop - 0.04, zMid], [1, 0, 0], mat.estuco),
      crearBarraEntre([wxOeste - 0.04, 2.9, zMid], [wxOeste - 0.04, yTop - 0.04, zMid], 0.14, maderaOscuraMat),
      crearBarraEntre([wxEste + 0.04, 2.9, zMid], [wxEste + 0.04, yTop - 0.04, zMid], 0.14, maderaOscuraMat),
      crearBarraEntre([rx1, yBase - 0.08, rz1], [rx1, yTop - 0.06, zMid], 0.12, maderaOscuraMat),
      crearBarraEntre([rx1, yBase - 0.08, rz2], [rx1, yTop - 0.06, zMid], 0.12, maderaOscuraMat),
    );

    // Pares oscuros expuestos bajo los aleros oeste y este (Foto 1)
    for (let i = 0; i < 9; i++) {
      const t = i / 8;
      const pzN = rz1 + 0.15 + t * (zMid - rz1 - 0.25);
      const py = yBase - 0.11 + t * (yTop - yBase);
      const pzS = rz2 - 0.15 - t * (rz2 - zMid - 0.25);
      techoBanos.add(
        crearBarraEntre([wxOeste, py, pzN], [rx1 + 0.05, py, pzN], 0.09, maderaOscuraMat),
        crearBarraEntre([wxOeste, py, pzS], [rx1 + 0.05, py, pzS], 0.09, maderaOscuraMat),
        crearBarraEntre([wxEste, py, pzN], [rx2 - 0.05, py, pzN], 0.09, maderaOscuraMat),
        crearBarraEntre([wxEste, py, pzS], [rx2 - 0.05, py, pzS], 0.09, maderaOscuraMat),
      );
    }

    // Anexo escalonado noroeste (475..498, 229..236, izquierda en Foto 1)
    techoBanos.add(
      crearTechoUnAguaMesh(475, 229, 498, 236, 2.95, 'N', {
        altura: 0.85,
        alero: { n: 1.4, s: 0, e: 0.8, o: 1.6 },
        materialTecho: mat.tejaHito,
        materialCumbrera: mat.tejaCumbrera,
        materialHastial: mat.estuco,
        materialMadera: maderaOscuraMat,
      }),
    );
  }
  registrarTechoColonial(techoBanos);
  grupo.add(techoBanos);

  // Anexo noroeste, zócalo/escalón oeste continuo, puertas y ventilas altas
  const [wxEsq, wzEsq] = aMundo(477, 292);
  grupo.add(
    crearBarraEntre([wxEsq, 0.66, wzEsq], [wxEsq, 4.24, wzEsq], 0.2, maderaOscuraMat),
    crearCajaPlanta(475, 229, 498, 236, 0.66, 2.29, mat.estuco),
    crearCajaPlanta(473.6, 229, 477.4, 292.4, 0, 0.66, mat.zocalo),
    crearCajaPlanta(477, 229, 498, 236, 0, 0.66, mat.zocalo),
    // Puerta de servicio angosta (anexo) + puerta negra Caballeros + plaquita (Foto 1)
    crearCajaPlanta(474.5, 231.5, 475.5, 235.5, 0.66, 1.8, maderaOscuraMat),
    crearCajaPlanta(476.4, 238, 477.4, 244.5, 0.66, 1.98, mat.hierro),
    crearCajaPlanta(476.6, 245, 477.2, 246.2, 1.95, 0.24, maderaOscuraMat),
    // Bandas de ventilación altas en cara sur
    crearCajaPlanta(481, 291.5, 503, 292.5, 2.85, 0.55, mat.vidrio),
  );

  // Mampara frontal blanca mirando al oeste con ranura superior de ventilación (Foto 1)
  const mamparaBanos = new THREE.Group();
  mamparaBanos.name = 'mampara-banos';
  mamparaBanos.add(
    crearCajaPlanta(474.2, 247, 477.2, 266, 0.66, 2.16, mat.estuco),
    crearCajaPlanta(476.2, 247, 477.2, 266, 2.82, 0.34, mat.vidrio),
  );
  grupo.add(mamparaBanos);

  // Cantero triangular delantero mirando al oeste con agaves, yucas y pipote azul (Foto 1)
  const canteroBanos = new THREE.Group();
  canteroBanos.name = 'cantero-banos';
  canteroBanos.add(
    crearExtrusionPoligono(
      [
        [473.6, 248],
        [473.6, 274],
        [467, 263],
      ],
      0.02,
      0.14,
      tierraMat,
    ),
    crearRosetaAgave(471.5, 253, 0.16, 1.0, agaveMat),
    crearRosetaAgave(469.8, 258.5, 0.16, 1.2, agaveMat),
    crearYucaBifurcada(471.2, 267, 0.16, mat.tronco, agaveMat),
  );
  for (const [idx, [px, py]] of (
    [
      [472.6, 249.6],
      [470.5, 254.2],
      [468.5, 258.8],
      [467.2, 263.0],
      [469.2, 266.8],
      [471.2, 270.6],
      [472.8, 273.6],
    ] as const
  ).entries()) {
    canteroBanos.add(crearPiedraLowPoly(px, py, 1.55, 0.02, idx + 201, piedraMats[idx % 2]!));
  }
  {
    const [bx, bz] = aMundo(472.6, 271.5);
    const pipote = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.92, 10), mat.zocalo);
    pipote.position.set(bx, 0.18 + 0.46, bz);
    pipote.castShadow = true;
    pipote.receiveShadow = true;
    const borde = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 10), mat.hierro);
    borde.position.set(bx, 0.18 + 0.92, bz);
    canteroBanos.add(pipote, borde);
  }
  grupo.add(canteroBanos);

  return grupo;
}
