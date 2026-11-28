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

/**
 * Esculpe el pabellón colonial de Sala de Conferencias I, Aula 22, Aula 23 y Salón de Dibujo
 * (`588..683, 106..248`) junto con su jardín frontal (`248..271`):
 * - `techo-sala-conf-1`: cubiertas a cuatro aguas de los bloques frontal izquierdo (Sala Conf. I),
 *   frontal derecho (A-22) y trasero (Salón de Dibujo + A-23), cubierta baja del pasillo central
 *   con sofito blanco y luminarias, y sobretecho central ventilado con celosía.
 * - `fachada-sala-conf-1`: fachadas exteriores con ventanas enrejadas y pilastras, pórtico con
 *   suelo azul y columna de base turquesa con pie de amigo, acceso retranqueado de A-22, acceso
 *   doble de Sala Conf. I, acceso de A-23 y la puerta grande y ancha del Salón de Dibujo al fondo.
 * - `jardin-sala-conf-1`: caminería con franjas de caico, óvalo de gravilla, palmera central
 *   bordeada de piedras, vegetación baja y letrero turquesa.
 */
export function construirBloqueSalaConf1(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueSalaConf1';

  const concretoClaroMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const sueloAzulMat = new THREE.MeshLambertMaterial({ color: '#3C849A' });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F0ECE3', side: THREE.DoubleSide });
  const celosiaMat = new THREE.MeshLambertMaterial({ color: '#4A3528' });
  const piedraMat = new THREE.MeshLambertMaterial({ color: '#7A7369' });
  const placaOscuraMat = new THREE.MeshLambertMaterial({ color: '#202428' });
  const blancoLuminariaMat = new THREE.MeshLambertMaterial({ color: '#F5F4EE' });
  const letreroTurquesaMat = new THREE.MeshLambertMaterial({ color: '#3B8C88' });

  // =========================================================================
  // 1. TECHOS Y SOBRETECHO VENTILADO (`techo-sala-conf-1`)
  // =========================================================================
  const techoGrupo = new THREE.Group();
  techoGrupo.name = 'techo-sala-conf-1';

  techoGrupo.add(
    // Bloque izquierdo: Sala de Conferencias I (`588..626, 175..248`)
    crearTechoCuatroAguasMesh(588, 175, 626, 248, 3.65, {
      altura: 1.65,
      alero: { n: 0, s: 2.4, e: 1.4, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
    // Bloque derecho: Aula 22 (`642..683, 175..248`)
    crearTechoCuatroAguasMesh(642, 175, 683, 248, 3.65, {
      altura: 1.65,
      alero: { n: 0, s: 2.4, e: 2.2, o: 1.4 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
    // Bloque trasero: Salón de Dibujo + Aula 23 (`588..683, 106..175`)
    crearTechoCuatroAguasMesh(588, 106, 683, 175, 3.65, {
      altura: 1.85,
      alero: { n: 2.2, s: 0, e: 2.2, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
  );

  // Cubierta baja del pasillo central (`625..643, 175..248`) y sofito blanco continuo
  const [pxO, pzN] = aMundo(625, 175);
  const [pxE, pzS] = aMundo(643, 248);
  const [psxO, pszR] = aMundo(626, 238);
  const [psxE, pszS] = aMundo(652, 248);
  const [pcxE] = aMundo(642, 238);
  techoGrupo.add(
    crearQuad3D([pxO, 3.62, pzN], [pxE, 3.62, pzN], [pxE, 3.55, pzS], [pxO, 3.55, pzS], 2.8, 2.2, mat.tejaHito),
    crearQuad3D([psxO, 3.5, pzN], [pcxE, 3.5, pzN], [pcxE, 3.5, pszR], [psxO, 3.5, pszR], 2.0, 1.5, sofitoBlancoMat),
    crearQuad3D([psxO, 3.5, pszR], [psxE, 3.5, pszR], [psxE, 3.5, pszS], [psxO, 3.5, pszS], 2.0, 1.5, sofitoBlancoMat),
    crearCajaPlanta(626, 246.5, 652, 247.5, 3.36, 0.16, mat.madera),
  );
  for (const ly of [188, 206, 224, 240]) {
    techoGrupo.add(crearCajaPlanta(632.5, ly - 1.4, 635.5, ly + 1.4, 3.44, 0.06, blancoLuminariaMat));
  }

  // Sobretecho / monitor central ventilado (`614..656, 152..188`)
  techoGrupo.add(
    crearCajaPlanta(614.2, 152.2, 655.8, 187.8, 4.25, 0.7, mat.estuco),
    crearCajaPlanta(614, 152, 656, 188, 4.45, 0.37, celosiaMat),
    crearTechoCuatroAguasMesh(614, 152, 656, 188, 4.95, {
      altura: 1.15,
      alero: { n: 1.8, s: 2.0, e: 1.8, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
  );

  registrarTechoColonial(techoGrupo);
  grupo.add(techoGrupo);

  // =========================================================================
  // 2. FACHADAS, PÓRTICO Y PASILLO (`fachada-sala-conf-1`)
  // =========================================================================
  const fachada = new THREE.Group();
  fachada.name = 'fachada-sala-conf-1';

  // --- Sur: Sala de Conferencias I (`588..626, y = 248`) ---
  for (const px of [589.5, 606, 625]) {
    agregarPilastraAltura(fachada, 'S', 248, px, 0.66, 3.65, mat.madera);
  }
  for (const [vx1, vx2] of [
    [592, 601],
    [610, 619],
  ] as const) {
    agregarVentanaColonial(fachada, 'S', 248, vx1, vx2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }
  fachada.add(crearCajaPlanta(595, 249, 602, 252, 0.05, 0.06, concretoClaroMat));

  // --- Sur: Aula 22 (`652..683, y = 248`) ---
  for (const px of [653, 668, 682]) {
    agregarPilastraAltura(fachada, 'S', 248, px, 0.66, 3.65, mat.madera);
  }
  for (const [vx1, vx2] of [
    [656, 664],
    [672, 680],
  ] as const) {
    agregarVentanaColonial(fachada, 'S', 248, vx1, vx2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Pórtico y pasillo central (`626..652, 175..248`) ---
  fachada.add(
    crearCajaPlanta(626, 175, 642, 238, 0, 0.12, concretoClaroMat),
    crearCajaPlanta(626, 238, 652, 248, 0, 0.12, sueloAzulMat),
    // Columna cuadrada con base azul en `(642.5, 247)` + pies de amigo diagonales
    crearCajaPlanta(641.6, 246.1, 643.4, 247.9, 0.12, 0.7, mat.zocalo),
    crearCajaPlanta(641.8, 246.3, 643.2, 247.7, 0.82, 2.66, mat.madera),
  );
  const [colX, colZ] = aMundo(642.5, 247);
  const [paEX] = aMundo(646.5, 247);
  const [paOX] = aMundo(639.0, 247);
  fachada.add(
    crearBarraEntre([colX, 2.75, colZ], [paEX, 3.4, colZ], 0.06, mat.madera),
    crearBarraEntre([colX, 2.75, colZ], [paOX, 3.4, colZ], 0.06, mat.madera),
  );

  // Puerta de Aula 22 en el retranqueo (`y = 238`)
  fachada.add(
    crearCajaPlanta(644, 237.5, 651, 238.5, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(643.2, 237.3, 651.8, 238.7, 2.75, 0.14, mat.madera),
  );

  // Puerta doble de Sala de Conferencias I en muro oeste del pasillo (`x = 626`)
  fachada.add(
    crearCajaPlanta(625.5, 216, 626.5, 226, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(625.3, 215.2, 626.7, 226.8, 2.75, 0.14, mat.madera),
    crearCajaPlanta(625.6, 220.7, 626.6, 221.3, 0.12, 2.63, mat.madera),
  );

  // Puerta de Aula 23 en muro este hacia el fondo del pasillo (`x = 642`)
  fachada.add(
    crearCajaPlanta(641.5, 182, 642.5, 190, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(641.3, 181.2, 642.7, 190.8, 2.75, 0.14, mat.madera),
  );

  // Puerta grande y ancha del Salón de Dibujo al final del pasillo (`y = 175`)
  fachada.add(
    crearCajaPlanta(627.5, 174.5, 640.5, 175.5, 0.12, 2.63, mat.hierro),
    crearCajaPlanta(633.7, 174.4, 634.3, 175.6, 0.12, 2.63, placaOscuraMat),
    crearCajaPlanta(630, 175.4, 631.4, 175.7, 1.55, 0.25, blancoLuminariaMat),
    crearCajaPlanta(626.8, 174.3, 641.2, 175.7, 2.75, 0.14, mat.madera),
  );
  const [trX1, trZ] = aMundo(627.5, 175.5);
  const [trX2] = aMundo(640.5, 175.5);
  for (const tz of [2.95, 3.07, 3.19]) {
    fachada.add(crearBarraEntre([trX1, tz, trZ], [trX2, tz, trZ], 0.032, mat.madera));
  }

  // --- Oeste (`x = 588`, Salón de Dibujo + Sala Conf. I) ---
  for (const py of [108, 130, 152, 175, 198, 222, 246.5]) {
    agregarPilastraAltura(fachada, 'O', 588, py, 0.66, 3.65, mat.madera);
  }
  for (const [vy1, vy2] of [
    [114, 124],
    [136, 146],
    [158, 168],
    [182, 192],
    [204, 214],
    [228, 238],
  ] as const) {
    agregarVentanaColonial(fachada, 'O', 588, vy1, vy2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Este (`x = 683`, A-23 + A-22) ---
  for (const py of [108, 130, 152, 175, 198, 222, 246.5]) {
    agregarPilastraAltura(fachada, 'E', 683, py, 0.66, 3.65, mat.madera);
  }
  for (const [vy1, vy2] of [
    [114, 124],
    [136, 146],
    [158, 168],
    [182, 192],
    [204, 214],
    [228, 238],
  ] as const) {
    agregarVentanaColonial(fachada, 'E', 683, vy1, vy2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  // --- Norte (`y = 106`, Salón de Dibujo + A-23) ---
  for (const px of [590, 612, 634, 658, 681.5]) {
    agregarPilastraAltura(fachada, 'N', 106, px, 0.66, 3.65, mat.madera);
  }
  for (const [vx1, vx2] of [
    [596, 606],
    [618, 628],
    [642, 652],
    [664, 674],
  ] as const) {
    agregarVentanaColonial(fachada, 'N', 106, vx1, vx2, 0.85, 1.95, mat.vidrio, mat.hierro, mat.madera);
  }

  grupo.add(fachada);

  // =========================================================================
  // 3. JARDÍN FRONTAL SUR (`jardin-sala-conf-1`, `588..683, 248..271`)
  // =========================================================================
  const jardin = new THREE.Group();
  jardin.name = 'jardin-sala-conf-1';

  jardin.add(
    crearCajaPlanta(588, 249, 683, 256, 0, 0.06, concretoClaroMat),
    crearCajaPlanta(626, 248, 644, 256, 0, 0.06, concretoClaroMat),
    crearCajaPlanta(596, 256, 674, 271, 0, 0.045, gravillaMat),
    crearArbolRealista(634, 263, 10.5, 'palmera', 170, mat),
  );
  for (let cx = 594; cx <= 676; cx += 11) {
    jardin.add(crearCajaPlanta(cx - 0.35, 249, cx + 0.35, 256, 0.06, 0.01, caicoMat));
  }

  // Piedras bordeando la caminería (`y = 256.5`) y anillo en la base de la palmera
  for (let i = 0; i < 8; i++) {
    const px = 594 + i * 11;
    jardin.add(crearPiedraLowPoly(px, 256.5, 0.9, 0.03, i + 71, piedraMat));
  }
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const px = 634 + Math.cos(ang) * 3.8;
    const py = 263 + Math.sin(ang) * 3.2;
    jardin.add(crearPiedraLowPoly(px, py, 1.0, 0.03, i + 81, piedraMat));
  }
  jardin.add(
    crearArbustoLowPoly(631, 263.5, 1.5, mat.copaOscura),
    crearArbustoLowPoly(637, 262.5, 1.4, mat.copaBrillante),
  );

  for (const [ax, ay, rad] of [
    [598, 249.5, 1.6],
    [612, 249.5, 1.7],
    [623, 250, 1.5],
    [664, 264, 1.8],
    [674, 262, 1.7],
  ] as const) {
    jardin.add(crearArbustoLowPoly(ax, ay, rad, mat.copaClara));
  }

  // Pequeño cartel turquesa `"PROTEGEME"` en `(668, 268)`
  const [lx, lz] = aMundo(668, 268);
  const tablilla = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.3, 0.07), letreroTurquesaMat);
  tablilla.position.set(lx, 0.58, lz);
  tablilla.rotation.set(-0.2, 0.25, 0);
  tablilla.castShadow = true;
  jardin.add(crearCajaPlanta(667.7, 267.7, 668.3, 268.3, 0.04, 0.55, mat.madera), tablilla);

  grupo.add(jardin);
  return grupo;
}
