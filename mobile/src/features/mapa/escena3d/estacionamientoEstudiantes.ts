import * as THREE from 'three';

import { COLOR_AMARILLO_VIAL, COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearBarraEntre,
  crearCajaPlanta,
  crearPiedraLowPoly,
  crearPortonHierro,
  crearTechoDosAguasMesh,
  crearTechoUnAguaMesh,
  crearVehiculo,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarTramoCerca(
  grupo: THREE.Group,
  x: number,
  y1: number,
  y2: number,
  mallaPosteMat: THREE.Material,
  mallaPanelMat: THREE.Material,
) {
  const [wx, wz1] = aMundo(x, y1);
  const [, wz2] = aMundo(x, y2);
  const zMin = Math.min(wz1, wz2);
  const zMax = Math.max(wz1, wz2);

  for (let py = y1; py < y2; py += 16) {
    const [, wzP] = aMundo(x, py);
    grupo.add(crearBarraEntre([wx, 0.25, wzP], [wx, 2.65, wzP], 0.07, mallaPosteMat, true));
  }
  grupo.add(crearBarraEntre([wx, 0.25, wz2], [wx, 2.65, wz2], 0.07, mallaPosteMat, true));

  for (const hRiel of [0.35, 1.45, 2.55]) {
    grupo.add(crearBarraEntre([wx, hRiel, wz1], [wx, hRiel, wz2], 0.04, mallaPosteMat));
  }

  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 2.2, Math.max(0.2, zMax - zMin)),
    mallaPanelMat,
  );
  panel.position.set(wx, 1.45, (zMin + zMax) / 2);
  grupo.add(panel);
}

/**
 * Esculpe el Estacionamiento de Estudiantes al oeste detrás de las Canchas
 * (`x = -148..-4, y = 235..650`), su corredor recto desde el puente
 * (`x = -4..186, y = 496..508`) y su portal monumental de acceso al oeste
 * (`x = -172..-146, y = 478..526`): superficie de tierra, camellón central
 * recortado para giro vehicular con alcorques y palmeras encima, garita elevada
 * al extremo este de la acera y vehículos orientados hacia el camellón.
 */
