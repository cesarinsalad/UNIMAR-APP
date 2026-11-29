import * as THREE from 'three';

import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBancaParque,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearQuad3D,
  crearTechoDosAguasMesh,
  crearTriangulo3D,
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

function crearQuadVertical(
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number],
  material: THREE.Material,
): THREE.Mesh {
  const pos = new Float32Array([
    ...p0, ...p1, ...p2,
    ...p0, ...p2, ...p3,
  ]);
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geom.computeVertexNormals();
  const m = new THREE.Mesh(geom, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function crearVitralTriangular(
  xCara: number,
  orientacion: 'E' | 'O',
  yCentro: number,
  zBase: number,
  anchoTotal: number,
  altoMax: number,
  vidrioVitralMat: THREE.Material,
  hierroMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const sign = orientacion === 'E' ? 1 : -1;
  const xGlass = xCara + sign * 0.14;
  const xFrame = xCara + sign * 0.18;

  for (const dir of [-1, 1] as const) {
    const yExt = yCentro + dir * (anchoTotal / 2);
    const yInt = yCentro + dir * 0.6;
    const zBot = zBase + 0.12;
    const zTopExt = zBase + 0.58;
    const zTopInt = zBase + altoMax - 0.14;

    const [wxG, wzExt] = aMundo(xGlass, yExt);
    const [, wzInt] = aMundo(xGlass, yInt);
    const [wxF] = aMundo(xFrame, yExt);

    g.add(
      crearQuadVertical(
        [wxG, zBot, wzExt],
        [wxG, zBot, wzInt],
        [wxG, zTopInt, wzInt],
        [wxG, zTopExt, wzExt],
        vidrioVitralMat,
      ),
      crearBarraEntre([wxF, zBot, wzExt], [wxF, zBot, wzInt], 0.04, hierroMat),
      crearBarraEntre([wxF, zBot, wzInt], [wxF, zTopInt, wzInt], 0.04, hierroMat),
      crearBarraEntre([wxF, zTopInt, wzInt], [wxF, zTopExt, wzExt], 0.04, hierroMat),
      crearBarraEntre([wxF, zTopExt, wzExt], [wxF, zBot, wzExt], 0.04, hierroMat),
    );

    // Retícula metálica interior
    for (const frac of [0.34, 0.68]) {
      const zH = zBot + frac * (zTopExt - zBot + 0.18);
      const zIntH = zBot + frac * (zTopInt - zBot);
      g.add(crearBarraEntre([wxF, zH, wzExt], [wxF, zIntH, wzInt], 0.022, hierroMat));
    }
    for (const t of [0.34, 0.68]) {
      const wzM = wzExt + t * (wzInt - wzExt);
      const zTopM = zTopExt + t * (zTopInt - zTopExt);
      g.add(crearBarraEntre([wxF, zBot, wzM], [wxF, zTopM, wzM], 0.022, hierroMat));
    }
  }
  return g;
}

function crearArbustoConico(
  x: number,
  y: number,
  radio: number,
  alto: number,
  matCopa: THREE.Material,
  troncoMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0, wz);

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.35, 6), troncoMat);
  tronco.position.y = 0.175;
  tronco.castShadow = true;

  const cono1 = new THREE.Mesh(new THREE.ConeGeometry(radio, alto * 0.72, 7), matCopa);
  cono1.position.y = 0.28 + alto * 0.36;
  cono1.castShadow = true;
  cono1.receiveShadow = true;

  const cono2 = new THREE.Mesh(new THREE.ConeGeometry(radio * 0.72, alto * 0.56, 7), matCopa);
  cono2.position.y = 0.28 + alto * 0.66;
  cono2.rotation.y = 0.45;
  cono2.castShadow = true;
  cono2.receiveShadow = true;

  g.add(tronco, cono1, cono2);
  return g;
}

/**
 * Esculpe el Pabellón Emblemático (`525..667, 400..466`: Sala de Juicios, Aulas 15, 16 y 17,
 * Laboratorios 1 y 2) y la ramada de trinitarias entre A-17 y A-18 (`642..669, 466..482`):
 * - `techo-emblematico`: cubierta colonial principal, frontón saliente sobre la puerta de A-17 y
 *   cuerpo superior de Sala de Juicios (`vitral-sala-juicios`) con el icónico ventanal doble triangular.
 * - `fachada-emblematico`: frente este con puertas de A-17 (centro) y A-16 (extremo norte), fachada norte de A-15
 *   hacia Aula Abierta, ventanas enrejadas y cerramientos coloniales en sur, norte y oeste.
 * - `ramada-a17-a18`: pérgola sombreada cubierta de ramas y trinitarias fucsia entre A-17 y A-18.
 * - `entorno-emblematico`: pasillo este con caico, frente norte de A-15 con rampa y palmeritas, rejilla, papelera, arbolito y cipreses.
 */
