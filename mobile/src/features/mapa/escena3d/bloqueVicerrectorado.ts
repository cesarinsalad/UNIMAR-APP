import * as THREE from 'three';

import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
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

function agregarCartelera(
  grupo: THREE.Group,
  orientacion: 'N' | 'S' | 'E' | 'O',
  posFija: number,
  a1: number,
  a2: number,
  zBase: number,
  alto: number,
  maderaMat: THREE.Material,
  papelMat: THREE.Material,
  vidrioMat: THREE.Material,
) {
  const sign = orientacion === 'S' || orientacion === 'E' ? 1 : -1;
  const esSurNorte = orientacion === 'N' || orientacion === 'S';
  const offset = sign * 0.6;
  const mid = (a1 + a2) / 2;

  if (esSurNorte) {
    grupo.add(
      crearCajaPlanta(a1, posFija + offset - 0.14, a2, posFija + offset + 0.14, zBase, alto, maderaMat),
      crearCajaPlanta(a1 + 0.4, posFija + offset * 1.15 - 0.08, a2 - 0.4, posFija + offset * 1.15 + 0.08, zBase + 0.12, alto - 0.24, papelMat),
      crearCajaPlanta(a1 + 0.35, posFija + offset * 1.2 - 0.05, a2 - 0.35, posFija + offset * 1.2 + 0.05, zBase + 0.1, alto - 0.2, vidrioMat),
      crearCajaPlanta(a1 + 0.8, posFija + offset - 0.16, a1 + 1.4, posFija + offset + 0.16, zBase - 0.24, 0.24, maderaMat),
      crearCajaPlanta(a2 - 1.4, posFija + offset - 0.16, a2 - 0.8, posFija + offset + 0.16, zBase - 0.24, 0.24, maderaMat),
    );
  } else {
    grupo.add(
      crearCajaPlanta(posFija + offset - 0.14, a1, posFija + offset + 0.14, a2, zBase, alto, maderaMat),
      crearCajaPlanta(posFija + offset * 1.15 - 0.08, a1 + 0.4, posFija + offset * 1.15 + 0.08, a2 - 0.4, zBase + 0.12, alto - 0.24, papelMat),
      crearCajaPlanta(posFija + offset * 1.2 - 0.05, a1 + 0.35, posFija + offset * 1.2 + 0.05, a2 - 0.35, zBase + 0.1, alto - 0.2, vidrioMat),
      crearCajaPlanta(posFija + offset - 0.16, Math.min(mid - 0.5, a1 + 0.8), posFija + offset + 0.16, Math.min(mid, a1 + 1.4), zBase - 0.24, 0.24, maderaMat),
      crearCajaPlanta(posFija + offset - 0.16, Math.max(mid, a2 - 1.4), posFija + offset + 0.16, Math.max(mid + 0.5, a2 - 0.8), zBase - 0.24, 0.24, maderaMat),
    );
  }
}

/**
 * Esculpe el complejo del Vicerrectorado Académico (`525..667, 482..561`):
 * - `techo-vicerrectorado`: cubierta principal de 2 pisos del núcleo (`525..625, 482..536`) con
 *   sofitos blancos y cabrios oscuros en la galería oeste y norte, más los techos de 1 piso de
 *   Sala de Profesores (dos aguas con hastial sur), Decanatos (un agua sur) y A-18/19 (un agua este).
 * - `galeria-escalera-vicerrectorado`: pasillo PB de Vicerrectorado y balcón superior de A-20/A-21
 *   con columnas negras, escalera exterior norte con 14 peldaños de caico junto al CEJUM, puertita
 *   bajo la rampa y ventanales superiores.
 * - `anexos-vicerrectorado`: Sala de Profesores con 4 carteleras acristaladas y receso con A/C
 *   (Fotos 1 y 4), Decanatos de Estudios Generales e Ingeniería con extintor y cartelera central
 *   (Foto 4), y A-18/A-19 mirando al estacionamiento (Foto 3).
 * - `entorno-vicerrectorado`: rampas de acceso con caico, cama de tierra y jardín de A-18/A-19,
 *   palmas esbeltas y vegetación perimetral.
 */
