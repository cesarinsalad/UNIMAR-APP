import * as THREE from 'three';

import { COLOR_CAICO, ESCALA, METROS_POR_PISO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearQuad3D,
  crearTechoDosAguasMesh,
  crearTechoUnAguaMesh,
  crearTriangulo3D,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function agregarVentanaReja(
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
      crearCajaPlanta(a1, posFija - 0.5, a2, posFija + 0.5, zBase, alto, vidrioMat),
      crearCajaPlanta(a1 - 0.6, posFija - 0.65, a2 + 0.6, posFija + 0.65, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.55);
    const [wx2] = aMundo(a2, posFija + sign * 0.55);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.04, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.038, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.5, a1, posFija + 0.5, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.65, a1 - 0.6, posFija + 0.65, a2 + 0.6, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.55, a1);
    const [, wz2] = aMundo(posFija + sign * 0.55, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.04, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.038, rejaMat));
    }
  }
}

function crearMacetaConPalmita(
  x: number,
  y: number,
  yBase: number,
  macetaMat: THREE.Material,
  palmaMat: THREE.Material,
  talloMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);

  const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.17, 0.36, 7), macetaMat);
  maceta.position.y = 0.18;
  maceta.castShadow = true;
  g.add(maceta);

  const fuste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.55, 5), talloMat);
  fuste.position.y = 0.58;
  g.add(fuste);

  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const hoja = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.62, 4), palmaMat);
    hoja.position.set(Math.cos(ang) * 0.18, 0.86, Math.sin(ang) * 0.18);
    hoja.rotation.z = -Math.cos(ang) * 0.82;
    hoja.rotation.x = Math.sin(ang) * 0.82;
    hoja.castShadow = true;
    g.add(hoja);
  }
  return g;
}

/**
 * Esculpe el complejo arquitectónico del suroeste alrededor del patio en U:
 * - Vicerrectorado de Extensión (Piso 1) y Decanato de Humanidades y Arte (PB):
 *   edificio colonial de 2 pisos (`307..378, 577..613`), escalera exterior al norte
 *   con antepecho oblicuo, 2 puertas de servicio bajo el descanso, cartelera,
 *   ventanal cuadrado con emblema UNIMAR, ventana ojival y puerta de Decanato al este.
 * - Patio central en U (`378..406, 574..626`) con pavimento en caico y mosaico de piedras
 *   de centro azul.
 * - Secretaría General (izq. en vista norte) y Recursos Humanos (der.): bloque de 1 piso
 *   al fondo sur (`y = 626`) con doble puerta de madera oscura y alero corrido.
 * - Aula Extensión (`406..448, 580..650`): ala este de 1 piso hacia el patio, con pilar
 *   esquinero, caja roja de alerta, ventanas enrejadas y cartelera.
 */