export function construirEstacionamientoEstudiantes(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'EstacionamientoEstudiantes';

  const concretoMat = new THREE.MeshStandardMaterial({ color: '#EAE3D3', roughness: 0.84 });
  const gravillaMat = new THREE.MeshStandardMaterial({ color: COLOR_GRAVILLA, roughness: 0.9 });
  const loteMat = new THREE.MeshStandardMaterial({ color: '#B5946D', roughness: 0.94 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7D5E43', roughness: 0.92 });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.82 });
  const brocalAmarilloMat = new THREE.MeshStandardMaterial({ color: COLOR_AMARILLO_VIAL, roughness: 0.72 });
  const blancoMarcaMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7 });
  const rojoTalanqueraMat = new THREE.MeshStandardMaterial({ color: '#E0433E', roughness: 0.55 });
  const mallaPosteMat = new THREE.MeshStandardMaterial({
    color: '#6A737C',
    metalness: 0.45,
    roughness: 0.5,
  });
  const mallaPanelMat = new THREE.MeshStandardMaterial({
    color: '#9BA5AE',
    transparent: true,
    opacity: 0.26,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const piedraMat = new THREE.MeshStandardMaterial({
    color: '#766A5B',
    roughness: 0.88,
    flatShading: true,
  });
  const focoLuzMat = new THREE.MeshStandardMaterial({
    color: '#FFF6CF',
    emissive: '#FFE598',
    emissiveIntensity: 0.55,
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

  // =========================================================================
  // 1. SENDERO RECTO DESDE EL PUENTE (`sendero-acceso-estacionamiento`)
  // =========================================================================
  const sendero = new THREE.Group();
  sendero.name = 'sendero-acceso-estacionamiento';

  const [lx1, lz1] = aMundo(65, 484);
  const [lx2] = aMundo(112, 484);
  const [, lz2] = aMundo(65, 468);

  sendero.add(
    // Hombros de gravilla clara flanqueando el pasillo (`y = 486..496` y `508..516`)
    crearCajaPlanta(-4, 486, 186, 496, 0, 0.04, gravillaMat),
    crearCajaPlanta(-4, 508, 186, 516, 0, 0.04, gravillaMat),
    // Franja de tierra natural al norte + bordillo rústico de 2 troncos horizontales
    crearCajaPlanta(2, 456, 118, 486, 0, 0.028, tierraMat),
    crearBarraEntre([lx1, 0.14, lz1], [lx2, 0.14, lz1], 0.24, mat.tronco, true),
    crearBarraEntre([lx1, 0.14, lz1], [lx1, 0.14, lz2], 0.24, mat.tronco, true),
  );
  for (let x = 4; x <= 184; x += 12) {
    sendero.add(crearCajaPlanta(x - 0.4, 496, x + 0.4, 508, 0.05, 0.012, caicoMat));
  }
  grupo.add(sendero);

  // =========================================================================
  // 2. CERCA DE MALLA CICLÓN Y PORTÓN PEATONAL (`cerca-estacionamiento-estudiantes`)
  // =========================================================================
  const cerca = new THREE.Group();
  cerca.name = 'cerca-estacionamiento-estudiantes';

  cerca.add(
    crearCajaPlanta(-5, 235, -3, 494, 0, 0.28, concretoMat),
    crearCajaPlanta(-5, 510, -3, 650, 0, 0.28, concretoMat),
  );
  agregarTramoCerca(cerca, -4, 235, 494, mallaPosteMat, mallaPanelMat);
  agregarTramoCerca(cerca, -4, 510, 650, mallaPosteMat, mallaPanelMat);

  // Hoja de portón metálico semiabierta en el costado sur del paso (`y = 510`)
  const [pxPorton, pzPorton] = aMundo(-4, 510);
  const [pxAbierto, pzAbierto] = aMundo(-9, 514);
  cerca.add(
    crearBarraEntre([pxPorton, 0.25, pzPorton], [pxAbierto, 0.25, pzAbierto], 0.04, mallaPosteMat),
    crearBarraEntre([pxPorton, 2.45, pzPorton], [pxAbierto, 2.45, pzAbierto], 0.04, mallaPosteMat),
    crearBarraEntre([pxAbierto, 0.25, pzAbierto], [pxAbierto, 2.45, pzAbierto], 0.05, mallaPosteMat),
  );

  for (let i = 0; i < 9; i++) {
    const py = 517 + i * 5.5;
    cerca.add(crearPiedraLowPoly(4.5 + (i % 2) * 1.2, py, 1.35, 0.04, 300 + i, piedraMat));
  }
  grupo.add(cerca);

  // =========================================================================
  // 3. GARITA METÁLICA ELEVADA AL EXTREMO ESTE DE LA ACERA CENTRAL (`garita-estacionamiento-estudiantes`)
  // =========================================================================
  const garita = new THREE.Group();
  garita.name = 'garita-estacionamiento-estudiantes';

  const techoGarita = crearTechoDosAguasMesh(-23.5, 499.5, -16.5, 504.5, 4.55, {
    eje: 'x',
    altura: 0.85,
    alero: { n: 0.9, s: 0.9, e: 0.9, o: 0.9 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoGarita);

  garita.add(
    crearCajaPlanta(-23.4, 499.6, -16.6, 504.4, 2.95, 0.17, mat.hierro),
    techoGarita,
  );

  const patasGarita: readonly [number, number, number, number][] = [
    [-24, 499, -23.2, 499.8],
    [-16, 499, -16.8, 499.8],
    [-24, 505, -23.2, 504.2],
    [-16, 505, -16.8, 504.2],
  ];
  for (const [bx, by, tx, ty] of patasGarita) {
    const [wxB, wzB] = aMundo(bx, by);
    const [wxT, wzT] = aMundo(tx, ty);
    garita.add(
      crearBarraEntre([wxB, 0.16, wzB], [wxT, 3.0, wzT], 0.08, mat.hierro, true),
      crearBarraEntre([wxT, 3.12, wzT], [wxT, 4.55, wzT], 0.065, mat.hierro, true),
    );
  }
  const [gO, gN] = aMundo(-23.2, 499.8);
  const [gE, gS] = aMundo(-16.8, 504.2);
  garita.add(
    crearBarraEntre([gO, 0.25, gN], [gE, 2.9, gN], 0.04, mat.hierro),
    crearBarraEntre([gE, 0.25, gN], [gO, 2.9, gN], 0.04, mat.hierro),
    crearBarraEntre([gO, 0.25, gS], [gE, 2.9, gS], 0.04, mat.hierro),
    crearBarraEntre([gE, 0.25, gS], [gO, 2.9, gS], 0.04, mat.hierro),
  );
  for (const hCab of [3.85, 4.52]) {
    garita.add(
      crearBarraEntre([gO, hCab, gN], [gE, hCab, gN], 0.04, mat.hierro),
      crearBarraEntre([gO, hCab, gS], [gE, hCab, gS], 0.04, mat.hierro),
      crearBarraEntre([gO, hCab, gN], [gO, hCab, gS], 0.04, mat.hierro),
      crearBarraEntre([gE, hCab, gN], [gE, hCab, gS], 0.04, mat.hierro),
    );
  }
  grupo.add(garita);

  // =========================================================================
  // 4. LOTE DE TIERRA, ACERA CENTRAL RECORTADA Y VEHÍCULOS (`lote-estacionamiento-estudiantes`)
  // =========================================================================
  const lote = new THREE.Group();
  lote.name = 'lote-estacionamiento-estudiantes';

  lote.add(
    // Gran explanada de tierra (`-148..-4, 235..650`)
    crearCajaPlanta(-148, 235, -4, 650, 0, 0.025, loteMat),
    // Camellón peatonal central recortado en `x = -116..-4` para giro vehicular al oeste
    crearCajaPlanta(-116, 496, -4, 508, 0.035, 0.125, concretoMat),
    crearCajaPlanta(-116, 495.2, -4, 496.2, 0.035, 0.145, brocalAmarilloMat),
    crearCajaPlanta(-116, 507.8, -4, 508.8, 0.035, 0.145, brocalAmarilloMat),
    crearCajaPlanta(-5, 495.2, -4, 508.8, 0.035, 0.145, brocalAmarilloMat),
    crearCajaPlanta(-116, 495.2, -115, 508.8, 0.035, 0.145, brocalAmarilloMat),
  );
  for (let x = -108; x <= -28; x += 16) {
    lote.add(crearCajaPlanta(x - 0.4, 496.2, x + 0.4, 507.8, 0.16, 0.012, caicoMat));
  }

  // Vehículos estacionados en dirección de las flechas hacia el camellón central
  const carrosEst: readonly [number, number, number, string][] = [
    // Lado sur (`y > 508`) mirando hacia el norte (`rotY = Math.PI / 2`)
    [-120, 534, Math.PI / 2, '#FFFDF7'],
    [-84, 534, Math.PI / 2, '#5B6E87'],
    [-48, 534, Math.PI / 2, '#F2B84B'],
    [-22, 534, Math.PI / 2, '#49B0A4'],
    [-104, 586, Math.PI / 2, '#3B82F6'],
    [-64, 586, Math.PI / 2, '#FFFDF7'],
    // Lado norte (`y < 496`) mirando hacia el sur (`rotY = -Math.PI / 2`)
    [-120, 470, -Math.PI / 2, '#F2B84B'],
    [-84, 470, -Math.PI / 2, '#49B0A4'],
    [-48, 470, -Math.PI / 2, '#FFFDF7'],
    [-22, 470, -Math.PI / 2, '#3B82F6'],
    [-104, 395, -Math.PI / 2, '#5B6E87'],
    [-58, 330, -Math.PI / 2, '#E86A58'],
  ];
  for (const [cx, cy, rotY, color] of carrosEst) {
    lote.add(
      crearVehiculo(cx, cy, rotY, color, 'auto', {
        vidrio: mat.vidrio,
        llanta: mat.llanta,
        zocaloAzul: mat.zocalo,
      }),
    );
  }

  for (const lx of [-100, -52]) {
    for (const ly of [365, 575]) {
      const [wx, wz] = aMundo(lx, ly);
      const luminaria = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.34), focoLuzMat);
      luminaria.position.set(wx, 6.85, wz);
      lote.add(
        crearBarraEntre([wx, 0.03, wz], [wx, 6.8, wz], 0.14, mat.hierro, true),
        luminaria,
      );
    }
  }
  grupo.add(lote);

  // =========================================================================
  // 5. PORTAL MONUMENTAL DE ENTRADA OESTE (`portal-estacionamiento-estudiantes`)
  // =========================================================================
  const portal = new THREE.Group();
  portal.name = 'portal-estacionamiento-estudiantes';

  const pilaresPortal: readonly [number, number][] = [
    [-170, 480],
    [-170, 520],
    [-148, 480],
    [-148, 520],
  ];
  for (const [px, py] of pilaresPortal) {
    portal.add(
      crearCajaPlanta(px, py, px + 4, py + 4, 0, 0.95, mat.zocalo),
      crearCajaPlanta(px + 0.4, py + 0.4, px + 3.6, py + 3.6, 0.95, 3.55, mat.madera),
    );
  }

  const techoPortal = crearTechoDosAguasMesh(-171, 479, -145, 525, 4.5, {
    eje: 'x',
    altura: 3.1,
    alero: { n: 1.8, s: 1.8, e: 1.8, o: 1.8 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: true,
  });
  registrarTechoColonial(techoPortal);

  const techoCaseta = crearTechoUnAguaMesh(-170, 462, -150, 476, 2.85, 'N', {
    altura: 1.0,
    alero: { n: 0.4, s: 0.2, e: 1.0, o: 1.0 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoCaseta);

  portal.add(
    techoPortal,
    // Dos hojas abiertas de portón negro + isleta central con talanqueras
    crearPortonHierro(-170, 484, 15, 2.55, -Math.PI * 0.38, mat.hierro),
    crearPortonHierro(-170, 520, 15, 2.55, Math.PI * 0.38, mat.hierro),
    crearCajaPlanta(-168, 500, -148, 504, 0, 0.38, brocalAmarilloMat),
    crearCajaPlanta(-160, 501, -157, 503, 0.38, 1.25, brocalAmarilloMat),
    crearCajaPlanta(-159.5, 483, -158, 501, 0.95, 0.16, blancoMarcaMat),
    crearCajaPlanta(-159.5, 488, -157.9, 493, 0.95, 0.17, rojoTalanqueraMat),
    crearCajaPlanta(-159.5, 503, -158, 521, 0.95, 0.16, blancoMarcaMat),
    crearCajaPlanta(-159.5, 510, -157.9, 515, 0.95, 0.17, rojoTalanqueraMat),
    // Caseta lateral blanca al norte (`-170..-150, 462..476`)
    crearCajaPlanta(-170, 462, -150, 476, 0, 0.95, mat.zocalo),
    crearCajaPlanta(-170, 462, -150, 476, 0.95, 1.9, mat.estuco),
    crearCajaPlanta(-165, 475.4, -155, 476.4, 1.35, 1.05, mat.vidrio),
    techoCaseta,
  );
  grupo.add(portal);

  // =========================================================================
  // 6. VEGETACIÓN, PALMERAS EN LA ACERA Y FAROLES (`vegetacion-estacionamiento-estudiantes`)
  // =========================================================================
  const vegetacion = new THREE.Group();
  vegetacion.name = 'vegetacion-estacionamiento-estudiantes';

  for (const ax of [-56, -94]) {
    vegetacion.add(
      // Alcorques con borde de concreto y tierra encima de la acera central (`y = 502`)
      crearCajaPlanta(ax - 3.4, 498.6, ax + 3.4, 505.4, 0.16, 0.025, concretoMat),
      crearCajaPlanta(ax - 3, 499, ax + 3, 505, 0.16, 0.035, tierraMat),
    );
  }

  const arbolesEst: readonly [number, number, number, 'frondoso' | 'palmera'][] = [
    // Palmeras y árbol alto enmarcando el portón desde las canchas (Foto 2)
    [8, 522, 8.2, 'palmera'],
    [8, 540, 8.6, 'palmera'],
    [8, 558, 7.8, 'palmera'],
    [10, 480, 12.5, 'frondoso'],
    [12, 462, 12.0, 'palmera'],
    [12, 442, 11.5, 'palmera'],
    // Palmeras plantadas encima de la acera central
    [-56, 502, 9.5, 'palmera'],
    [-94, 502, 9.5, 'palmera'],
    // Árboles perimetrales del lote oeste (despejados del portal)
    [-178, 280, 11.5, 'frondoso'],
    [-178, 410, 11.0, 'frondoso'],
    [-178, 570, 12.0, 'frondoso'],
    [-95, 228, 11.0, 'frondoso'],
    [-35, 228, 10.5, 'frondoso'],
    [-95, 656, 11.5, 'frondoso'],
    [-35, 656, 10.5, 'frondoso'],
  ];
  arbolesEst.forEach(([ax, ay, rad, tipo], idx) => {
    const arbol = crearArbolRealista(ax, ay, rad, tipo, 280 + idx, matArbol);
    if (ay === 502) arbol.position.y = 0.18;
    vegetacion.add(arbol);
  });

  for (const [fx, fy] of [
    [6, 566],
    [6, 452],
  ] as const) {
    const [wx, wz] = aMundo(fx, fy);
    const farol = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.28), focoLuzMat);
    farol.position.set(wx, 3.15, wz);
    vegetacion.add(
      crearBarraEntre([wx, 0.03, wz], [wx, 3.05, wz], 0.075, mat.hierro, true),
      farol,
    );
  }
  grupo.add(vegetacion);

  return grupo;
}