export function construirBloqueVicerrectorado(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueVicerrectorado';

  const concretoClaroMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const pisoOscuroMat = new THREE.MeshLambertMaterial({ color: '#3C4246' });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F0ECE3', side: THREE.DoubleSide });
  const tierraMat = new THREE.MeshLambertMaterial({ color: '#A6835D' });
  const piedraMat = new THREE.MeshLambertMaterial({ color: '#7A7369' });
  const placaOscuraMat = new THREE.MeshLambertMaterial({ color: '#202428' });
  const placaAzulMat = new THREE.MeshLambertMaterial({ color: '#1E66B5' });
  const placaAmarillaMat = new THREE.MeshLambertMaterial({ color: '#E8C23A' });
  const extintorRojoMat = new THREE.MeshLambertMaterial({ color: '#C92A2A' });
  const salidaVerdeMat = new THREE.MeshLambertMaterial({ color: '#2E8B57' });
  const florMagentaMat = new THREE.MeshLambertMaterial({ color: '#C84B8A' });
  const acGrisMat = new THREE.MeshLambertMaterial({ color: '#9DA5AD' });
  const rejillaGrisMat = new THREE.MeshLambertMaterial({ color: '#8A929A' });
  const papelCarteleraMat = new THREE.MeshLambertMaterial({ color: '#EAE5D9' });

  // =========================================================================
  // 1. TECHOS (`techo-vicerrectorado`)
  // =========================================================================
  const techoGrupo = new THREE.Group();
  techoGrupo.name = 'techo-vicerrectorado';

  techoGrupo.add(
    // Techo 2do piso núcleo (`525..625, 482..536`)
    crearTechoCuatroAguasMesh(525, 482, 625, 536, 7.42, {
      altura: 1.95,
      alero: { n: 2.6, s: 2.4, e: 2.4, o: 3.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
    // Sala de Profesores (`525..553, 536..561`)
    crearTechoDosAguasMesh(525, 536, 553, 561, 3.35, {
      eje: 'y',
      altura: 1.15,
      alero: { n: 0, s: 2.0, e: 1.4, o: 2.4 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    // Ala este continua: Aulas 18/19 y Decanatos (`625..667, 482..561`)
    crearTechoCuatroAguasMesh(625, 482, 667, 561, 3.55, {
      altura: 1.45,
      alero: { n: 2.0, s: 2.8, e: 2.6, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
  );

  // Sofito blanco y cabrios bajo el alero oeste (`521.8..536`) y norte (`479.4..492`) del núcleo
  const [soO, soN] = aMundo(521.8, 479.4);
  const [soE, soS] = aMundo(536, 536);
  const [snE, snS] = aMundo(627.4, 492);
  techoGrupo.add(
    crearQuad3D([soO, 7.36, soN], [soE, 7.36, soN], [soE, 7.36, soS], [soO, 7.36, soS], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([soO, 7.36, soN], [snE, 7.36, soN], [snE, 7.36, snS], [soO, 7.36, snS], 2.0, 1.5, sofitoBlancoMat),
  );
  for (let i = 0; i < 14; i++) {
    const cy = 483 + (i / 13) * 52;
    const [, wz] = aMundo(525, cy);
    techoGrupo.add(crearBarraEntre([soO, 7.3, wz], [soE, 7.3, wz], 0.045, mat.madera));
  }
  for (let i = 0; i < 16; i++) {
    const cx = 536 + (i / 15) * 90;
    const [wx] = aMundo(cx, 482);
    techoGrupo.add(crearBarraEntre([wx, 7.3, soN], [wx, 7.3, snS], 0.045, mat.madera));
  }

  // Cabrios bajo alero oeste de Sala de Profesores (`522.6..525, 536..563`)
  const [spoO, spoN] = aMundo(522.6, 536);
  const [spoE, spoS] = aMundo(525, 563);
  techoGrupo.add(
    crearQuad3D([spoO, 3.32, spoN], [spoE, 3.32, spoN], [spoE, 3.32, spoS], [spoO, 3.32, spoS], 2.0, 1.5, sofitoBlancoMat),
  );
  for (let i = 0; i < 7; i++) {
    const cy = 537 + (i / 6) * 24;
    const [, wz] = aMundo(525, cy);
    techoGrupo.add(crearBarraEntre([spoO, 3.28, wz], [spoE, 3.28, wz], 0.04, mat.madera));
  }

  // Sofito blanco y cabrios bajo alero sur y oeste de Decanatos (`623.2..669.6, 536..563.8`)
  const [doO, doN] = aMundo(623.2, 536);
  const [doE, doS] = aMundo(669.6, 563.8);
  const [diO, diS] = aMundo(625, 561);
  techoGrupo.add(
    crearQuad3D([doO, 3.5, diS], [doE, 3.5, diS], [doE, 3.5, doS], [doO, 3.5, doS], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([doO, 3.5, doN], [diO, 3.5, doN], [diO, 3.5, doS], [doO, 3.5, doS], 2.0, 1.5, sofitoBlancoMat),
  );
  for (let i = 0; i < 7; i++) {
    const cx = 626 + (i / 6) * 40;
    const [wx] = aMundo(cx, 561);
    techoGrupo.add(crearBarraEntre([wx, 3.46, diS], [wx, 3.46, doS], 0.04, mat.madera));
  }
  for (let i = 0; i < 6; i++) {
    const cy = 538 + (i / 5) * 22;
    const [, wz] = aMundo(625, cy);
    techoGrupo.add(crearBarraEntre([doO, 3.46, wz], [diO, 3.46, wz], 0.04, mat.madera));
  }
  const [pdWx, pdWz] = aMundo(625, 560.5);
  const [pdEx, pdEz] = aMundo(623.4, 562.5);
  techoGrupo.add(crearBarraEntre([pdWx, 2.85, pdWz], [pdEx, 3.46, pdEz], 0.055, mat.madera));

  registrarTechoColonial(techoGrupo);
  grupo.add(techoGrupo);

  // =========================================================================
  // 2. GALERÍA OESTE, CEJUM Y ESCALERA EXTERIOR (`galeria-escalera-vicerrectorado`)
  // =========================================================================
  const galeriaEsc = new THREE.Group();
  galeriaEsc.name = 'galeria-escalera-vicerrectorado';

  // Completar muro de 2 pisos en el sector 580..625, 520..536 (detrás del patio vacío)
  galeriaEsc.add(
    crearCajaPlanta(580, 520, 625, 536, 0, 0.66, mat.zocalo),
    crearCajaPlanta(580, 520, 625, 536, 0.66, 6.76, mat.estuco),
  );

  // Galería oeste solo en el tramo norte (`525..536, 482..514`, Foto 1)
  galeriaEsc.add(
    crearCajaPlanta(525, 482, 536, 514, 0, 0.14, pisoOscuroMat),
    crearCajaPlanta(524.9, 481.9, 525.5, 514, 0, 0.14, mat.zocalo),
    crearCajaPlanta(524.9, 481.9, 536, 482.5, 0, 0.14, mat.zocalo),
    crearCajaPlanta(525, 482, 536, 514, 3.55, 0.3, mat.estuco),
    // Antepecho alto y continuo de Piso 2 (`z = 3.55..5.10`) empalmado con la escalera en `x = 536`
    crearCajaPlanta(525.2, 482.5, 526.2, 514, 3.55, 1.55, mat.estuco),
    crearCajaPlanta(525.2, 482.5, 536, 483.5, 3.55, 1.55, mat.estuco),
    // Murete bajo PB (`x = 525.6, y = 484..514`): zócalo azul + estuco + baranda
    crearCajaPlanta(525.2, 484, 526.2, 514, 0.14, 0.52, mat.zocalo),
    crearCajaPlanta(525.2, 484, 526.2, 514, 0.66, 0.49, mat.estuco),
    // Caja roja de alarma bajo la escalera
    crearCajaPlanta(535.4, 488, 536.2, 490, 1.65, 0.5, extintorRojoMat),
    // Reflector negro montado en el antepecho exterior de Piso 2
    crearCajaPlanta(524.5, 504.4, 525.2, 505.6, 4.55, 0.24, placaOscuraMat),
  );

  // Barandas negras de PB (`z = 1.45`) y Piso 2 (`z = 5.42`) con barrotes verticales
  const [bxGal, bzGalN] = aMundo(525.7, 484);
  const [, bzGalS] = aMundo(525.7, 514);
  const [bxTop, bzNTop] = aMundo(525.7, 483);
  const [, bzSTop] = aMundo(525.7, 514);
  const [bxETop] = aMundo(536, 483);
  galeriaEsc.add(
    crearBarraEntre([bxGal, 1.45, bzGalN], [bxGal, 1.45, bzGalS], 0.035, mat.hierro),
    crearBarraEntre([bxTop, 5.42, bzNTop], [bxTop, 5.42, bzSTop], 0.04, mat.hierro),
    crearBarraEntre([bxTop, 5.42, bzNTop], [bxETop, 5.42, bzNTop], 0.04, mat.hierro),
  );
  for (const pyBar of [489, 495, 502, 508]) {
    const [, wzBar] = aMundo(525.7, pyBar);
    galeriaEsc.add(
      crearBarraEntre([bxGal, 1.15, wzBar], [bxGal, 1.45, wzBar], 0.025, mat.hierro),
      crearBarraEntre([bxTop, 5.1, wzBar], [bxTop, 5.42, wzBar], 0.028, mat.hierro),
    );
  }
  for (const pxBar of [528.5, 532, 534.8]) {
    const [wxBar] = aMundo(pxBar, 483);
    galeriaEsc.add(crearBarraEntre([wxBar, 5.1, bzNTop], [wxBar, 5.42, bzNTop], 0.028, mat.hierro));
  }

  // Columnas cilíndricas negras del pórtico en PB (`0.14..3.55`) y Piso 2 (`5.10..7.36`)
  for (const [cx, cy] of [
    [526, 483],
    [534, 483],
    [526, 496],
    [526, 513.2],
  ] as const) {
    const [wx, wz] = aMundo(cx, cy);
    galeriaEsc.add(
      crearBarraEntre([wx, 0.14, wz], [wx, 3.55, wz], 0.22, mat.hierro, true),
      crearBarraEntre([wx, 5.1, wz], [wx, 7.36, wz], 0.22, mat.hierro, true),
    );
  }

  // Muro interior galería (`x = 536, y = 492..514`): cartelera + acceso pasillo en PB y A-20/A-21 en Piso 2
  galeriaEsc.add(
    crearCajaPlanta(535.5, 505, 536.5, 512, 0.14, 2.61, mat.hierro),
    crearCajaPlanta(535.3, 504.2, 536.7, 512.8, 2.75, 0.14, mat.madera),
    crearCajaPlanta(535.5, 494, 536.5, 501, 3.85, 2.6, mat.hierro),
    crearCajaPlanta(535.3, 493.2, 536.7, 501.8, 6.45, 0.14, mat.madera),
    crearCajaPlanta(535.5, 505, 536.5, 512, 3.85, 2.6, mat.hierro),
    crearCajaPlanta(535.3, 504.2, 536.7, 512.8, 6.45, 0.14, mat.madera),
  );
  agregarCartelera(galeriaEsc, 'O', 536, 494, 502, 1.25, 1.2, mat.madera, papelCarteleraMat, mat.vidrio);

  // Fachada cerrada a plomo en `x = 525, y = 514..536` (PB y Piso 2, Foto 1)
  for (const py of [514.5, 525, 535.2]) {
    agregarPilastraAltura(galeriaEsc, 'O', 525, py, 0.66, 3.55, mat.madera);
  }
  for (const [vy1, vy2] of [
    [517, 523],
    [527, 533],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'O', 525, vy1, vy2, 0.85, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const py of [514.5, 522, 529, 535.4]) {
    agregarPilastraAltura(galeriaEsc, 'O', 525, py, 3.65, 7.4, mat.madera);
  }
  for (const [vy1, vy2] of [
    [516, 521],
    [523, 528],
    [530, 535],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'O', 525, vy1, vy2, 4.65, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }

  // Escalera exterior norte (`536..574, 482..492`): 14 peldaños de caico hasta el descanso (`x = 536`)
  const peldanos = 14;
  for (let i = 0; i < peldanos; i++) {
    const px1 = 574 - ((i + 1) / peldanos) * 38;
    const px2 = 574 - (i / peldanos) * 38;
    const hAlto = 0.14 + ((i + 1) / peldanos) * 3.71;
    const hBase = Math.max(0.14, hAlto - 0.18);
    galeriaEsc.add(
      crearCajaPlanta(px1, 483.4, px2, 491.6, hBase, hAlto - hBase, caicoMat),
      crearCajaPlanta(px1, 482.4, px2, 491.6, 0, Math.min(0.66, hBase), mat.zocalo),
    );
    if (hBase > 0.66) {
      galeriaEsc.add(crearCajaPlanta(px1, 482.4, px2, 491.6, 0.66, hBase - 0.66, mat.estuco));
    }
    // Parapeto inclinado escalonado en el borde norte (`y = 482.2..483.4`)
    const zParTop = hAlto + 0.85;
    galeriaEsc.add(
      crearCajaPlanta(px1, 482.2, px2, 483.4, 0, Math.min(0.66, zParTop), mat.zocalo),
      crearCajaPlanta(px1, 482.2, px2, 483.4, 0.66, Math.max(0.25, zParTop - 0.66), mat.estuco),
    );
  }
  // Puertita negra y señal de salida verde bajo la rampa
  galeriaEsc.add(
    crearCajaPlanta(543, 482, 549, 482.8, 0.08, 1.97, mat.hierro),
    crearCajaPlanta(540, 482.1, 541.8, 482.6, 1.95, 0.28, salidaVerdeMat),
  );
  // Pasamanos metálicos en `y = 483` y `491.4` empalmados con el descanso (`x = 536`)
  const [ex1, ezN] = aMundo(574, 483);
  const [ex2, ezS] = aMundo(536, 491.4);
  galeriaEsc.add(
    crearBarraEntre([ex1, 0.95, ezN], [ex2, 4.75, ezN], 0.04, mat.hierro),
    crearBarraEntre([ex1, 0.95, ezS], [ex2, 4.75, ezS], 0.04, mat.hierro),
  );

  // CEJUM y esquina noreste cerrada (`574..625, 482..492`)
  galeriaEsc.add(
    crearCajaPlanta(574, 482, 608, 492, 0, 0.14, pisoOscuroMat),
    crearCajaPlanta(608, 482, 625, 492, 0, 0.66, mat.zocalo),
    crearCajaPlanta(608, 482, 625, 492, 0.66, 6.74, mat.estuco),
    crearCajaPlanta(594, 491.5, 602, 492.5, 0.14, 2.61, mat.hierro),
    crearCajaPlanta(593.2, 491.3, 602.8, 492.7, 2.75, 0.14, mat.madera),
    crearCajaPlanta(596.5, 491.1, 599.5, 491.5, 2.05, 0.3, placaOscuraMat),
  );
  for (let rx = 578; rx <= 604; rx += 6.5) {
    galeriaEsc.add(crearCajaPlanta(rx - 0.45, 486.5, rx + 0.45, 487.5, 0.14, 0.01, caicoMat));
  }
  agregarVentanaColonial(galeriaEsc, 'N', 492, 579, 588, 0.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(galeriaEsc, 'N', 482, 610, 619, 0.95, 1.85, mat.vidrio, mat.hierro, mat.madera);

  // 2do piso fachadas Norte (`y = 492` en CEJUM, `y = 482` en esquina), Sur (`y = 536`) y Este (`x = 625`)
  for (const px of [572, 590, 607]) {
    agregarPilastraAltura(galeriaEsc, 'N', 492, px, 3.85, 7.4, mat.madera);
  }
  for (const px of [608.5, 624]) {
    agregarPilastraAltura(galeriaEsc, 'N', 482, px, 0.66, 7.4, mat.madera);
  }
  for (const [vx1, vx2] of [
    [576, 585],
    [594, 603],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'N', 492, vx1, vx2, 4.65, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarVentanaColonial(galeriaEsc, 'N', 482, 611, 620, 4.65, 1.9, mat.vidrio, mat.hierro, mat.madera);
  for (const [vx1, vx2] of [
    [542, 551],
    [560, 569],
    [588, 597],
    [608, 617],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'S', 536, vx1, vx2, 4.65, 1.9, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const [vx1, vx2] of [
    [560, 569],
    [588, 597],
    [610, 618],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'S', 536, vx1, vx2, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const [vy1, vy2] of [
    [488, 495],
    [500, 507],
    [512, 518],
  ] as const) {
    agregarVentanaColonial(galeriaEsc, 'E', 625, vy1, vy2, 5.45, 1.0, mat.vidrio, mat.hierro, mat.madera);
  }

  grupo.add(galeriaEsc);

  // =========================================================================
  // 3. ANEXOS DE 1 PISO (`anexos-vicerrectorado`)
  // =========================================================================
  const anexos = new THREE.Group();
  anexos.name = 'anexos-vicerrectorado';

  // --- Sala de Profesores compacta (`525..553, 536..561`, Foto 2) ---
  anexos.add(
    crearCajaPlanta(525, 536, 553, 561, 0, 0.66, mat.zocalo),
    crearCajaPlanta(525, 536, 553, 561, 0.66, 2.69, mat.estuco),
    crearCajaPlanta(530, 560.5, 536, 561.5, 0.12, 2.46, mat.hierro),
    crearCajaPlanta(529.2, 560.3, 536.8, 561.7, 2.58, 0.14, mat.madera),
  );
  for (const [px, yTop] of [
    [526, 3.35],
    [539, 4.42],
    [552.2, 3.35],
  ] as const) {
    agregarPilastraAltura(anexos, 'S', 561, px, 0.66, yTop, mat.madera);
  }
  agregarCartelera(anexos, 'S', 561, 538, 544.5, 1.25, 1.1, mat.madera, papelCarteleraMat, mat.vidrio);
  agregarCartelera(anexos, 'S', 561, 545.5, 551.5, 1.25, 1.0, mat.madera, papelCarteleraMat, mat.vidrio);
  agregarVentanaColonial(anexos, 'O', 525, 538, 542.5, 0.85, 1.8, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(anexos, 'O', 525, 549, 553.5, 0.85, 1.8, mat.vidrio, mat.hierro, mat.madera);
  agregarCartelera(anexos, 'O', 525, 543.5, 548, 1.15, 1.05, mat.madera, papelCarteleraMat, mat.vidrio);
  agregarCartelera(anexos, 'O', 525, 554.5, 559.5, 1.15, 1.05, mat.madera, papelCarteleraMat, mat.vidrio);

  // Patio vacío entre Sala de Profesores y Decanatos (`576..625, 536..561`, reja negra + A/C, Foto 4)
  const [rxO, rzReja] = aMundo(604, 543);
  const [rxE] = aMundo(625, 543);
  anexos.add(
    crearBarraEntre([rxO, 2.25, rzReja], [rxE, 2.25, rzReja], 0.04, mat.hierro),
    crearBarraEntre([rxO, 1.2, rzReja], [rxE, 1.2, rzReja], 0.035, mat.hierro),
    crearCajaPlanta(608, 538, 612, 541.5, 0.1, 0.72, acGrisMat),
    crearCajaPlanta(615, 538, 619, 541.5, 0.1, 0.72, acGrisMat),
  );
  for (let x = 605; x <= 624; x += 2.5) {
    const [bx] = aMundo(x, 543);
    anexos.add(crearBarraEntre([bx, 0.08, rzReja], [bx, 2.3, rzReja], 0.035, mat.hierro));
  }

  // --- Decanatos Estudios Generales e Ingeniería compactos (`625..667, 520..561`, Foto 3) ---
  for (const px of [626.2, 641.2, 654.2, 665.5]) {
    agregarPilastraAltura(anexos, 'S', 561, px, 0.66, 3.55, mat.madera);
  }
  anexos.add(
    crearCajaPlanta(631, 560.5, 638, 561.5, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(630.2, 560.3, 638.8, 561.7, 2.75, 0.14, mat.madera),
    crearCajaPlanta(639.6, 561.2, 640.8, 561.9, 1.25, 0.65, extintorRojoMat),
    crearCajaPlanta(651.5, 561.2, 653.5, 561.7, 1.75, 0.53, placaAzulMat),
    crearCajaPlanta(655, 560.5, 662, 561.5, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(654.2, 560.3, 662.8, 561.7, 2.75, 0.14, mat.madera),
  );
  agregarCartelera(anexos, 'S', 561, 642.5, 650.5, 1.25, 1.2, mat.madera, papelCarteleraMat, mat.vidrio);
  agregarVentanaColonial(anexos, 'O', 625, 544, 553, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(anexos, 'E', 667, 526, 535, 0.9, 1.9, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(anexos, 'E', 667, 544, 553, 0.9, 1.9, mat.vidrio, mat.hierro, mat.madera);

  // --- Aulas 18 y 19 (`625..667, 482..520`, Foto 3) ---
  for (const py of [483.5, 495, 505, 518.5]) {
    agregarPilastraAltura(anexos, 'E', 667, py, 0.66, 3.55, mat.madera);
  }
  anexos.add(
    crearCajaPlanta(666.5, 486, 667.5, 494, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(666.3, 485.2, 667.7, 494.8, 2.75, 0.14, mat.madera),
    crearCajaPlanta(667.2, 489.2, 667.7, 490.8, 1.55, 0.3, placaAzulMat),
    crearCajaPlanta(667.2, 495.1, 667.7, 496.3, 1.65, 0.35, placaAmarillaMat),
    crearCajaPlanta(666.5, 506, 667.5, 514, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(666.3, 505.2, 667.7, 514.8, 2.75, 0.14, mat.madera),
    crearCajaPlanta(667.2, 509.2, 667.7, 510.8, 1.55, 0.3, placaAzulMat),
  );
  agregarVentanaColonial(anexos, 'E', 667, 497, 503, 0.9, 1.9, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(anexos, 'N', 482, 633, 643, 0.9, 1.9, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaColonial(anexos, 'N', 482, 651, 660, 0.9, 1.9, mat.vidrio, mat.hierro, mat.madera);

  grupo.add(anexos);

  // =========================================================================
  // 4. ENTORNO, RAMPAS Y VEGETACIÓN (`entorno-vicerrectorado`)
  // =========================================================================
  const entorno = new THREE.Group();
  entorno.name = 'entorno-vicerrectorado';

  // Franja de gravilla oeste (`518..525, 482..561`), patio vacío (`553..625, 536..561`) y rampas sur con caico
  entorno.add(
    crearCajaPlanta(518, 482, 525, 561, 0, 0.045, gravillaMat),
    crearCajaPlanta(553, 536, 625, 561, 0, 0.04, tierraMat),
    crearCajaPlanta(558, 548, 604, 561, 0.04, 0.015, gravillaMat),
    crearCajaPlanta(529, 561, 538, 570, 0, 0.09, concretoClaroMat),
    crearCajaPlanta(629, 561, 640, 572, 0, 0.1, concretoClaroMat),
    crearCajaPlanta(640, 561, 666, 566, 0, 0.09, concretoClaroMat),
    crearCajaPlanta(653, 566, 665, 572, 0, 0.09, concretoClaroMat),
  );
  for (const cy of [564, 568]) {
    entorno.add(
      crearCajaPlanta(529, cy - 0.35, 538, cy + 0.35, 0.09, 0.01, caicoMat),
      crearCajaPlanta(653, cy + 1 - 0.35, 665, cy + 1 + 0.35, 0.09, 0.01, caicoMat),
    );
  }
  for (const cy of [563, 566.8, 570.6]) {
    entorno.add(crearCajaPlanta(629, cy - 0.35, 640, cy + 0.35, 0.1, 0.01, caicoMat));
  }
  for (const [px, py] of [
    [560, 559.5],
    [568, 559.5],
    [575, 559.5],
    [583, 559.5],
    [590, 559.5],
    [597, 559.5],
    [605, 559.5],
    [614, 558.5],
    [622, 558.5],
  ] as const) {
    entorno.add(crearPiedraLowPoly(px, py, 0.85, 0.04, px + py, piedraMat));
  }

  // Accesos y cama de tierra frente a A-18/A-19 (`667..679, 482..520`, Foto 3)
  entorno.add(
    crearCajaPlanta(667, 485, 678, 495, 0, 0.08, concretoClaroMat),
    crearCajaPlanta(667, 505, 678, 515, 0, 0.08, concretoClaroMat),
    crearCajaPlanta(667, 495, 678, 505, 0, 0.05, tierraMat),
    crearCajaPlanta(676, 514, 679, 517, 0, 0.06, concretoClaroMat),
    crearCajaPlanta(676.6, 514.5, 678.4, 516.5, 0.06, 0.015, rejillaGrisMat),
    crearArbolRealista(672, 500, 4.8, 'palmera', 180, mat),
    crearArbustoLowPoly(670, 494.5, 1.5, florMagentaMat),
  );

  // Vegetación perimetral (palmas esbeltas NW/escalera/sur + arbusto floral oeste)
  entorno.add(
    crearArbolRealista(520, 484, 5.5, 'palmera', 181, mat),
    crearArbustoLowPoly(522, 498, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(522.2, 499.2, 1.1, florMagentaMat),
    crearArbolRealista(562, 480, 4.5, 'palmera', 182, mat),
    crearArbustoLowPoly(562, 481.5, 1.6, mat.copaClara),
    crearArbolRealista(546, 567, 5.0, 'palmera', 183, mat),
    crearArbolRealista(653, 567, 4.8, 'palmera', 184, mat),
    crearArbustoLowPoly(627, 564, 1.3, mat.copaBrillante),
  );
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    entorno.add(
      crearPiedraLowPoly(546 + Math.cos(ang) * 2.2, 567 + Math.sin(ang) * 2.2, 0.85, 0.03, i + 91, piedraMat),
      crearPiedraLowPoly(653 + Math.cos(ang) * 1.8, 567 + Math.sin(ang) * 1.8, 0.75, 0.03, i + 101, piedraMat),
    );
  }

  grupo.add(entorno);
  return grupo;
}