export function construirExtensionHumanidades(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'ComplejoExtensionHumanidades';
  // Desplazado +36 al este y +50 al sur para liberar el área exterior del Cafetín
  grupo.position.set(36 * ESCALA, 0, 50 * ESCALA);

  const h1 = 3.85;
  const hTecho1 = 3.88;
  const h2 = METROS_POR_PISO * 2; // 8.4 m

  const concretoMat = new THREE.MeshLambertMaterial({ color: '#CFC4AE' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const mosaicoMat = new THREE.MeshLambertMaterial({ color: '#A59E92' });
  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F2EFE6' });
  const turquesaMat = new THREE.MeshLambertMaterial({ color: '#84C3BE' });
  const rojoAlertaMat = new THREE.MeshLambertMaterial({ color: '#B52B23' });
  const verdeSalidaMat = new THREE.MeshLambertMaterial({ color: '#1E8B46' });
  const blancoEmblemaMat = new THREE.MeshLambertMaterial({ color: '#F5F4EE' });
  const marcoBlancoMat = new THREE.MeshLambertMaterial({ color: '#E6E2D6' });
  const macetaBarroMat = new THREE.MeshLambertMaterial({ color: '#A6583D' });

  // =========================================================================
  // 1. BLOQUE 2 PISOS: VICERRECTORADO DE EXTENSIÓN + DECANATO HUMANIDADES
  // =========================================================================
  const xBlqO = 307;
  const xBlqE = 378;
  const yBlqN = 577;
  const yBlqS = 613;

  // Techo de 2 aguas con alero profundo hacia el norte para cubrir escalera y descanso
  const techoVice = crearTechoDosAguasMesh(xBlqO, yBlqN, xBlqE, yBlqS, h2, {
    eje: 'x',
    altura: 1.65,
    alero: { n: 6.2, s: 2.0, e: 2.2, o: 2.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoVice.name = 'techo-vice-extension';
  registrarTechoColonial(techoVice);
  grupo.add(techoVice);

  // Sofito blanco, cabrios y puntales en "Y" del alero norte profundo
  const [wxVo, wzVnAlero] = aMundo(xBlqO - 2.0, yBlqN - 6.0);
  const [wxVe, wzVnPared] = aMundo(xBlqE + 2.0, yBlqN);
  const ySofOuter = h2 - 0.1;
  const ySofInner = h2 + 0.16;
  grupo.add(
    crearQuad3D(
      [wxVo, ySofOuter, wzVnAlero],
      [wxVe, ySofOuter, wzVnAlero],
      [wxVe, ySofInner, wzVnPared],
      [wxVo, ySofInner, wzVnPared],
      4,
      2,
      sofitoBlancoMat,
    ),
  );
  // Cabrios oscuros bajo el alero norte
  for (let i = 0; i <= 10; i++) {
    const px = xBlqO - 1.5 + (i / 10) * (xBlqE - xBlqO + 3.0);
    const [wxC] = aMundo(px, yBlqN);
    grupo.add(
      crearBarraEntre([wxC, ySofInner - 0.04, wzVnPared], [wxC, ySofOuter - 0.04, wzVnAlero], 0.06, mat.madera),
    );
  }
  // Postes oscuros y tornapuntas en Y sosteniendo las esquinas del alero norte
  for (const xPoste of [xBlqO + 2, xBlqE - 1.5]) {
    const [wxP, wzP] = aMundo(xPoste, yBlqN - 0.6);
    const [, wzExt] = aMundo(xPoste, yBlqN - 5.4);
    const dirE = xPoste < 340 ? 1 : -1;
    grupo.add(
      crearBarraEntre([wxP, 0, wzP], [wxP, h2, wzP], 0.15, mat.madera, true),
      crearBarraEntre([wxP, h2 - 1.45, wzP], [wxP, ySofOuter - 0.06, wzExt], 0.09, mat.madera),
      crearBarraEntre([wxP, h2 - 1.35, wzP], [wxP + dirE * 1.15, ySofOuter - 0.05, wzExt + 0.25], 0.08, mat.madera),
    );
  }
  // Cabrios en el alero este hacia el patio
  const [wxEaWall, wzEsAlero] = aMundo(xBlqE, yBlqN - 5.8);
  const [wxEaOut, wzEnAlero] = aMundo(xBlqE + 2.1, yBlqS + 1.8);
  grupo.add(
    crearQuad3D(
      [wxEaWall, h2 + 0.08, wzEsAlero],
      [wxEaOut, h2 - 0.05, wzEsAlero],
      [wxEaOut, h2 - 0.05, wzEnAlero],
      [wxEaWall, h2 + 0.08, wzEnAlero],
      1,
      4,
      sofitoBlancoMat,
    ),
  );
  for (let i = 0; i <= 7; i++) {
    const py = yBlqN - 4.5 + (i / 7) * (yBlqS - yBlqN + 6.0);
    const [, wzR] = aMundo(xBlqE, py);
    grupo.add(crearBarraEntre([wxEaWall, h2 + 0.02, wzR], [wxEaOut, h2 - 0.07, wzR], 0.055, mat.madera));
  }

  // --- Escalera exterior norte + fachada norte de 2 pisos ---
  const escaleraGrupo = new THREE.Group();
  escaleraGrupo.name = 'escalera-vice-extension';

  // Descanso superior (x = 309..332, y = 571.6..577) sobre volumen blanco cerrado
  escaleraGrupo.add(
    crearCajaPlanta(309, 571.6, 332, 577.2, 0.38, 3.82, mat.estuco),
    crearCajaPlanta(308.8, 571.4, 332.2, 577.2, 0, 0.38, mat.zocalo),
    crearCajaPlanta(308.8, 571.4, 332.2, 577.2, 4.18, 0.14, caicoMat),
    // Antepecho blanco de llegada arriba (h = 4.2..5.15)
    crearCajaPlanta(308.8, 571.3, 332.5, 572.1, 4.2, 0.98, mat.estuco),
    crearCajaPlanta(308.6, 571.1, 309.4, 577.2, 4.2, 0.98, mat.estuco),
    // Dos puertas oscuras de servicio bajo el descanso (como en la foto 2)
    crearCajaPlanta(312.5, 571.0, 319.5, 571.8, 0.05, 2.25, mat.madera),
    crearCajaPlanta(322.5, 571.0, 329.5, 571.8, 0.05, 2.25, mat.madera),
    // Pilastra vertical oscura entre puerta de servicio y muro inclinado
    crearCajaPlanta(320.2, 571.05, 321.2, 571.75, 0.38, 4.75, mat.madera),
  );

  // Peldaños en caico con contrahuella azul (subiendo de este x=375 hacia oeste x=332)
  const numEscalones = 14;
  const xPieEsc = 375;
  const xCimaEsc = 332;
  const dxEsc = (xPieEsc - xCimaEsc) / numEscalones;
  const dhEsc = 4.2 / numEscalones;
  for (let i = 0; i < numEscalones; i++) {
    const px2 = xPieEsc - i * dxEsc;
    const px1 = px2 - dxEsc;
    const hSup = (i + 1) * dhEsc;
    escaleraGrupo.add(
      crearCajaPlanta(px1, 571.9, px2 + 0.15, 577.1, 0, hSup - 0.07, mat.zocalo),
      crearCajaPlanta(px1, 571.9, px2 + 0.15, 577.1, hSup - 0.07, 0.07, caicoMat),
    );
  }

  // Antepecho inclinado norte de la escalera (cara blanca + zócalo azul + remate superior)
  const [wxEscPie, wzEscOut] = aMundo(xPieEsc, 571.35);
  const [wxEscCima, wzEscIn] = aMundo(xCimaEsc, 572.05);
  escaleraGrupo.add(
    // Cara norte inclinada (normal hacia -Z)
    crearQuad3D(
      [wxEscCima, 0.38, wzEscOut],
      [wxEscPie, 0.38, wzEscOut],
      [wxEscPie, 0.95, wzEscOut],
      [wxEscCima, 5.18, wzEscOut],
      3,
      2,
      mat.estuco,
    ),
    // Zócalo azul continuo al pie del muro de escalera
    crearQuad3D(
      [wxEscCima, 0, wzEscOut - 0.01],
      [wxEscPie, 0, wzEscOut - 0.01],
      [wxEscPie, 0.38, wzEscOut - 0.01],
      [wxEscCima, 0.38, wzEscOut - 0.01],
      3,
      1,
      mat.zocalo,
    ),
    // Cara trasera interior del antepecho (normal hacia +Z)
    crearQuad3D(
      [wxEscPie, 0.38, wzEscIn],
      [wxEscCima, 0.38, wzEscIn],
      [wxEscCima, 5.18, wzEscIn],
      [wxEscPie, 0.95, wzEscIn],
      3,
      2,
      mat.estuco,
    ),
    // Pasamanos/lomo superior inclinado
    crearBarraEntre([wxEscPie, 0.96, (wzEscOut + wzEscIn) / 2], [wxEscCima, 5.19, (wzEscOut + wzEscIn) / 2], 0.15, mat.estuco),
    // Cartelera acristalada adosada al muro inclinado (x = 335..347)
    crearCajaPlanta(335, 571.0, 347, 571.5, 1.35, 1.05, mat.madera),
    crearCajaPlanta(335.6, 570.92, 346.4, 571.35, 1.43, 0.89, mat.vidrio),
    // Pasamanos metálico azul adosado al muro principal del edificio
    crearBarraEntre(
      [wxEscPie, 1.05, wzVnPared - 0.08],
      [wxEscCima, 5.2, wzVnPared - 0.08],
      0.045,
      mat.zocalo,
    ),
  );
  // Triángulo de relleno blanco bajo la rampa entre xCimaEsc y xPieEsc (fondo del antepecho)
  escaleraGrupo.add(
    crearTriangulo3D(
      [wxEscCima, 0.38, wzEscOut],
      [wxEscPie, 0.38, wzEscOut],
      [wxEscCima, 5.18, wzEscOut],
      [0, 0, -1],
      mat.estuco,
    ),
  );

  // Vigas/estacas oscuras horizontales saliendo en línea de entrepiso (y = 577)
  for (let px = 335; px <= 375; px += 5) {
    escaleraGrupo.add(crearCajaPlanta(px - 0.5, 576.3, px + 0.5, 577.2, 4.15, 0.18, mat.madera));
  }

  // Puerta superior Vicerrectorado (en descanso x = 320..329) + ventana ojival + ventanal UNIMAR
  escaleraGrupo.add(
    crearCajaPlanta(320, 576.5, 329, 577.5, 4.2, 2.38, mat.madera),
    // Ventana ojival / puntiaguda (x = 333..339)
    crearCajaPlanta(333, 576.55, 339, 577.4, 4.95, 1.1, mat.vidrio),
    crearCajaPlanta(332.6, 576.45, 339.4, 577.45, 4.88, 0.12, mat.madera),
  );
  const [wxOjL, wzOj] = aMundo(333, 576.85);
  const [wxOjR] = aMundo(339, 576.85);
  const wxOjC = (wxOjL + wxOjR) / 2;
  escaleraGrupo.add(
    crearTriangulo3D([wxOjR, 6.05, wzOj], [wxOjL, 6.05, wzOj], [wxOjC, 6.68, wzOj], [0, 0, -1], mat.vidrio),
    crearBarraEntre([wxOjL, 6.05, wzOj - 0.03], [wxOjC, 6.68, wzOj - 0.03], 0.045, mat.madera),
    crearBarraEntre([wxOjR, 6.05, wzOj - 0.03], [wxOjC, 6.68, wzOj - 0.03], 0.045, mat.madera),
  );

  // Ventanal cuadrado grande del Vicerrectorado con emblema blanco UNIMAR en el centro
  escaleraGrupo.add(
    crearCajaPlanta(343, 576.4, 364, 577.4, 4.9, 1.95, mat.vidrio),
    crearCajaPlanta(342.4, 576.25, 364.6, 577.45, 6.85, 0.14, mat.madera),
    crearCajaPlanta(342.4, 576.25, 364.6, 577.45, 4.82, 0.1, mat.madera),
    // Emblema estilizado en V/círculo blanco en el centro del vidrio (x = 351..356)
    crearCajaPlanta(351.2, 576.25, 355.8, 576.38, 5.55, 0.65, blancoEmblemaMat),
    crearCajaPlanta(352.3, 576.18, 354.7, 576.32, 5.65, 0.42, mat.vidrio),
    // Placa bajo el ventanal y señal verde de vía de escape junto a la escalera
    crearCajaPlanta(351.5, 576.4, 355.5, 577.0, 4.42, 0.25, mat.madera),
    crearCajaPlanta(375.5, 576.3, 377.8, 577.0, 2.38, 0.28, verdeSalidaMat),
  );

  // Fachada este del bloque de 2 pisos mirando hacia el patio (x = 378)
  escaleraGrupo.add(
    // Puerta doble Decanato de Humanidades (PB) + escalón turquesa + dintel de madera oscuro
    crearCajaPlanta(377.4, 581, 378.6, 591.5, 0.12, 2.45, mat.madera),
    crearCajaPlanta(377.8, 580.4, 379.5, 592.2, 0, 0.12, turquesaMat),
    crearCajaPlanta(377.4, 579.2, 379.0, 593.6, 2.57, 0.22, mat.madera),
    // Viga oscura horizontal en línea de entrepiso este
    crearCajaPlanta(377.4, 577.2, 378.8, 612.8, 2.85, 0.18, mat.madera),
    // Ventana panorámica de dos hojas en Piso 1 mirando al patio (x = 378)
    crearCajaPlanta(377.4, 582, 378.6, 603, 5.05, 1.9, mat.vidrio),
    crearCajaPlanta(377.3, 592.1, 378.8, 592.9, 5.05, 1.9, mat.madera),
    crearCajaPlanta(377.3, 581.5, 378.8, 603.5, 6.95, 0.14, mat.madera),
    crearCajaPlanta(377.3, 581.5, 378.8, 603.5, 4.95, 0.1, mat.madera),
  );
  agregarVentanaReja(escaleraGrupo, 'E', 378, 598, 606, 0.72, 1.75, mat.vidrio, mat.hierro, mat.madera);

  // Ventanas en fachada oeste del bloque de 2 pisos (x = 307)
  agregarVentanaReja(escaleraGrupo, 'O', 307, 584, 593, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(escaleraGrupo, 'O', 307, 597, 606, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(escaleraGrupo, 'O', 307, 585, 604, 5.1, 1.75, mat.vidrio, mat.hierro, mat.madera);

  // Jardinera verde frontal bajo la escalera + macetas con palmas en el acceso norte
  escaleraGrupo.add(
    crearCajaPlanta(334, 565, 368, 571.2, 0, 0.05, mat.copaOscura),
    crearMacetaConPalmita(371.5, 569.5, 0, macetaBarroMat, mat.copaBrillante, mat.tronco),
    crearArbolRealista(353, 566.5, 9, 'palmera', 71, mat),
    crearArbustoLowPoly(341, 567.5, 4.5, mat.copaClara),
  );
  grupo.add(escaleraGrupo);

  // =========================================================================
  // 2. MURO CONECTOR OESTE DEL PATIO + PATIO CENTRAL EN U (`378..406`)
  // =========================================================================
  // Cierre continuo del ala oeste del patio entre Decanato (y=613) y RR. HH. (y=626)
  grupo.add(
    crearCajaPlanta(355, 613, 378, 626, 0.38, h1 - 0.38, mat.estuco),
    crearCajaPlanta(355, 613, 378, 626, 0, 0.38, mat.zocalo),
  );
  agregarVentanaReja(grupo, 'E', 378, 615.5, 622.5, 0.78, 1.65, mat.vidrio, mat.hierro, mat.madera);

  const patioGrupo = new THREE.Group();
  patioGrupo.name = 'patio-extension';

  // Piso exterior del patio en concreto beige con líneas de junta en caico
  patioGrupo.add(
    crearCajaPlanta(378, 572, 406, 626, 0, 0.04, concretoMat),
    crearCajaPlanta(378.5, 572, 405.5, 572.7, 0.04, 0.025, caicoMat),
    crearCajaPlanta(378.5, 594, 405.5, 594.7, 0.04, 0.025, caicoMat),
    // Mosaico rectangular central de piedra gris + detalle cuadrado azul en el centro (fotos 1 y 3)
    crearCajaPlanta(383.5, 597, 400.5, 616, 0.04, 0.035, caicoMat),
    crearCajaPlanta(384.3, 597.8, 399.7, 615.2, 0.06, 0.03, mosaicoMat),
    crearCajaPlanta(390.6, 605.1, 393.4, 607.9, 0.08, 0.025, mat.zocalo),
    // Macetas con palmeras en las esquinas del patio
    crearMacetaConPalmita(380.2, 623.5, 0.04, macetaBarroMat, mat.copaClara, mat.tronco),
    crearMacetaConPalmita(403.5, 621.5, 0.04, macetaBarroMat, mat.copaBrillante, mat.tronco),
    crearMacetaConPalmita(404.0, 597.0, 0.04, macetaBarroMat, mat.copaClara, mat.tronco),
  );
  grupo.add(patioGrupo);

  // =========================================================================
  // 3. BLOQUE SUR DE 1 PISO: SECRETARÍA GENERAL + RECURSOS HUMANOS
  // =========================================================================
  const techoSecRrhh = new THREE.Group();
  techoSecRrhh.name = 'techo-secretaria-rrhh';
  // Cubierta principal al sur de y=626 dejando abierto el patio `378..406, 577..626`
  techoSecRrhh.add(
    crearTechoDosAguasMesh(307, 626, 406, 650, hTecho1, {
      eje: 'x',
      altura: 1.35,
      alero: { n: 2.2, s: 1.8, e: 0.4, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
      abierto: false,
    }),
    // Agua conectora sobre el tramo oeste `307..378, 613..626` detrás del bloque de 2 pisos
    crearTechoUnAguaMesh(307, 613, 378, 627, hTecho1, 'S', {
      altura: 0.9,
      alero: { n: 0.2, s: 0.2, e: 0.2, o: 1.8 },
      materialTecho: mat.tejaHito,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );
  registrarTechoColonial(techoSecRrhh);
  grupo.add(techoSecRrhh);

  // Sofito blanco y cabrios del alero sobre las puertas de Secretaría y RR. HH.
  const [wxPatO, wzPatWall] = aMundo(378, 626);
  const [wxPatE, wzPatAlero] = aMundo(406, 623.8);
  grupo.add(
    crearQuad3D(
      [wxPatO, hTecho1 - 0.06, wzPatAlero],
      [wxPatE, hTecho1 - 0.06, wzPatAlero],
      [wxPatE, hTecho1 + 0.08, wzPatWall],
      [wxPatO, hTecho1 + 0.08, wzPatWall],
      3,
      1,
      sofitoBlancoMat,
    ),
  );
  for (let px = 380; px <= 405; px += 4.2) {
    const [wxCab] = aMundo(px, 626);
    grupo.add(
      crearBarraEntre([wxCab, hTecho1 + 0.02, wzPatWall], [wxCab, hTecho1 - 0.09, wzPatAlero], 0.055, mat.madera),
    );
  }

  // Puertas dobles de Secretaría General (izquierda en la foto = este) y RR. HH. (derecha = oeste)
  const puertasPatio = new THREE.Group();
  puertasPatio.name = 'puertas-secretaria-rrhh';
  puertasPatio.add(
    // Dintel corrido de madera sobre ambas puertas
    crearCajaPlanta(381.5, 625.2, 401.5, 626.5, 2.48, 0.16, mat.madera),
    // Puerta doble Secretaría General (x = 392.5..400.5)
    crearCajaPlanta(392.5, 625.3, 400.5, 626.5, 0.06, 2.42, mat.madera),
    crearCajaPlanta(396.2, 625.2, 396.8, 626.6, 0.06, 2.42, mat.hierro),
    // Puerta doble Recursos Humanos (x = 382.5..390.5)
    crearCajaPlanta(382.5, 625.3, 390.5, 626.5, 0.06, 2.42, mat.madera),
    crearCajaPlanta(386.2, 625.2, 386.8, 626.6, 0.06, 2.42, mat.hierro),
    // Pilar divisor oscuro entre ambas puertas y ventana estrecha a la derecha de RR. HH.
    crearCajaPlanta(391.1, 625.2, 392.0, 626.6, 0.38, 2.25, mat.madera),
    crearCajaPlanta(378.6, 625.4, 381.8, 626.3, 0.8, 1.55, mat.vidrio),
    crearCajaPlanta(378.5, 625.2, 381.9, 626.4, 2.35, 0.12, mat.madera),
    // Cartel informativo blanco a la izquierda de Secretaría (hacia Aula Extensión)
    crearCajaPlanta(401.8, 625.3, 405.0, 626.1, 1.45, 0.72, marcoBlancoMat),
  );
  // Ventanas exteriores oeste y sur de RR. HH. / Secretaría
  agregarVentanaReja(puertasPatio, 'O', 307, 621, 630, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(puertasPatio, 'O', 307, 636, 645, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(puertasPatio, 'S', 650, 326, 338, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(puertasPatio, 'S', 650, 370, 382, 0.9, 1.65, mat.vidrio, mat.hierro, mat.madera);
  grupo.add(puertasPatio);

  // =========================================================================
  // 4. AULA EXTENSIÓN (ALA ESTE DE 1 PISO HACIA EL PATIO, `406..448`)
  // =========================================================================
  const xAuO = 406;
  const xAuE = 448;
  const yAuN = 580;
  const yAuS = 650;

  const techoAulaExt = crearTechoDosAguasMesh(xAuO, yAuN, xAuE, yAuS, hTecho1, {
    eje: 'y',
    altura: 1.35,
    alero: { n: 2.0, s: 2.0, e: 1.8, o: 2.4 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoAulaExt.name = 'techo-aula-extension';
  registrarTechoColonial(techoAulaExt);
  grupo.add(techoAulaExt);

  // Sofito blanco y cabrios del alero oeste de Aula Extensión mirando al patio
  const [wxAuOut, wzAuN] = aMundo(xAuO - 2.3, yAuN - 1.8);
  const [wxAuWall, wzAuS] = aMundo(xAuO, yAuS + 1.5);
  grupo.add(
    crearQuad3D(
      [wxAuOut, hTecho1 - 0.06, wzAuN],
      [wxAuWall, hTecho1 + 0.08, wzAuN],
      [wxAuWall, hTecho1 + 0.08, wzAuS],
      [wxAuOut, hTecho1 - 0.06, wzAuS],
      1,
      5,
      sofitoBlancoMat,
    ),
  );
  for (let py = yAuN; py <= yAuS; py += 6.5) {
    const [, wzR] = aMundo(xAuO, py);
    grupo.add(crearBarraEntre([wxAuWall, hTecho1 + 0.02, wzR], [wxAuOut, hTecho1 - 0.09, wzR], 0.055, mat.madera));
  }

  // Fachada oeste de Aula Extensión mirando al patio (pilar, caja roja, ventanas, cartelera, puerta)
  grupo.add(
    crearCajaPlanta(405.4, 580.6, 406.5, 582.1, 0.38, h1 - 0.42, mat.madera),
    // Caja roja de emergencia junto a la primera ventana
    crearCajaPlanta(405.35, 584.2, 406.2, 586.4, 1.35, 0.72, rojoAlertaMat),
    // Cartelera acristalada en medio del corredor oeste (y = 597..605)
    crearCajaPlanta(405.35, 597.2, 406.15, 604.8, 1.25, 1.1, mat.madera),
    crearCajaPlanta(405.28, 597.8, 405.95, 604.2, 1.33, 0.94, mat.vidrio),
    // Puerta oscura hacia el fondo del patio (y = 620..625)
    crearCajaPlanta(405.4, 620, 406.6, 625.2, 0.08, 2.38, mat.madera),
  );
  agregarVentanaReja(grupo, 'O', xAuO, 588, 594.5, 0.68, 1.78, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'O', xAuO, 607, 613.5, 0.68, 1.78, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'O', xAuO, 615, 619, 0.68, 1.78, mat.vidrio, mat.hierro, mat.madera);

  // Ventanas exteriores de Aula Extensión (fachadas norte, este y sur)
  agregarVentanaReja(grupo, 'N', yAuN, 413, 424, 0.85, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'N', yAuN, 430, 441, 0.85, 1.65, mat.vidrio, mat.hierro, mat.madera);
  for (const py of [594, 614, 634]) {
    agregarVentanaReja(grupo, 'E', xAuE, py, py + 10, 0.85, 1.65, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarVentanaReja(grupo, 'S', yAuS, 413, 424, 0.85, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'S', yAuS, 430, 441, 0.85, 1.65, mat.vidrio, mat.hierro, mat.madera);

  // Palmera en el jardín frente a Aula Extensión
  grupo.add(crearArbolRealista(426, 567, 10, 'palmera', 79, mat));

  return grupo;
}
