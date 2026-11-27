import * as THREE from 'three';

import { LUGARES } from '../datos/campus';
import type { Lugar, Punto } from '../types';
import {
  COLOR_BOSQUE,
  COLOR_ESTUCO,
  COLOR_GRAVILLA,
  COLOR_TERRENO,
  METROS_POR_PISO,
  aMundo,
  alturaMetros3D,
} from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBancaParque,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
  crearVehiculo,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';
import { crearTexturaCancha, crearTexturaPisoAulaAbierta } from './texturas';

interface PabellonBase {
  rect: readonly [number, number, number, number];
  pisos: 1 | 2 | 3;
  emblematico?: boolean;
  escalera?: readonly [number, number, number, number];
}

/** Pabellones restantes (Sectores 2–8) en estilo low-poly cálido. */
const PABELLONES_BASE: readonly PabellonBase[] = [
  { rect: [205, 11, 390, 60], pisos: 1 },
  { rect: [209, 66, 274, 111], pisos: 1 },
  { rect: [411, 10, 598, 96], pisos: 3, escalera: [404, 40, 411, 68] },
  { rect: [274, 124, 390, 212], pisos: 1 },
  { rect: [411, 117, 566, 212], pisos: 1 },
  { rect: [588, 106, 683, 248], pisos: 1 },
  { rect: [404, 399, 508, 466], pisos: 1 },
  { rect: [525, 400, 667, 466], pisos: 1, emblematico: true },
  { rect: [264, 455, 386, 559], pisos: 1 },
  { rect: [404, 482, 508, 520], pisos: 1 },
  { rect: [404, 520, 508, 560], pisos: 2, escalera: [397, 526, 404, 552] },
  { rect: [525, 482, 667, 561], pisos: 2, escalera: [667, 504, 674, 532] },
  // Franja sur: bloques restantes aún sin modelado propio
];

const QUEBRADA: readonly Punto[] = [
  [158, -10],
  [165, 65],
  [154, 145],
  [172, 225],
  [160, 315],
  [174, 395],
  [206, 470],
  [222, 550],
  [254, 635],
  [294, 756],
];

function cintaPts(pts: readonly Punto[], halfWidth: number): Punto[] {
  const izq: Punto[] = [];
  const der: Punto[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(pts.length - 1, i + 1)]!;
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.max(0.001, Math.hypot(dx, dy));
    const nx = (-dy / len) * halfWidth;
    const ny = (dx / len) * halfWidth;
    const actual = pts[i]!;
    izq.push([actual[0] + nx, actual[1] + ny]);
    der.push([actual[0] - nx, actual[1] - ny]);
  }
  return [...izq, ...der.reverse()];
}

const CAMINERIAS: readonly [number, number, number, number][] = [
  [250, 112, 266, 452],
  [391, 8, 406, 230],
  [391, 362, 404, 578],
  [454, 214, 474, 396],
  [567, 102, 587, 312],
  [509, 396, 524, 576],
  [486, 574, 510, 696],
  [684, 48, 702, 312],
  [668, 376, 686, 576],
  [88, 395, 114, 434],
  [92, 418, 258, 434],
  [250, 97, 702, 115],
  [250, 214, 586, 231],
  [380, 274, 586, 313],
  [250, 364, 526, 388],
  [522, 380, 718, 396],
  [391, 467, 684, 481],
  [250, 561, 684, 576],
  [486, 658, 782, 680],
  [496, 636, 524, 697],
  [106, 432, 122, 500],
  [189, 556, 254, 572],
];

const PLAZAS_GRAVILLA: readonly [number, number, number, number][] = [
  [468, 304, 524, 382],
  [268, 366, 386, 444],
  [672, 316, 712, 364],
];

/**
 * Polígonos retranqueados de muros interiores respecto al perímetro del techo
 * para crear galerías y pórticos abiertos transitables visibles desde afuera.
 */
