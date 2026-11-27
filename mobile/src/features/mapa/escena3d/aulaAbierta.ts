import * as THREE from 'three';

import {
  COLOR_CAICO,
  COLOR_GRAVILLA,
  METROS_POR_PISO,
  aMundo,
} from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBancaParque,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearPiedraLowPoly,
  crearQuad3D,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarFarolAula(
  grupo: THREE.Group,
  x: number,
  yTop: number,
  z: number,
  materialMetal: THREE.Material,
) {
  const luzMat = new THREE.MeshStandardMaterial({
    color: '#FFE08A',
    emissive: '#FFBE42',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  const cadena = crearBarraEntre([x, yTop, z], [x, yTop - 0.9, z], 0.05, materialMetal);
  const farol = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), luzMat);
  farol.position.set(x, yTop - 1.06, z);
  const tapa = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.18, 6), materialMetal);
  tapa.position.set(x, yTop - 0.88, z);
  grupo.add(cadena, farol, tapa);
}

/**
 * Esculpe Aula Abierta como pabellón colonial abierto sin paredes sobre
 * plataforma elevada turquesa/caico, jardinera de piedra + 3 escalones azules
 * al sur, cerchas y pares expuestos sobre cielorraso blanco, y la plazoleta de
 * 3 bancos de madera bajo árboles/palmeras al norte.
 */