export function construirBloqueEmblematico(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueEmblematico';

  const concretoClaroMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const tierraMat = new THREE.MeshLambertMaterial({ color: '#9E7C57' });
  const cespedMat = new THREE.MeshLambertMaterial({ color: '#6E9450' });
  const vitralMat = new THREE.MeshLambertMaterial({ color: '#2E4B63', side: THREE.DoubleSide });
  const tuyaVerdeMat = new THREE.MeshLambertMaterial({ color: '#6DA638' });
  const florTrinitariaMat = new THREE.MeshLambertMaterial({ color: '#D13D90' });
  const piedraOscuraMat = new THREE.MeshLambertMaterial({ color: '#4A5560' });
  const rejillaAzulMat = new THREE.MeshLambertMaterial({ color: '#2B5B84' });
  const papeleraMat = new THREE.MeshLambertMaterial({ color: '#25292E' });
  const placaDoradaMat = new THREE.MeshLambertMaterial({ color: '#E2BA4A' });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F0ECE3', side: THREE.DoubleSide });
  const estucoDobleMat = new THREE.MeshLambertMaterial({ color: mat.estuco.color, side: THREE.DoubleSide });
  const pisoTerracotaMat = new THREE.MeshLambertMaterial({ color: '#8F3F2B' });
  const placaAzulMat = new THREE.MeshLambertMaterial({ color: '#1E66B5' });
  const acGrisMat = new THREE.MeshLambertMaterial({ color: '#9DA5AD' });
  const florRojaMat = new THREE.MeshLambertMaterial({ color: '#C93A3A' });
  const vidrioFarolMat = new THREE.MeshLambertMaterial({ color: '#FFF2B8' });
  const cartelVerdeMat = new THREE.MeshLambertMaterial({ color: '#4A8E58' });

  // =========================================================================
  // 1. TECHOS Y VENTANAL ICÓNICO DE SALA DE JUICIOS (`techo-emblematico`)
  // =========================================================================
  const techoGrupo = new THREE.Group();
  techoGrupo.name = 'techo-emblematico';

  // 1. Cubierta perimetral de 1 piso (`base = 3.65`, `zTop = 5.70` en `y = 433`, sin faldón oeste)
  const [x522_8, zN] = aMundo(522.8, 397.8);
  const [x525, z400] = aMundo(525, 400);
  const [x532, z412] = aMundo(532, 412);
  const [x570, zS] = aMundo(570, 468.2);
  const [xE, zMid] = aMundo(669.6, 433);
  const [xHipE] = aMundo(635.8, 433);
  const [, rz1W] = aMundo(570, 410.2);
  const [, rz2W] = aMundo(570, 468.4);
  const zMidW = (rz1W + rz2W) / 2;

  techoGrupo.add(
    // Faldón norte principal (`x = 532..669.6, y = 397.8..433`)
    crearQuad3D([x532, 3.65, zN], [xE, 3.65, zN], [xHipE, 5.7, zMid], [x532, 5.7, zMid], 4.5, 2.2, mat.tejaHito),
    // Esquina NW coplanar terminando estrictamente en `y = 412` (sin entrar al balcón)
    crearQuad3D([x522_8, 3.65, zN], [x532, 3.65, zN], [x532, 4.48, z412], [x522_8, 4.48, z412], 1.2, 1.4, mat.tejaHito),
    crearTriangulo3D([x525, 3.65, z400], [x525, 3.65, z412], [x525, 4.48, z412], [-1, 0, 0], mat.estuco),
    crearCajaPlanta(525, 411.8, 532, 412.2, 3.65, 0.82, mat.estuco),
    // Faldón sur (`x = 570..669.6, y = 433..468.2`) y faldón este de 4 aguas (`x = 635.8..669.6`)
    crearQuad3D([xE, 3.65, zS], [x570, 3.65, zS], [x570, 5.7, zMid], [xHipE, 5.7, zMid], 3.8, 2.2, mat.tejaHito),
    crearTriangulo3D([xE, 3.65, zN], [xE, 3.65, zS], [xHipE, 5.7, zMid], [0.7, 0.7, 0], mat.tejaHito),
    // Remates de alero de madera de la cubierta de 1 piso
    crearBarraEntre([x522_8, 3.6, zN], [xE, 3.6, zN], 0.16, mat.madera),
    crearBarraEntre([x570, 3.6, zS], [xE, 3.6, zS], 0.16, mat.madera),
    crearBarraEntre([xE, 3.6, zN], [xE, 3.6, zS], 0.16, mat.madera),
    crearBarraEntre([x522_8, 3.6, zN], [x522_8, 4.43, z412], 0.14, mat.madera),

    // 2. Cuerpo oeste de 2 pisos unificado (`x = 532..570, y = 412..466`)
    crearCajaPlanta(532, 412, 570, 433, 3.65, 3.3, mat.estuco),
    crearTechoDosAguasMesh(532, 412, 570, 466, 6.95, {
      eje: 'x',
      altura: 2.15,
      alero: { n: 1.8, s: 2.4, e: 0, o: 1.6 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    // Hastial este cerrado en `x = 570`
    crearTriangulo3D([x570, 6.95, rz1W + 0.12], [x570, 6.95, rz2W - 0.12], [x570, 9.06, zMidW], [1, 0, 0], mat.estuco),

    // 3. Techo del pórtico 2 pisos (`522..532, 412..424`, bajo el alero oeste del cuerpo principal)
    crearTechoDosAguasMesh(522, 412, 532, 424, 6.3, {
      eje: 'x',
      altura: 0.7,
      alero: { n: 1.6, s: 0, e: 0, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    // Frontón saliente sobre la puerta de A-17 (`648..667, 424..442`)
    crearTechoDosAguasMesh(648, 424, 667, 442, 3.65, {
      eje: 'x',
      altura: 2.0,
      alero: { n: 1.0, s: 1.0, e: 2.4, o: 0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    // Pequeño guardapolvo de teja horizontal sobre la puerta de A-17
    crearCajaPlanta(667, 425, 670, 441, 3.52, 0.14, mat.tejaHito),
  );

  // Sofito blanco y cabrios bajo el alero sur del cuerpo oeste (`530.4..570, 466..468.4`)
  const [swxO, swzN] = aMundo(530.4, 466);
  const [swxE, swzS] = aMundo(570, 468.4);
  techoGrupo.add(
    crearQuad3D([swxO, 6.9, swzN], [swxE, 6.9, swzN], [swxE, 6.9, swzS], [swxO, 6.9, swzS], 2.0, 1.5, sofitoBlancoMat),
  );
  for (let i = 0; i < 8; i++) {
    const cx = 532 + (i / 7) * 36;
    const [wx] = aMundo(cx, 466);
    techoGrupo.add(crearBarraEntre([wx, 6.85, swzN], [wx, 6.85, swzS], 0.04, mat.madera));
  }

  // Faldón inclinado descendente sobre la escalera oeste (`520.2..532.2, 424..439`)
  const [exO, ezTop] = aMundo(520.2, 424);
  const [exE, ezBot] = aMundo(532.2, 439);
  techoGrupo.add(
    crearQuad3D([exO, 6.3, ezTop], [exE, 6.3, ezTop], [exE, 4.85, ezBot], [exO, 4.85, ezBot], 2.4, 2.2, mat.tejaHito),
    crearQuad3D([exO, 6.24, ezTop], [exE, 6.24, ezTop], [exE, 4.79, ezBot], [exO, 4.79, ezBot], 1.8, 1.5, sofitoBlancoMat),
    crearBarraEntre([exO, 6.22, ezTop], [exO, 4.77, ezBot], 0.12, mat.madera),
    crearBarraEntre([exO, 4.77, ezBot], [exE, 4.77, ezBot], 0.12, mat.madera),
  );
  for (let i = 0; i < 5; i++) {
    const cx = 521 + (i / 4) * 10.2;
    const [wx] = aMundo(cx, 424);
    techoGrupo.add(crearBarraEntre([wx, 6.18, ezTop], [wx, 4.73, ezBot], 0.04, mat.madera));
  }

  // Alero intermedio de tejas en cara oeste de Lab. 1 (`527.5..532, 438..454`)
  const [alO, alN] = aMundo(527.5, 438);
  const [alE, alS] = aMundo(532, 454);
  techoGrupo.add(
    crearQuad3D([alO, 3.35, alN], [alE, 3.75, alN], [alE, 3.75, alS], [alO, 3.35, alS], 2.4, 2.0, mat.tejaHito),
    crearQuad3D([alO, 3.3, alN], [alE, 3.7, alN], [alE, 3.7, alS], [alO, 3.3, alS], 1.8, 1.5, sofitoBlancoMat),
    crearBarraEntre([alO, 3.28, alN], [alO, 3.28, alS], 0.1, mat.madera),
  );
  for (let i = 0; i < 5; i++) {
    const cy = 439 + (i / 4) * 14;
    const [, wz] = aMundo(532, cy);
    techoGrupo.add(crearBarraEntre([alO, 3.26, wz], [alE, 3.66, wz], 0.035, mat.madera));
  }

  // Marquesina de teja sobre la puerta sur de Lab. 1 (`538..556, 466..471`) + 2 pies de amigo
  const [mxO, mzN] = aMundo(538, 466);
  const [mxE, mzS] = aMundo(556, 471);
  techoGrupo.add(
    crearQuad3D([mxO, 3.55, mzN], [mxE, 3.55, mzN], [mxE, 3.15, mzS], [mxO, 3.15, mzS], 2.4, 2.0, mat.tejaHito),
    crearQuad3D([mxO, 3.5, mzN], [mxE, 3.5, mzN], [mxE, 3.1, mzS], [mxO, 3.1, mzS], 1.8, 1.5, sofitoBlancoMat),
    crearBarraEntre([mxO, 3.08, mzS], [mxE, 3.08, mzS], 0.1, mat.madera),
  );
  for (const pxPie of [539.5, 554.5]) {
    const [wx] = aMundo(pxPie, 466);
    techoGrupo.add(crearBarraEntre([wx, 2.35, mzN], [wx, 3.1, mzS], 0.05, mat.madera));
  }

  // Pares oscuros inclinados en V bajo el hastial este del frontón (`x = 668.2`)
  const [fxH, fzN] = aMundo(668.2, 423.2);
  const [, fzMid] = aMundo(668.2, 433);
  const [, fzS] = aMundo(668.2, 442.8);
  techoGrupo.add(
    crearBarraEntre([fxH, 3.65, fzN], [fxH, 5.58, fzMid], 0.055, mat.madera),
    crearBarraEntre([fxH, 3.65, fzS], [fxH, 5.58, fzMid], 0.055, mat.madera),
    crearBarraEntre([fxH, 3.65, fzN], [fxH, 3.65, fzS], 0.05, mat.madera),
  );

  // 4. Cuerpo superior este de Sala de Juicios (`570..642, 417..449`)
  techoGrupo.add(
    crearCajaPlanta(570, 417, 642, 449, 4.5, 1.45, mat.estuco),
    crearTechoDosAguasMesh(570, 417, 642, 449, 5.95, {
      eje: 'x',
      altura: 2.15,
      alero: { n: 1.8, s: 1.8, e: 2.2, o: 0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );
  for (const [vx1, vx2] of [
    [576, 586],
    [596, 606],
    [618, 628],
  ] as const) {
    agregarVentanaColonial(techoGrupo, 'N', 417, vx1, vx2, 4.9, 0.88, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaColonial(techoGrupo, 'S', 449, vx1, vx2, 4.9, 0.88, mat.vidrio, mat.hierro, mat.madera);
  }

  // Icónico ventanal doble triangular con vitral de Sala de Juicios (`vitral-sala-juicios`)
  const vitralGrupo = new THREE.Group();
  vitralGrupo.name = 'vitral-sala-juicios';
  vitralGrupo.add(
    crearVitralTriangular(642, 'E', 433, 5.95, 13, 1.7, vitralMat, mat.hierro),
  );
  techoGrupo.add(vitralGrupo);

  registrarTechoColonial(techoGrupo);
  grupo.add(techoGrupo);

  // =========================================================================
  // 2. FACHADAS (`fachada-emblematico`)
  // =========================================================================
  const fachada = new THREE.Group();
  fachada.name = 'fachada-emblematico';

  // --- Frente Este (`x = 667`, Foto 1: A-17 centro/sur y A-16 norte) ---
  for (const py of [400.5, 408, 418.5, 428.5, 437.5, 451, 465]) {
    agregarPilastraAltura(fachada, 'E', 667, py, 0.66, 3.65, mat.madera);
  }
  fachada.add(
    // Puerta de Aula 17 en el centro bajo el frontón (`430..436`)
    crearCajaPlanta(666.5, 430, 667.5, 436, 0.1, 2.68, mat.hierro),
    crearCajaPlanta(666.3, 429.2, 667.7, 436.8, 2.78, 0.14, mat.madera),
    crearCajaPlanta(667.2, 432.5, 667.7, 433.6, 1.75, 0.22, placaDoradaMat),
    // Puerta de Aula 16 al final norte de la pared (`401.5..407`)
    crearCajaPlanta(666.5, 401.5, 667.5, 407, 0.1, 2.65, mat.hierro),
    crearCajaPlanta(666.3, 400.8, 667.7, 407.7, 2.75, 0.14, mat.madera),
  );
  for (const [vy1, vy2] of [
    [454, 461],
    [442, 448],
    [420, 426],
    [409, 414],
  ] as const) {
    agregarVentanaColonial(fachada, 'E', 667, vy1, vy2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Caras Sur (`y = 466`) y Norte (`y = 400`, Aula 15 hacia Aula Abierta) ---
  for (const px of [532.5, 556, 572, 599, 626, 648, 666]) {
    agregarPilastraAltura(fachada, 'S', 466, px, 0.66, 3.65, mat.madera);
  }
  for (const [vx1, vx2] of [
    [582, 592],
    [606, 616],
    [634, 644],
    [652, 660],
  ] as const) {
    agregarVentanaColonial(fachada, 'S', 466, vx1, vx2, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);
  }

  // Frente Norte de Aula 15 (`y = 400`)
  for (const px of [526, 559, 590, 612, 639, 666]) {
    agregarPilastraAltura(fachada, 'N', 400, px, 0.66, 3.65, mat.madera);
  }
  fachada.add(
    // Puerta central de Aula 15 (`596..605`) + dintel de madera + placa dorada y cartelito verde
    crearCajaPlanta(596, 399.5, 605, 400.5, 0.1, 2.68, mat.hierro),
    crearCajaPlanta(595.2, 399.3, 605.8, 400.7, 2.78, 0.14, mat.madera),
    crearCajaPlanta(599.8, 399.3, 601.2, 399.7, 1.75, 0.22, placaDoradaMat),
    crearCajaPlanta(553.5, 399.4, 556.2, 400.1, 1.55, 0.38, cartelVerdeMat),
  );
  for (const [vx1, vx2] of [
    [538, 549],
    [570, 581],
    [620, 631],
    [647, 657],
  ] as const) {
    agregarVentanaColonial(fachada, 'N', 400, vx1, vx2, 0.72, 2.1, mat.vidrio, mat.hierro, mat.madera);
  }

  grupo.add(fachada);

  // =========================================================================
  // 2B. PÓRTICO OESTE (LAB. 2 / SALA DE JUICIOS), ESCALERA Y LAB. 1 (`portico-oeste-emblematico`, Fotos 1 y 2)
  // =========================================================================
  const porticoOeste = new THREE.Group();
  porticoOeste.name = 'portico-oeste-emblematico';

  // Pórtico PB Lab. 2 + Balcón Piso 2 Sala de Juicios (`522..532, 412..424`)
  porticoOeste.add(
    crearCajaPlanta(522, 412, 532, 424, 0, 0.12, pisoTerracotaMat),
    crearCajaPlanta(522, 412, 532, 424, 3.25, 0.3, mat.estuco),
    crearCajaPlanta(522.4, 412.5, 523.4, 423.5, 3.45, 1.5, mat.estuco),
    // Puerta PB Lab. 2 (`x = 532`) + letrero exterior de madera
    crearCajaPlanta(531.5, 415, 532.5, 421, 0.12, 2.6, mat.hierro),
    crearCajaPlanta(531.3, 414.2, 532.7, 421.8, 2.72, 0.14, mat.madera),
    crearCajaPlanta(522.2, 416, 523.2, 420, 3.3, 0.22, mat.madera),
    // Puerta Piso 2 Sala de Juicios (`x = 532`) + placa azul arriba
    crearCajaPlanta(531.5, 415, 532.5, 421, 3.55, 2.6, mat.hierro),
    crearCajaPlanta(531.3, 414.2, 532.7, 421.8, 6.15, 0.14, mat.madera),
    crearCajaPlanta(531.7, 416.8, 532.3, 419.2, 6.22, 0.25, placaAzulMat),
    // Banca azul baja al costado norte del pórtico (`524..527, 405..412`) y ventana NW (`x = 525`)
    crearCajaPlanta(524, 405, 527, 412, 0.12, 0.65, mat.zocalo),
  );
  agregarVentanaColonial(porticoOeste, 'O', 525, 403, 408, 0.85, 2.0, mat.vidrio, mat.hierro, mat.madera);

  for (const pyCol of [413, 423]) {
    const [wxC, wzC] = aMundo(523, pyCol);
    porticoOeste.add(
      crearBarraEntre([wxC, 0.12, wzC], [wxC, 3.45, wzC], 0.2, mat.hierro, true),
      crearBarraEntre([wxC, 4.95, wzC], [wxC, 6.3, wzC], 0.2, mat.hierro, true),
    );
  }

  // Faroles colgantes interiores (balcón Sala de Juicios `y = 418` y cubo de escalera `y = 428`)
  for (const [fy, fTop] of [
    [418, 6.25],
    [428, 5.8],
  ] as const) {
    const [wxL, wzL] = aMundo(527, fy);
    const farol = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), vidrioFarolMat);
    farol.position.set(wxL, fTop - 0.65, wzL);
    porticoOeste.add(crearBarraEntre([wxL, fTop, wzL], [wxL, fTop - 0.52, wzL], 0.03, mat.hierro), farol);
  }

  // Escalera cubierta con recorte diagonal blanco (`522..532, 423..438`, Foto 1)
  porticoOeste.add(
    crearCajaPlanta(522.4, 423.5, 523.2, 437.5, 0, 0.66, mat.zocalo),
    crearCajaPlanta(522.4, 437.2, 532, 438, 0, 0.66, mat.zocalo),
    crearCajaPlanta(522.4, 437.2, 532, 438, 0.66, 4.22, mat.estuco),
    // Puertita negra inferior bajo la escalera (`y = 430.5..435`) y pequeño peldaño
    crearCajaPlanta(522.2, 430.5, 523.3, 435, 0.1, 1.88, mat.hierro),
    crearCajaPlanta(520.2, 428, 522.4, 430.5, 0.04, 0.12, concretoClaroMat),
  );
  const [wxEscO, wzEscN] = aMundo(522.5, 423.5);
  const [wxEscI, wzEscS] = aMundo(523.1, 437.5);
  const [wxEscM] = aMundo(522.8, 423.5);
  porticoOeste.add(
    crearQuadVertical([wxEscO, 0.66, wzEscN], [wxEscO, 0.66, wzEscS], [wxEscO, 2.95, wzEscS], [wxEscO, 4.95, wzEscN], estucoDobleMat),
    crearQuadVertical([wxEscI, 0.66, wzEscN], [wxEscI, 0.66, wzEscS], [wxEscI, 2.95, wzEscS], [wxEscI, 4.95, wzEscN], estucoDobleMat),
    crearBarraEntre([wxEscM, 4.95, wzEscN], [wxEscM, 2.95, wzEscS], 0.05, mat.madera),
    crearBarraEntre([wxEscM, 2.95, wzEscS], [wxEscM, 4.88, wzEscS], 0.09, mat.hierro, true),
    // Descanso intermedio de la escalera en U (`523.4..531.6, 434..437.2`)
    crearCajaPlanta(523.4, 434, 531.6, 437.2, 1.65, 0.2, pisoTerracotaMat),
  );
  // Tramo inferior (`x = 527.6..531.6`) y tramo superior (`x = 523.4..527.6`) de la escalera interna en U
  const pasoY = 10 / 7;
  for (let i = 0; i < 7; i++) {
    const yInf0 = 424 + i * pasoY;
    const zInfBase = 0.12 + (i / 6) * (1.6 - 0.12);
    const ySup1 = 434 - i * pasoY;
    const zSupBase = 1.85 + (i / 6) * (3.3 - 1.85);
    porticoOeste.add(
      crearCajaPlanta(527.6, yInf0, 531.6, yInf0 + pasoY, zInfBase, 0.25, pisoTerracotaMat),
      crearCajaPlanta(523.4, ySup1 - pasoY, 527.6, ySup1, zSupBase, 0.25, pisoTerracotaMat),
    );
  }
  const [wxPasamano, wzPasamanoInf] = aMundo(527.4, 434);
  const [, wzPasamanoSup] = aMundo(527.4, 424);
  porticoOeste.add(
    crearBarraEntre([wxPasamano, 2.75, wzPasamanoInf], [wxPasamano, 4.45, wzPasamanoSup], 0.035, mat.hierro),
  );

  // Bloque SW 2 pisos (`532..570, 433..466`), jaula negra de A/C y acceso Lab. 1 (Foto 2)
  for (const [vy1, vy2] of [
    [443, 449],
    [450, 456],
  ] as const) {
    agregarVentanaColonial(porticoOeste, 'O', 532, vy1, vy2, 4.55, 1.8, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const [vy1, vy2] of [
    [444, 450],
    [454, 460],
  ] as const) {
    agregarVentanaColonial(porticoOeste, 'O', 532, vy1, vy2, 0.85, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }
  porticoOeste.add(
    // Caja roja contra incendios y arbusto floral en `y = 440..443`
    crearCajaPlanta(531.6, 441, 532.4, 443, 1.35, 0.6, florRojaMat),
    crearArbustoLowPoly(526, 440, 2.0, mat.copaOscura),
    crearArbustoLowPoly(526, 440.5, 0.9, florRojaMat),
    // Base jaula de A/C (`522..533, 446..467`) + 4 condensadores grises
    crearCajaPlanta(522, 446, 533, 467, 0.04, 0.12, concretoClaroMat),
    crearCajaPlanta(524.5, 448, 528.5, 452, 0.16, 1.15, acGrisMat),
    crearCajaPlanta(524.5, 455, 528.5, 459, 0.16, 1.15, acGrisMat),
    crearCajaPlanta(524.5, 461, 528.5, 465, 0.16, 1.15, acGrisMat),
    crearCajaPlanta(529, 452, 531.8, 456, 0.16, 0.85, acGrisMat),
  );
  // Jaula metálica negra de A/C (`522..533, 446..467, z = 0.08..2.65`)
  const [jx1, jz1] = aMundo(522.2, 446);
  const [jx2, jz2] = aMundo(532.4, 466.5);
  for (const jzBar of [jz1, (jz1 + jz2) * 0.34, (jz1 + jz2) * 0.67, jz2]) {
    porticoOeste.add(crearBarraEntre([jx1, 0.08, jzBar], [jx1, 2.65, jzBar], 0.055, mat.hierro));
  }
  for (const jxBar of [jx1, (jx1 + jx2) / 2, jx2]) {
    porticoOeste.add(
      crearBarraEntre([jxBar, 0.08, jz1], [jxBar, 2.65, jz1], 0.055, mat.hierro),
      crearBarraEntre([jxBar, 0.08, jz2], [jxBar, 2.65, jz2], 0.055, mat.hierro),
    );
  }
  for (const jh of [0.95, 1.8, 2.65]) {
    porticoOeste.add(
      crearBarraEntre([jx1, jh, jz1], [jx1, jh, jz2], 0.04, mat.hierro),
      crearBarraEntre([jx1, jh, jz1], [jx2, jh, jz1], 0.04, mat.hierro),
      crearBarraEntre([jx1, jh, jz2], [jx2, jh, jz2], 0.04, mat.hierro),
    );
  }

  // Cara sur bloque SW (`y = 466`): puerta Lab. 1 + ventana 2do piso + suelo piedras/gravilla (Foto 2)
  porticoOeste.add(
    crearCajaPlanta(543, 465.5, 551, 466.5, 0.1, 2.65, mat.hierro),
    crearCajaPlanta(542.2, 465.3, 551.8, 466.7, 2.75, 0.14, mat.madera),
    crearCajaPlanta(520, 466, 536, 471, 0.05, 0.025, tierraMat),
    crearCajaPlanta(517, 466, 520, 469, 0.055, 0.015, rejillaAzulMat),
    crearCajaPlanta(519, 412, 525, 470, 0, 0.045, gravillaMat),
    crearCajaPlanta(509, 400, 522, 474, 0, 0.05, concretoClaroMat),
  );
  agregarVentanaColonial(porticoOeste, 'S', 466, 536, 543, 4.65, 1.8, mat.vidrio, mat.hierro, mat.madera);
  for (let cy = 404; cy <= 470; cy += 11) {
    porticoOeste.add(crearCajaPlanta(509, cy - 0.35, 522, cy + 0.35, 0.05, 0.01, caicoMat));
  }
  for (const [px, py, seed] of [
    [522, 470, 51],
    [526, 470.5, 52],
    [530, 470, 53],
    [535, 469, 54],
    [539, 468, 55],
    [543, 468.5, 56],
  ] as const) {
    porticoOeste.add(crearPiedraLowPoly(px, py, 0.9, 0.05, seed, piedraOscuraMat));
  }

  grupo.add(porticoOeste);

  // =========================================================================
  // 3. TECHO DE RAMAS / PÉRGOLA DE TRINITARIAS (`ramada-a17-a18`, Foto 1)
  // =========================================================================
  const ramada = new THREE.Group();
  ramada.name = 'ramada-a17-a18';

  ramada.add(crearCajaPlanta(644, 467, 669, 481, 0, 0.045, gravillaMat));

  // 6 postes oscuros + vigas y emparrillado de ramas superiores (`z = 2.68..2.85`)
  for (const px of [645, 656.5, 668]) {
    const [wx] = aMundo(px, 470);
    const [, wzN] = aMundo(px, 468);
    const [, wzS] = aMundo(px, 479.5);
    ramada.add(
      crearBarraEntre([wx, 0.04, wzN], [wx, 2.75, wzN], 0.09, mat.hierro, true),
      crearBarraEntre([wx, 0.04, wzS], [wx, 2.75, wzS], 0.09, mat.hierro, true),
      crearBarraEntre([wx, 2.72, wzN], [wx, 2.72, wzS], 0.07, mat.hierro),
    );
  }
  const [rxMin, rzNTop] = aMundo(644.5, 468);
  const [rxMax, rzSTop] = aMundo(668.5, 479.5);
  ramada.add(
    crearBarraEntre([rxMin, 2.75, rzNTop], [rxMax, 2.75, rzNTop], 0.075, mat.hierro),
    crearBarraEntre([rxMin, 2.75, rzSTop], [rxMax, 2.75, rzSTop], 0.075, mat.hierro),
  );
  for (const pyListon of [470.5, 473.5, 476.5]) {
    const [, wzL] = aMundo(645, pyListon);
    ramada.add(crearBarraEntre([rxMin, 2.78, wzL], [rxMax, 2.78, wzL], 0.045, mat.madera));
  }

  // Cubierta tupida de follaje trepador y racimos magenta de trinitarias
  for (const [cx, cy, cz, rad, fMat] of [
    [650, 473, 3.05, 1.5, mat.copaOscura],
    [656, 472, 3.12, 1.65, mat.copaBrillante],
    [662, 474, 3.08, 1.55, mat.copaOscura],
    [667, 471, 3.02, 1.45, mat.copaBrillante],
    [666, 477, 2.98, 1.4, mat.copaOscura],
    [654, 477, 3.0, 1.35, mat.copaOscura],
  ] as const) {
    const [wx, wz] = aMundo(cx, cy);
    const copa = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 0), fMat);
    copa.position.set(wx, cz, wz);
    copa.scale.set(1.25, 0.48, 1.15);
    copa.castShadow = true;
    copa.receiveShadow = true;
    ramada.add(copa);
  }
  for (const [fx, fy, fz, seed] of [
    [653, 471.5, 3.18, 1],
    [659, 474.5, 3.24, 2],
    [665, 470, 3.15, 3],
    [667.5, 476, 3.08, 4],
    [656, 478, 3.12, 5],
  ] as const) {
    const [wx, wz] = aMundo(fx, fy);
    const flor = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), florTrinitariaMat);
    flor.position.set(wx, fz, wz);
    flor.rotation.y = seed * 0.8;
    flor.castShadow = true;
    ramada.add(flor);
  }

  // Tronco trepador en poste sureste `(668, 468)` sobre base de piedra oscura y 2 bancas debajo
  const [tx, tz] = aMundo(667.5, 468.5);
  const [txTop, tzTop] = aMundo(666.5, 471.5);
  ramada.add(
    crearPiedraLowPoly(667.5, 468.5, 1.4, 0.04, 131, piedraOscuraMat),
    crearBarraEntre([tx, 0.25, tz], [txTop, 2.8, tzTop], 0.14, mat.tronco, true),
    crearBancaParque(656, 471, 0, mat.madera, mat.hierro),
    crearBancaParque(662, 471, 0, mat.madera, mat.hierro),
  );

  grupo.add(ramada);

  // =========================================================================
  // 4. ENTORNO Y PASILLO ESTE (`entorno-emblematico`, Foto 1)
  // =========================================================================
  const entorno = new THREE.Group();
  entorno.name = 'entorno-emblematico';

  entorno.add(
    // Franja verde/tierra junto a la pared este + accesos a A-17 y A-16
    crearCajaPlanta(667, 400, 673, 466, 0, 0.05, cespedMat),
    crearCajaPlanta(667, 444, 673, 466, 0.05, 0.012, tierraMat),
    crearCajaPlanta(667, 429, 673, 437, 0.05, 0.05, concretoClaroMat),
    crearCajaPlanta(667, 401, 673, 408, 0.05, 0.05, concretoClaroMat),
    // Pasillo este con franjas de caico (`673..684, 398..482`)
    crearCajaPlanta(673, 398, 684, 482, 0, 0.05, concretoClaroMat),
    // Rejilla de drenaje azul + arbolito podado frente a A-17 + 2 cipreses cónicos frente a A-16
    crearCajaPlanta(674, 467, 677, 470, 0.05, 0.015, rejillaAzulMat),
    crearArbolRealista(670.5, 449, 4.4, 'frondoso', 190, mat),
    crearArbustoConico(670, 415, 0.65, 1.95, tuyaVerdeMat, mat.tronco),
    crearArbustoConico(670, 408, 0.65, 1.95, tuyaVerdeMat, mat.tronco),
  );
  for (let cy = 402; cy <= 478; cy += 8) {
    entorno.add(crearCajaPlanta(673, cy - 0.35, 684, cy + 0.35, 0.05, 0.01, caicoMat));
  }

  // Papelera cilíndrica negra en `(676.5, 465.5)`
  const [pxBas, pzBas] = aMundo(676.5, 465.5);
  const papelera = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.72, 10), papeleraMat);
  papelera.position.set(pxBas, 0.41, pzBas);
  papelera.castShadow = true;
  papelera.receiveShadow = true;
  entorno.add(papelera);

  // Frente norte hacia Aula Abierta (`y = 394.5..400`): franja verde, rampa de Aula 15 y palmeritas
  const [wxR1, wzRN] = aMundo(595, 394.5);
  const [wxR2, wzRS] = aMundo(606, 400);
  const anchoR = Math.abs(wxR2 - wxR1);
  const largoZ = wzRS - wzRN;
  const deltaY = 0.17;
  const hip = Math.hypot(largoZ, deltaY);
  const rampaAula15 = new THREE.Mesh(new THREE.BoxGeometry(anchoR, 0.18, hip), concretoClaroMat);
  rampaAula15.position.set((wxR1 + wxR2) / 2, (0.05 + 0.22) / 2 - 0.09, (wzRN + wzRS) / 2);
  rampaAula15.rotation.x = -Math.atan2(deltaY, largoZ);
  rampaAula15.castShadow = true;
  rampaAula15.receiveShadow = true;

  entorno.add(
    crearCajaPlanta(525, 395, 667, 400, 0, 0.05, cespedMat),
    crearCajaPlanta(525, 395, 539, 400, 0.05, 0.012, tierraMat),
    crearCajaPlanta(536, 394.6, 538.5, 396.2, 0.05, 0.07, concretoClaroMat),
    rampaAula15,
    crearBarraEntre([wxR1 + 0.08, 0.09, wzRN], [wxR1 + 0.08, 0.25, wzRS], 0.06, concretoClaroMat),
    crearBarraEntre([wxR2 - 0.08, 0.09, wzRN], [wxR2 - 0.08, 0.25, wzRS], 0.06, concretoClaroMat),
    crearArbolRealista(576, 395.8, 3.9, 'palmera', 211, mat),
    crearArbolRealista(610, 395.8, 4.1, 'palmera', 212, mat),
    crearArbolRealista(636, 395.8, 4.4, 'palmera', 213, mat),
    crearArbolRealista(526, 396.5, 8.2, 'palmera', 214, mat),
    crearArbustoLowPoly(531, 396.8, 2.3, mat.copaOscura),
    crearArbustoLowPoly(527.5, 397.2, 1.7, mat.copaClara),
    crearArbustoLowPoly(661, 396.8, 1.2, mat.copaBrillante),
  );

  grupo.add(entorno);
  return grupo;
}