const POLIGONO_MURO_GALERIA: Readonly<Record<string, readonly Punto[]>> = {
  caja: [
    [768, 191],
    [834, 191],
    [834, 256],
    [768, 256],
  ],
  administracion: [
    [805, 106],
    [882, 106],
    [882, 252],
    [834, 252],
    [834, 186],
    [805, 186],
  ],
  seguridad: [
    [902, 260],
    [918, 260],
    [918, 334],
    [902, 334],
  ],
  'centro-copiado': [
    [506, 254],
    [563, 254],
    [563, 290],
    [506, 290],
  ],
  'banos-copiado': [
    [477, 236],
    [506, 236],
    [506, 292],
    [477, 292],
  ],
  'servicio-comunitario': [
    [282, 318],
    [315, 318],
    [315, 361],
    [282, 361],
  ],
  innovar: [
    [452, 698],
    [492, 698],
    [492, 714],
    [510, 714],
    [510, 720],
    [452, 720],
  ],
  pev: [
    [510, 714],
    [552, 714],
    [552, 698],
    [567, 698],
    [567, 720],
    [510, 720],
  ],
  cst: [
    [511, 588],
    [548, 588],
    [548, 606],
    [511, 606],
  ],
  'decanato-derecho': [
    [548, 588],
    [617, 588],
    [617, 606],
    [548, 606],
  ],
  'lab-4': [
    [511, 606],
    [548, 606],
    [548, 618],
    [511, 618],
  ],
  'decanato-humanidades': [
    [345, 577],
    [378, 577],
    [378, 613],
    [345, 613],
  ],
  'secretaria-general': [
    [355, 626],
    [406, 626],
    [406, 650],
    [355, 650],
  ],
  'aula-extension': [
    [406, 580],
    [448, 580],
    [448, 650],
    [406, 650],
  ],
};

const ALTURA_MURO_PERSONALIZADA: Readonly<Record<string, number>> = {
  'centro-copiado': 3.45,
  biblioteca: 3.75,
  'servicio-comunitario': 3.75,
  'centro-idiomas': 3.75,
  'recursos-humanos': 3.85,
  'secretaria-general': 3.85,
  'aula-extension': 3.85,
};

const COLOR_MURO_PERSONALIZADO: Readonly<Record<string, string>> = {
  innovar: '#B39872',
  pev: '#B39872',
  'consejo-superior': '#B39872',
};

const SIN_ZOCALO_AZUL = new Set(['innovar', 'pev', 'consejo-superior']);

export interface RegistroLugarMesh {
  lugar: Lugar;
  mallaBase: THREE.Mesh;
  materialBase: THREE.MeshStandardMaterial;
  colorNormal: string;
}

/**
 * Construye el terreno cálido, el río turquesa, las canchas, los volúmenes interactivos
 * de los 77 lugares y las cubiertas inclinadas low-poly de los sectores 2–8.
 */