export function construirAulaAbierta(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'aula-abierta-hito';

  const maderaOscuraMat = new THREE.MeshStandardMaterial({
    color: '#3E2A20',
    roughness: 0.78,
  });
  const cielorrasoMat = new THREE.MeshStandardMaterial({
    color: '#FFFDF8',
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.8 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#F4EFE4', roughness: 0.82 });
  const gravillaMat = new THREE.MeshStandardMaterial({ color: COLOR_GRAVILLA, roughness: 0.88 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7A5B40', roughness: 0.92 });
  const piedraMats = [
    new THREE.MeshStandardMaterial({ color: '#7D776D', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#979084', roughness: 0.86, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#6B665D', roughness: 0.9, flatShading: true }),
  ] as const;
  const bancaGrisMat = new THREE.MeshStandardMaterial({
    color: '#59626E',
    roughness: 0.78,
    flatShading: true,
  });
  const pataGrisMat = new THREE.MeshStandardMaterial({
    color: '#3F4752',
    roughness: 0.75,
    flatShading: true,
  });
  const mesaMat = new THREE.MeshStandardMaterial({ color: '#C8A27A', roughness: 0.78 });

  // ── 1. Caminería norte, juntas de caico y borde de terraza ─────────────
  grupo.add(
    crearCajaPlanta(567, 298, 702, 314, 0, 0.05, concretoMat),
    crearCajaPlanta(567, 298, 666, 299.6, 0.01, 0.05, caicoMat),
  );
  for (let x = 574; x <= 694; x += 24) {
    grupo.add(crearCajaPlanta(x, 298.5, x + 1.5, 313.5, 0.01, 0.05, caicoMat));
  }
  for (let x = 528; x <= 682; x += 24) {
    grupo.add(crearCajaPlanta(x, 381, x + 1.5, 395, 0.01, 0.05, caicoMat));
  }

  // ── 2. Jardinera de piedra sur (70 % izq) + 3 escalones azules (30 % der) ─
  grupo.add(
    crearCajaPlanta(526, 379.5, 600, 385.5, 0, 0.66, piedraMats[0]),
    crearCajaPlanta(526, 379.5, 600, 385.5, 0.66, 0.07, caicoMat),
    crearCajaPlanta(527.5, 380.2, 598.5, 384.5, 0.56, 0.12, tierraMat),
  );

  for (let i = 0; i < 18; i++) {
    const px = 528 + i * 4.1;
    const pMat1 = piedraMats[i % piedraMats.length]!;
    const pMat2 = piedraMats[(i + 1) % piedraMats.length]!;
    grupo.add(
      crearPiedraLowPoly(px, 385.6, 2.3, 0.14, i + 3, pMat1),
      crearPiedraLowPoly(px + 1.6, 385.4, 2.0, 0.42, i + 29, pMat2),
    );
  }
  for (let j = 0; j < 2; j++) {
    grupo.add(crearPiedraLowPoly(526, 381 + j * 3.5, 2.1, 0.24, j + 51, piedraMats[j % 3]!));
  }
  for (const [idx, ax] of [532, 543, 554, 565, 576, 587, 596].entries()) {
    const arbusto = crearArbustoLowPoly(
      ax,
      382.2,
      2.35,
      idx % 2 === 0 ? mat.copaBrillante : mat.copaClara,
    );
    arbusto.position.y = 0.65;
    grupo.add(arbusto);
  }

  // 3 escalones amplios con contrahuella azul UNIMAR al sureste (Foto 1)
  grupo.add(
    crearCajaPlanta(602, 384.6, 632, 387.0, 0, 0.22, mat.zocalo),
    crearCajaPlanta(602, 384.6, 632, 387.0, 0.19, 0.05, concretoMat),
    crearCajaPlanta(602, 382.3, 632, 384.6, 0.22, 0.24, mat.zocalo),
    crearCajaPlanta(602, 382.3, 632, 384.6, 0.43, 0.05, concretoMat),
    crearCajaPlanta(602, 380.0, 632, 382.3, 0.46, 0.22, mat.zocalo),
    crearCajaPlanta(602, 380.0, 632, 382.3, 0.66, 0.05, caicoMat),
  );

  // Umbral norte continuo y canteros de esquina (Foto 2)
  grupo.add(
    crearCajaPlanta(536, 311.5, 622, 314.2, 0, 0.34, mat.zocalo),
    crearCajaPlanta(536, 311.5, 622, 314.2, 0.34, 0.05, caicoMat),
  );
  for (const [idx, cx] of [530, 627].entries()) {
    grupo.add(
      crearPiedraLowPoly(cx - 2, 311, 2.2, 0.04, idx + 70, piedraMats[0]!),
      crearPiedraLowPoly(cx + 2, 311, 2.0, 0.04, idx + 75, piedraMats[1]!),
      crearArbustoLowPoly(cx, 310.8, 2.2, mat.copaBrillante),
    );
  }

  // ── 3. Columnata abierta con pedestales octogonales azul UNIMAR ─────────
  const xsCols = [531, 555, 579, 603, 627] as const;
  const ysCols = [318, 376] as const;

  for (const cx of xsCols) {
    for (const cy of ysCols) {
      const [wx, wz] = aMundo(cx, cy);
      const pedestal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.48, 0.96, 8),
        mat.zocalo,
      );
      pedestal.position.set(wx, 0.7 + 0.48, wz);
      pedestal.castShadow = true;
      pedestal.receiveShadow = true;

      const poste = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.54, 0.32), maderaOscuraMat);
      poste.position.set(wx, 1.66 + 1.27, wz);
      poste.castShadow = true;
      poste.receiveShadow = true;

      const dirZ = cy === 318 ? 1 : -1;
      grupo.add(
        pedestal,
        poste,
        crearBarraEntre([wx, 3.35, wz], [wx, 4.1, wz + dirZ * 0.9], 0.14, maderaOscuraMat),
      );
      if (cx > 531) {
        grupo.add(crearBarraEntre([wx, 3.35, wz], [wx - 0.85, 4.1, wz], 0.14, maderaOscuraMat));
      }
      if (cx < 627) {
        grupo.add(crearBarraEntre([wx, 3.35, wz], [wx + 0.85, 4.1, wz], 0.14, maderaOscuraMat));
      }
    }
  }

  // Vigas solera perimetrales sobre columnas
  grupo.add(
    crearCajaPlanta(528, 317.3, 630, 318.7, 4.06, 0.24, maderaOscuraMat),
    crearCajaPlanta(528, 375.3, 630, 376.7, 4.06, 0.24, maderaOscuraMat),
    crearCajaPlanta(530.3, 318, 531.7, 376, 4.06, 0.24, maderaOscuraMat),
    crearCajaPlanta(626.3, 318, 627.7, 376, 4.06, 0.24, maderaOscuraMat),
  );

  // ── 4. Cubierta a dos aguas abierta con cielorraso blanco y pares expuestos ─
  const techoAula = new THREE.Group();
  techoAula.name = 'techo-aula-abierta';

  const [rx1, rz1] = aMundo(526 - 2.6, 314 - 2.4);
  const [rx2, rz2] = aMundo(632 + 2.6, 380 + 2.4);
  const yBase = METROS_POR_PISO + 0.04;
  const yTop = yBase + 2.14;
  const zMid = (rz1 + rz2) / 2;

  techoAula.add(
    crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [rx2, yTop, zMid], [rx1, yTop, zMid], 2.8, 2.2, mat.tejaHito),
    crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [rx1, yTop, zMid], [rx2, yTop, zMid], 2.8, 2.2, mat.tejaHito),
    // Cielorraso interior blanco limpio visible debajo de los faldones (sin z-fighting)
    crearQuad3D([rx1, yBase - 0.08, rz1], [rx2, yBase - 0.08, rz1], [rx2, yTop - 0.08, zMid], [rx1, yTop - 0.08, zMid], 2.8, 2.2, cielorrasoMat),
    crearQuad3D([rx2, yBase - 0.08, rz2], [rx1, yBase - 0.08, rz2], [rx1, yTop - 0.08, zMid], [rx2, yTop - 0.08, zMid], 2.8, 2.2, cielorrasoMat),
    // Cumbrera y fascias en madera oscura
    crearBarraEntre([rx1, yTop + 0.06, zMid], [rx2, yTop + 0.06, zMid], 0.28, mat.tejaCumbrera),
    crearBarraEntre([rx1, yBase - 0.06, rz1], [rx2, yBase - 0.06, rz1], 0.18, maderaOscuraMat),
    crearBarraEntre([rx1, yBase - 0.06, rz2], [rx2, yBase - 0.06, rz2], 0.18, maderaOscuraMat),
  );

  // 5 cerchas abiertas con tirante, pendolón y diagonales
  for (const cx of xsCols) {
    const [tx] = aMundo(cx, 347);
    techoAula.add(
      crearBarraEntre([tx, yBase, rz1 + 0.2], [tx, yBase, rz2 - 0.2], 0.18, maderaOscuraMat),
      crearBarraEntre([tx, yBase, zMid], [tx, yTop - 0.06, zMid], 0.16, maderaOscuraMat),
      crearBarraEntre([tx, yBase, zMid], [tx, (yBase + yTop) / 2, (zMid + rz1) / 2], 0.12, maderaOscuraMat),
      crearBarraEntre([tx, yBase, zMid], [tx, (yBase + yTop) / 2, (zMid + rz2) / 2], 0.12, maderaOscuraMat),
    );
  }

  // 13 pares de madera oscura expuestos debajo del cielorraso blanco (Fotos 1 y 2)
  const pares = 13;
  for (let i = 0; i < pares; i++) {
    const px = rx1 + 0.4 + (i / (pares - 1)) * (rx2 - rx1 - 0.8);
    techoAula.add(
      crearBarraEntre([px, yBase - 0.13, rz1 + 0.08], [px, yTop - 0.13, zMid], 0.11, maderaOscuraMat),
      crearBarraEntre([px, yBase - 0.13, rz2 - 0.08], [px, yTop - 0.13, zMid], 0.11, maderaOscuraMat),
    );
  }

  for (const fx of [555, 603]) {
    const [wx] = aMundo(fx, 347);
    agregarFarolAula(techoAula, wx, yBase, zMid, maderaOscuraMat);
  }

  registrarTechoColonial(techoAula);
  grupo.add(techoAula);

  // Mobiliario ligero sobre la plataforma (y = 0.70)
  const bancaNorte = crearBancaParque(543, 325, 0, maderaOscuraMat, maderaOscuraMat);
  bancaNorte.position.y = 0.7;
  grupo.add(
    bancaNorte,
    crearCajaPlanta(561, 345, 571, 351, 1.38, 0.08, mesaMat),
    crearCajaPlanta(562, 346, 563.2, 350, 0.7, 0.68, maderaOscuraMat),
    crearCajaPlanta(568.8, 346, 570, 350, 0.7, 0.68, maderaOscuraMat),
    crearCajaPlanta(591, 345, 601, 351, 1.38, 0.08, mesaMat),
    crearCajaPlanta(592, 346, 593.2, 350, 0.7, 0.68, maderaOscuraMat),
    crearCajaPlanta(598.8, 346, 600, 350, 0.7, 0.68, maderaOscuraMat),
  );

  // ── 5. Plazoleta de bancos al norte (a la derecha viniendo desde el estac.) ─
  grupo.add(
    crearExtrusionPoligono(
      [
        [588, 298],
        [592, 284],
        [606, 278],
        [626, 277],
        [644, 281],
        [654, 289],
        [658, 298],
      ],
      0,
      0.045,
      gravillaMat,
    ),
  );

  const piedrasPlazoleta: readonly [number, number][] = [
    [591, 284],
    [597, 279],
    [606, 276],
    [616, 275],
    [627, 275],
    [637, 277],
    [645, 280],
    [651, 285],
    [655, 290],
    [658, 295],
  ];
  piedrasPlazoleta.forEach(([px, py], i) => {
    grupo.add(crearPiedraLowPoly(px, py, 2.2, 0.02, i + 101, piedraMats[i % piedraMats.length]!));
  });

  const bancasPlazoleta: readonly [string, number, number, number][] = [
    ['banca-parque-aula-1', 606, 284, 0.05],
    ['banca-parque-aula-2', 626, 283, -0.22],
    ['banca-parque-aula-3', 644, 290, -1.05],
  ];
  for (const [nombre, bx, by, rotY] of bancasPlazoleta) {
    const banca = crearBancaParque(bx, by, rotY, bancaGrisMat, pataGrisMat, 3.5);
    banca.name = nombre;
    grupo.add(banca);
  }

  // Árbol frondoso, 2 palmeras arqueadas, arbustos y farol de platillo (Foto 3)
  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };
  grupo.add(
    crearArbolRealista(596, 274, 11.5, 'frondoso', 91, matArbol),
    crearArbolRealista(652, 272, 10, 'palmera', 92, matArbol),
    crearArbolRealista(665, 290, 10.5, 'palmera', 93, matArbol),
    crearArbustoLowPoly(590, 282, 2.4, mat.copaBrillante),
    crearArbustoLowPoly(642, 274, 2.3, mat.copaClara),
    crearArbustoLowPoly(659, 282, 2.4, mat.copaBrillante),
  );

  {
    const [fx, fz] = aMundo(658, 296);
    const luzFarolMat = new THREE.MeshStandardMaterial({
      color: '#FFF2B8',
      emissive: '#FFD05B',
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const platillo = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.14, 10), pataGrisMat);
    platillo.position.set(fx, 3.82, fz);
    platillo.castShadow = true;
    const foco = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), luzFarolMat);
    foco.position.set(fx, 3.72, fz);
    grupo.add(
      crearBarraEntre([fx, 0, fz], [fx, 3.8, fz], 0.11, pataGrisMat, true),
      platillo,
      foco,
    );
  }

  return grupo;
}