export function construirBaseCampus(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): {
  grupo: THREE.Group;
  registros: RegistroLugarMesh[];
  mallasInteractivas: THREE.Mesh[];
} {
  const grupo = new THREE.Group();
  grupo.name = 'campus-base';

  const canchaTex = crearTexturaCancha();
  const pisoAulaTex = crearTexturaPisoAulaAbierta();

  const terrenoMat = new THREE.MeshStandardMaterial({
    color: COLOR_TERRENO,
    roughness: 0.92,
  });
  const bosqueMat = new THREE.MeshStandardMaterial({ color: COLOR_BOSQUE, roughness: 0.9 });
  const camineriaMat = new THREE.MeshStandardMaterial({ color: '#F5EFE2', roughness: 0.84 });
  const plazaMat = new THREE.MeshStandardMaterial({ color: COLOR_GRAVILLA, roughness: 0.88 });
  const rioOrillaMat = new THREE.MeshStandardMaterial({ color: '#A4E5F5', roughness: 0.65 });
  const rioAguaMat = new THREE.MeshStandardMaterial({
    color: '#4CC2E6',
    roughness: 0.25,
    metalness: 0.08,
  });
  const puenteMat = new THREE.MeshStandardMaterial({ color: '#E8DAC4', roughness: 0.84 });
  const chapaMat = new THREE.MeshStandardMaterial({
    color: '#EDF2F7',
    roughness: 0.45,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  const metalGrisMat = new THREE.MeshStandardMaterial({ color: '#6E8299', roughness: 0.55, metalness: 0.25 });
  const ladrilloMat = new THREE.MeshStandardMaterial({ color: '#C85E3B', roughness: 0.8 });
  const balconMat = new THREE.MeshStandardMaterial({ color: '#FFFBF4', roughness: 0.82 });

  grupo.add(
    crearCajaPlanta(-12, -14, 928, 756, -0.1, 0.1, terrenoMat),
    crearExtrusionPoligono(cintaPts(QUEBRADA, 42), -0.02, 0.03, bosqueMat),
    crearExtrusionPoligono(
      [
        [12, 436],
        [248, 436],
        [248, 728],
        [12, 728],
      ],
      -0.02,
      0.03,
      bosqueMat,
    ),
    crearExtrusionPoligono(cintaPts(QUEBRADA, 14), -0.01, 0.03, rioOrillaMat),
    crearExtrusionPoligono(cintaPts(QUEBRADA, 7.5), 0, 0.04, rioAguaMat),
    crearCajaPlanta(156, 416, 204, 436, 0.04, 0.14, puenteMat),
    crearCajaPlanta(156, 415, 204, 417, 0.18, 0.9, mat.madera),
    crearCajaPlanta(156, 435, 204, 437, 0.18, 0.9, mat.madera),
    crearCajaPlanta(-26, 254, 12, 302, -0.01, 0.03, puenteMat),
    crearCajaPlanta(26, 500, 104, 632, 0.01, 0.06, metalGrisMat),
  );

  for (const [x1, y1, x2, y2] of CAMINERIAS) {
    grupo.add(crearCajaPlanta(x1, y1, x2, y2, 0, 0.05, camineriaMat));
  }
  for (const [x1, y1, x2, y2] of PLAZAS_GRAVILLA) {
    grupo.add(crearCajaPlanta(x1, y1, x2, y2, 0, 0.04, plazaMat));
  }

  for (const y of [504, 545, 586, 626]) {
    grupo.add(
      crearCajaPlanta(25, y, 29, y + 4, 0, 5.4, metalGrisMat),
      crearCajaPlanta(101, y, 105, y + 4, 0, 5.4, metalGrisMat),
    );
  }
  {
    const [bx1, bz1] = aMundo(22, 495);
    const [bx2, bz2] = aMundo(108, 637);
    const ancho = bx2 - bx1;
    const largo = bz2 - bz1;
    const radio = ancho / 2;
    const boveda = new THREE.Mesh(
      new THREE.CylinderGeometry(radio, radio, largo, 16, 1, true, -Math.PI / 2, Math.PI),
      chapaMat,
    );
    boveda.rotation.x = Math.PI / 2;
    boveda.scale.set(1, 1, 0.32);
    boveda.position.set((bx1 + bx2) / 2, 5.3, (bz1 + bz2) / 2);
    boveda.castShadow = true;
    boveda.receiveShadow = true;
    grupo.add(boveda);
  }

  const registros: RegistroLugarMesh[] = [];
  const mallasInteractivas: THREE.Mesh[] = [];

  for (const lugar of LUGARES) {
    const h = ALTURA_MURO_PERSONALIZADA[lugar.id] ?? alturaMetros3D(lugar);
    if (lugar.pisos === 0) {
      const colorNormal =
        lugar.id === 'canchas'
          ? '#46A662'
          : lugar.id === 'estacionamiento'
            ? COLOR_GRAVILLA
            : '#E4DDD0';

      const materialBase =
        lugar.id === 'canchas' && canchaTex
          ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: canchaTex, roughness: 0.85 })
          : new THREE.MeshStandardMaterial({ color: colorNormal, roughness: 0.88 });

      const mallaBase = crearExtrusionPoligono(lugar.poligono, 0.005, 0.028, materialBase);
      mallaBase.userData.lugarId = lugar.id;
      grupo.add(mallaBase);
      registros.push({ lugar, mallaBase, materialBase, colorNormal });
      mallasInteractivas.push(mallaBase);
      continue;
    }

    if (lugar.id === 'aula-abierta') {
      const colorNormal = '#58AEB0';
      const materialBase = pisoAulaTex
        ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: pisoAulaTex, roughness: 0.78 })
        : new THREE.MeshStandardMaterial({ color: colorNormal, roughness: 0.78 });
      const mallaBase = crearExtrusionPoligono(lugar.poligono, 0.02, 0.68, materialBase);
      mallaBase.userData.lugarId = lugar.id;
      grupo.add(mallaBase);
      registros.push({ lugar, mallaBase, materialBase, colorNormal });
      mallasInteractivas.push(mallaBase);
      continue;
    }

    const poligonoMuro = POLIGONO_MURO_GALERIA[lugar.id] ?? lugar.poligono;
    const colorMuro = COLOR_MURO_PERSONALIZADO[lugar.id] ?? COLOR_ESTUCO;
    const sinZocalo = SIN_ZOCALO_AZUL.has(lugar.id);

    if (!sinZocalo) {
      const zocalo = crearExtrusionPoligono(poligonoMuro, 0, 0.66, mat.zocalo);
      zocalo.userData.esZocalo = true;
      grupo.add(zocalo);
    }

    const materialBase = new THREE.MeshStandardMaterial({
      color: colorMuro,
      roughness: 0.84,
    });
    const baseY = sinZocalo ? 0 : 0.66;
    const mallaBase = crearExtrusionPoligono(poligonoMuro, baseY, Math.max(0.5, h - baseY), materialBase);
    mallaBase.userData.lugarId = lugar.id;
    grupo.add(mallaBase);
    registros.push({ lugar, mallaBase, materialBase, colorNormal: colorMuro });
    mallasInteractivas.push(mallaBase);
  }

  grupo.add(crearCajaPlanta(18, 270, 112, 286, 0.04, 0.14, bosqueMat));
  const carrosEst: readonly [number, number, string][] = [
    [38, 208, '#5B6E87'],
    [74, 208, '#FFFDF7'],
    [102, 208, '#E86A58'],
    [52, 250, '#3B82F6'],
    [90, 250, '#FFFDF7'],
    [36, 340, '#F2B84B'],
    [72, 340, '#49B0A4'],
    [100, 380, '#FFFDF7'],
  ];
  for (const [cx, cy, color] of carrosEst) {
    grupo.add(
      crearVehiculo(cx, cy, 0, color, 'auto', {
        vidrio: mat.vidrio,
        llanta: mat.llanta,
        zocaloAzul: mat.zocalo,
      }),
    );
  }

  for (const p of PABELLONES_BASE) {
    const [x1, y1, x2, y2] = p.rect;
    const hWall = p.pisos * METROS_POR_PISO;

    for (let nivel = 1; nivel < p.pisos; nivel++) {
      const z = nivel * METROS_POR_PISO;
      const entrepiso = new THREE.Group();
      entrepiso.add(
        crearCajaPlanta(x1 - 0.9, y1 - 0.9, x2 + 0.9, y2 + 0.9, z - 0.42, 0.34, mat.madera),
        crearCajaPlanta(x1 - 0.5, y1 - 0.5, x2 + 0.5, y2 + 0.5, z - 0.08, 0.5, balconMat),
      );
      registrarTechoColonial(entrepiso);
      grupo.add(entrepiso);
    }

    if (p.escalera) {
      const [sx1, sy1, sx2, sy2] = p.escalera;
      const tramos = 3;
      const hMax = Math.min(2, p.pisos - 1) * METROS_POR_PISO;
      const dy = (sy2 - sy1) / tramos;
      for (let i = 0; i < tramos; i++) {
        grupo.add(crearCajaPlanta(sx1, sy1 + i * dy, sx2, sy1 + (i + 1) * dy, 0, ((i + 1) / tramos) * hMax, ladrilloMat));
      }
    }

    if (p.emblematico) {
      const emblematico = new THREE.Group();
      emblematico.add(
        crearTechoCuatroAguasMesh(x1, y1, x2, y2, hWall, {
          altura: 2.1,
          materialTecho: mat.tejaHito,
          materialCumbrera: mat.tejaCumbrera,
          materialMadera: mat.madera,
        }),
        crearCajaPlanta(x1 + 30, y1 + 16, x2 - 30, y2 - 16, hWall + 0.8, 2.0, mat.estuco),
        crearCajaPlanta(x2 - 30.2, y1 + 24, x2 - 29.0, y1 + 31, hWall + 1.3, 1.1, mat.vidrio),
        crearCajaPlanta(x2 - 30.2, y2 - 31, x2 - 29.0, y2 - 24, hWall + 1.3, 1.1, mat.vidrio),
        crearTechoDosAguasMesh(x1 + 30, y1 + 16, x2 - 30, y2 - 16, hWall + 2.8, {
          eje: 'x',
          altura: 1.8,
          materialTecho: mat.tejaHito,
          materialCumbrera: mat.tejaCumbrera,
          materialHastial: mat.estuco,
          materialMadera: mat.madera,
        }),
        crearTechoDosAguasMesh(x2 - 6, y1 + 20, x2 + 10, y2 - 20, hWall - 0.1, {
          eje: 'x',
          altura: 1.5,
          materialTecho: mat.tejaHito,
          materialCumbrera: mat.tejaCumbrera,
          materialHastial: mat.estuco,
          materialMadera: mat.madera,
          abierto: true,
        }),
      );
      registrarTechoColonial(emblematico);
      grupo.add(emblematico);
    } else {
      const techo = crearTechoDosAguasMesh(x1, y1, x2, y2, hWall, {
        altura: 2.15,
        materialTecho: mat.tejaSec,
        materialCumbrera: mat.tejaCumbrera,
        materialHastial: mat.estuco,
        materialMadera: mat.madera,
      });
      registrarTechoColonial(techo);
      grupo.add(techo);
    }
  }

  const bancas: readonly [number, number][] = [
    [486, 326],
    [504, 348],
    [486, 366],
    [294, 384],
    [320, 386],
    [348, 382],
    [306, 408],
    [338, 412],
  ];
  for (const [bx, by] of bancas) {
    grupo.add(crearBancaParque(bx, by, 0, mat.madera, mat.hierro));
  }

  // Arbustos low-poly en las plazas internas
  for (const [ax, ay] of [
    [474, 314],
    [516, 370],
    [276, 374],
    [374, 434],
  ] as const) {
    grupo.add(crearArbustoLowPoly(ax, ay, 2.6, mat.copaBrillante));
  }

  const arbolesBase: readonly [number, number, number, 'frondoso' | 'palmera' | 'flamboyan'][] = [
    [130, 32, 14, 'frondoso'],
    [144, 86, 13, 'frondoso'],
    [126, 142, 14, 'frondoso'],
    [184, 52, 13, 'frondoso'],
    [192, 128, 12, 'frondoso'],
    [142, 206, 13, 'frondoso'],
    [196, 208, 13, 'frondoso'],
    [136, 274, 14, 'frondoso'],
    [196, 294, 13, 'frondoso'],
    [142, 348, 13, 'frondoso'],
    [198, 366, 13, 'frondoso'],
    [138, 456, 13, 'frondoso'],
    [216, 464, 14, 'frondoso'],
    [222, 540, 14, 'frondoso'],
    [234, 614, 14, 'frondoso'],
    [264, 682, 15, 'frondoso'],
    [124, 682, 14, 'frondoso'],
    [172, 704, 13, 'frondoso'],
    [214, 692, 13, 'frondoso'],
    [54, 680, 14, 'frondoso'],
    [28, 278, 10, 'palmera'],
    [48, 278, 10, 'palmera'],
    [68, 278, 10, 'palmera'],
    [88, 278, 10, 'palmera'],
    [106, 278, 10, 'palmera'],
    [318, 82, 12, 'frondoso'],
    [358, 80, 10, 'palmera'],
    [490, 336, 11, 'frondoso'],
    [490, 372, 10, 'palmera'],
    [622, 28, 12, 'frondoso'],
    [664, 30, 12, 'frondoso'],
    [352, 422, 12, 'frondoso'],
    [286, 428, 10, 'palmera'],
    [634, 654, 12, 'frondoso'],
    [735, 658, 12, 'frondoso'],
  ];
  arbolesBase.forEach(([ax, ay, rad, tipo], idx) => {
    grupo.add(
      crearArbolRealista(ax, ay, rad, tipo, idx + 40, {
        tronco: mat.tronco,
        copaOscura: mat.copaOscura,
        copaClara: mat.copaClara,
        copaBrillante: mat.copaBrillante,
        copaFlor: mat.copaFlor,
        palma: mat.palma,
      }),
    );
  });

  return { grupo, registros, mallasInteractivas };
}
