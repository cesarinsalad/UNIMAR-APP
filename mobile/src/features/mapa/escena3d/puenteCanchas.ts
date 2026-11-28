import * as THREE from 'three';

import { COLOR_CAICO, ESCALA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBancaParque,
  crearBarraEntre,
  crearCajaPlanta,
  crearQuad3D,
  crearTechoDosAguasMesh,
  crearTriangulo3D,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';
import { crearTexturaCancha, crearTexturaCanchaTechada } from './texturas';

function arcoPuenteY(t: number): number {
  return 0.14 + 1.31 * Math.sin(Math.PI * t);
}

function crearAroBasquet(
  x: number,
  y: number,
  hacia: 'N' | 'S' | 'E' | 'O',
  posteMat: THREE.Material,
  tableroMat: THREE.Material,
  aroMat: THREE.Material,
  mallaMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0, wz);

  const dx = hacia === 'E' ? 1 : hacia === 'O' ? -1 : 0;
  const dz = hacia === 'S' ? 1 : hacia === 'N' ? -1 : 0;

  // Poste vertical, brazo inclinado y tablero
  g.add(
    crearBarraEntre([0, 0, 0], [0, 2.7, 0], 0.075, posteMat, true),
    crearBarraEntre([0, 2.68, 0], [dx * 0.45, 3.05, dz * 0.45], 0.06, posteMat, true),
  );

  const tabGeo = dx !== 0 ? new THREE.BoxGeometry(0.06, 0.86, 1.24) : new THREE.BoxGeometry(1.24, 0.86, 0.06);
  const tablero = new THREE.Mesh(tabGeo, tableroMat);
  tablero.position.set(dx * 0.48, 3.22, dz * 0.48);
  tablero.castShadow = true;
  g.add(tablero);

  const recuadroGeo = dx !== 0 ? new THREE.BoxGeometry(0.07, 0.34, 0.46) : new THREE.BoxGeometry(0.46, 0.34, 0.07);
  const recuadro = new THREE.Mesh(recuadroGeo, posteMat);
  recuadro.position.set(dx * 0.5, 3.12, dz * 0.5);
  g.add(recuadro);

  const aro = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.03, 6, 12), aroMat);
  aro.rotation.x = Math.PI / 2;
  aro.position.set(dx * 0.72, 2.95, dz * 0.72);
  g.add(aro);

  const malla = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.11, 0.3, 8, 1, true), mallaMat);
  malla.position.set(dx * 0.72, 2.78, dz * 0.72);
  g.add(malla);

  return g;
}

function crearArcoFutsal(
  x: number,
  y: number,
  hacia: 'N' | 'S' | 'E' | 'O',
  mat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0, wz);
  const mitad = 1.25;
  const alto = 1.65;

  if (hacia === 'E' || hacia === 'O') {
    const fondo = 0.65 * (hacia === 'E' ? 1 : -1);
    g.add(
      crearBarraEntre([0, 0, -mitad], [0, alto, -mitad], 0.065, mat, true),
      crearBarraEntre([0, 0, mitad], [0, alto, mitad], 0.065, mat, true),
      crearBarraEntre([0, alto, -mitad], [0, alto, mitad], 0.065, mat, true),
      crearBarraEntre([0, alto, -mitad], [-fondo, alto - 0.15, -mitad], 0.045, mat, true),
      crearBarraEntre([0, alto, mitad], [-fondo, alto - 0.15, mitad], 0.045, mat, true),
      crearBarraEntre([-fondo, 0, -mitad], [-fondo, alto - 0.15, -mitad], 0.045, mat, true),
      crearBarraEntre([-fondo, 0, mitad], [-fondo, alto - 0.15, mitad], 0.045, mat, true),
      crearBarraEntre([-fondo, alto - 0.15, -mitad], [-fondo, alto - 0.15, mitad], 0.045, mat, true),
    );
  } else {
    const fondo = 0.65 * (hacia === 'S' ? 1 : -1);
    g.add(
      crearBarraEntre([-mitad, 0, 0], [-mitad, alto, 0], 0.065, mat, true),
      crearBarraEntre([mitad, 0, 0], [mitad, alto, 0], 0.065, mat, true),
      crearBarraEntre([-mitad, alto, 0], [mitad, alto, 0], 0.065, mat, true),
      crearBarraEntre([-mitad, alto, 0], [-mitad, alto - 0.15, -fondo], 0.045, mat, true),
      crearBarraEntre([mitad, alto, 0], [mitad, alto - 0.15, -fondo], 0.045, mat, true),
      crearBarraEntre([-mitad, 0, -fondo], [-mitad, alto - 0.15, -fondo], 0.045, mat, true),
      crearBarraEntre([mitad, 0, -fondo], [mitad, alto - 0.15, -fondo], 0.045, mat, true),
      crearBarraEntre([-mitad, alto - 0.15, -fondo], [mitad, alto - 0.15, -fondo], 0.045, mat, true),
    );
  }
  return g;
}

/**
 * Esculpe el Puente sobre la quebrada (entre Cafetín y Canchas) y todo el
 * complejo deportivo oeste:
 * - `puente-quebrada`: tablero suavemente arqueado en lajas de piedra y barandas azules.
 * - `cancha-basquet-exterior`: cancha exterior larga y angosta N–S en mint/terracota con bancas laterales.
 * - `gimnasio-calistenia`: barras dominadas, paralelas y banco N–S a la derecha (oeste) de la cancha exterior.
 * - `gran-cancha-techada`, `techo-gran-cancha` y `gradas-canchas`: pista cubierta N–S con enorme
 *   bóveda parabólica plateada sobre columnas metálicas y gradas laterales este.
 * - `oficina-duchas-canchas` y `techo-oficina-duchas`: módulo colonial justo detrás de las gradas.
 */
export function construirPuenteCanchas(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'SectorPuenteCanchas';

  const puenteLosaMat = new THREE.MeshLambertMaterial({ color: '#DCD2BE' });
  const lajaMediaMat = new THREE.MeshLambertMaterial({ color: '#CFC6B2' });
  const barandaAzulMat = new THREE.MeshLambertMaterial({ color: '#164B7B' });
  const calisteniaAzulMat = new THREE.MeshLambertMaterial({ color: '#1A5282' });
  const concretoMat = new THREE.MeshLambertMaterial({ color: '#D3CCB9' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const aceroOscuroMat = new THREE.MeshLambertMaterial({ color: '#334659' });
  const techoBovedaSupMat = new THREE.MeshStandardMaterial({
    color: '#C8D0D8',
    roughness: 0.36,
    metalness: 0.42,
    side: THREE.DoubleSide,
  });
  const techoBovedaInfMat = new THREE.MeshLambertMaterial({ color: '#5C6875' });
  const tableroBlancoMat = new THREE.MeshLambertMaterial({ color: '#F7F6F0' });
  const aroNaranjaMat = new THREE.MeshLambertMaterial({ color: '#D95A2B' });
  const mallaBlancaMat = new THREE.MeshLambertMaterial({ color: '#EDEAE0', side: THREE.DoubleSide });
  const focoMat = new THREE.MeshLambertMaterial({ color: '#FFF7D6' });

  // =========================================================================
  // 1. PUENTE SOBRE LA QUEBRADA (`x = 190..250, y = 494..510`)
  // =========================================================================
  const puenteGrupo = new THREE.Group();
  puenteGrupo.name = 'puente-quebrada';

  const xPuenteO = 190;
  const xPuenteE = 250;
  const yPuenteN = 494.2;
  const yPuenteS = 509.8;
  const [, wzPN] = aMundo(xPuenteO, yPuenteN);
  const [, wzPS] = aMundo(xPuenteO, yPuenteS);
  const tramosPuente = 8;

  for (let i = 0; i < tramosPuente; i++) {
    const t0 = i / tramosPuente;
    const t1 = (i + 1) / tramosPuente;
    const px0 = xPuenteO + t0 * (xPuenteE - xPuenteO);
    const px1 = xPuenteO + t1 * (xPuenteE - xPuenteO);
    const [wx0] = aMundo(px0, yPuenteN);
    const [wx1] = aMundo(px1, yPuenteN);
    const y0 = arcoPuenteY(t0);
    const y1 = arcoPuenteY(t1);
    const grosor = 0.24;

    puenteGrupo.add(
      // Cubierta superior de concreto y lajas
      crearQuad3D([wx0, y0, wzPS], [wx1, y1, wzPS], [wx1, y1, wzPN], [wx0, y0, wzPN], 2, 1, puenteLosaMat),
      // Vigas laterales norte y sur de la bóveda del puente
      crearQuad3D(
        [wx0, y0 - grosor, wzPN],
        [wx1, y1 - grosor, wzPN],
        [wx1, y1, wzPN],
        [wx0, y0, wzPN],
        1,
        1,
        concretoMat,
      ),
      crearQuad3D(
        [wx1, y1 - grosor, wzPS],
        [wx0, y0 - grosor, wzPS],
        [wx0, y0, wzPS],
        [wx1, y1, wzPS],
        1,
        1,
        concretoMat,
      ),
    );
  }

  // Estribos de concreto en ambas cabeceras y pasarela oeste con juntas en caico hacia la cancha
  puenteGrupo.add(
    crearCajaPlanta(186, 493.5, 192, 510.5, 0, 0.16, concretoMat),
    crearCajaPlanta(248, 493.5, 253, 510.5, 0, 0.22, concretoMat),
    crearCajaPlanta(172, 496, 190, 524, 0, 0.06, concretoMat),
    crearCajaPlanta(173, 504, 189, 505, 0.06, 0.02, caicoMat),
    crearCajaPlanta(173, 514, 189, 515, 0.06, 0.02, caicoMat),
  );

  // Barandas tubulares en azul UNIMAR a ambos lados (Fotos 1 y 2)
  const postesPuente = 8;
  for (const pyBar of [yPuenteN + 0.7, yPuenteS - 0.7]) {
    const [, wzB] = aMundo(xPuenteO, pyBar);
    for (let i = 0; i <= postesPuente; i++) {
      const t = i / postesPuente;
      const px = xPuenteO + t * (xPuenteE - xPuenteO);
      const [wx] = aMundo(px, pyBar);
      const yBase = arcoPuenteY(t);
      puenteGrupo.add(crearBarraEntre([wx, yBase, wzB], [wx, yBase + 1.0, wzB], 0.065, barandaAzulMat, true));

      if (i < postesPuente) {
        const tSig = (i + 1) / postesPuente;
        const [wxSig] = aMundo(xPuenteO + tSig * (xPuenteE - xPuenteO), pyBar);
        const ySig = arcoPuenteY(tSig);
        puenteGrupo.add(
          crearBarraEntre([wx, yBase + 0.98, wzB], [wxSig, ySig + 0.98, wzB], 0.052, barandaAzulMat, true),
          crearBarraEntre([wx, yBase + 0.52, wzB], [wxSig, ySig + 0.52, wzB], 0.038, barandaAzulMat, true),
        );
      }
    }
  }
  grupo.add(puenteGrupo);

  // =========================================================================
  // 2. CANCHA EXTERIOR DE BÁSQUET N–S (`124..156, 514..574`)
  // =========================================================================
  const canchaExtGrupo = new THREE.Group();
  canchaExtGrupo.name = 'cancha-basquet-exterior';

  const cExtX1 = 124;
  const cExtX2 = 156;
  const cExtY1 = 514;
  const cExtY2 = 574;
  canchaExtGrupo.add(crearCajaPlanta(cExtX1, cExtY1, cExtX2, cExtY2, 0.03, 0.045, concretoMat));

  const canchaExtTex = crearTexturaCancha();
  const canchaExtMat = canchaExtTex
    ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: canchaExtTex, roughness: 0.84 })
    : new THREE.MeshStandardMaterial({ color: '#8CBBA8', roughness: 0.84 });
  const [wxC1, wzC1] = aMundo(cExtX1, cExtY1);
  const [wxC2, wzC2] = aMundo(cExtX2, cExtY2);
  const pistaExt = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.abs(wxC2 - wxC1), Math.abs(wzC2 - wzC1)),
    canchaExtMat,
  );
  pistaExt.rotation.x = -Math.PI / 2;
  pistaExt.position.set((wxC1 + wxC2) / 2, 0.085, (wzC1 + wzC2) / 2);
  pistaExt.receiveShadow = true;
  canchaExtGrupo.add(pistaExt);

  // Aros norte y sur + bancas al oeste mirando al este hacia la cancha (rotY = PI/2) + torre azul
  canchaExtGrupo.add(
    crearAroBasquet(140, cExtY1 + 1.4, 'S', barandaAzulMat, tableroBlancoMat, aroNaranjaMat, mallaBlancaMat),
    crearAroBasquet(140, cExtY2 - 1.4, 'N', barandaAzulMat, tableroBlancoMat, aroNaranjaMat, mallaBlancaMat),
    crearBancaParque(117, 532, Math.PI / 2, mat.madera, mat.hierro),
    crearBancaParque(117, 554, Math.PI / 2, mat.madera, mat.hierro),
  );
  const [wxTorre, wzTorre] = aMundo(117, 569);
  canchaExtGrupo.add(
    crearBarraEntre([wxTorre, 0, wzTorre], [wxTorre, 9.4, wzTorre], 0.14, barandaAzulMat, true),
    crearBarraEntre([wxTorre - 0.55, 9.4, wzTorre], [wxTorre + 0.55, 9.4, wzTorre], 0.08, barandaAzulMat),
    crearBarraEntre([wxTorre, 9.4, wzTorre - 0.55], [wxTorre, 9.4, wzTorre + 0.55], 0.08, barandaAzulMat),
  );
  for (const dxF of [-0.42, 0.42]) {
    const foco = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.16), focoMat);
    foco.position.set(wxTorre + dxF, 9.6, wzTorre + 0.25);
    canchaExtGrupo.add(foco);
  }
  grupo.add(canchaExtGrupo);

  // =========================================================================
  // 3. GIMNASIO DE CALISTENIA N–S AL OESTE DE LA CANCHA (`76..110, 516..572`)
  // =========================================================================
  const calisteniaGrupo = new THREE.Group();
  calisteniaGrupo.name = 'gimnasio-calistenia';

  calisteniaGrupo.add(crearCajaPlanta(76, 516, 110, 572, 0.02, 0.035, lajaMediaMat));

  // Pórtico de barras dominadas de 3 vanos orientado N–S
  const [wxCalO] = aMundo(84, 522);
  const [wxCalE] = aMundo(91, 522);
  const alturasCal = [2.2, 2.45, 2.1, 1.9];
  for (let i = 0; i < 4; i++) {
    const [, wzPoste] = aMundo(84, 522 + i * 10);
    const alt = alturasCal[i]!;
    calisteniaGrupo.add(
      crearBarraEntre([wxCalO, 0.05, wzPoste], [wxCalO, alt, wzPoste], 0.06, calisteniaAzulMat, true),
      crearBarraEntre([wxCalE, 0.05, wzPoste], [wxCalE, alt, wzPoste], 0.06, calisteniaAzulMat, true),
    );
    if (i < 3) {
      const [, wzSig] = aMundo(84, 522 + (i + 1) * 10);
      const altBar = Math.min(alt, alturasCal[i + 1]!);
      calisteniaGrupo.add(
        crearBarraEntre([wxCalO, altBar - 0.12, wzPoste], [wxCalO, altBar - 0.12, wzSig], 0.045, calisteniaAzulMat, true),
        crearBarraEntre([wxCalE, altBar - 0.12, wzPoste], [wxCalE, altBar - 0.12, wzSig], 0.045, calisteniaAzulMat, true),
      );
    }
  }
  // Barras paralelas bajas N–S + banco inclinado de abdominales N–S
  const [wxParO, wzPar1] = aMundo(100, 528);
  const [wxParE, wzPar2] = aMundo(104, 546);
  for (const wzP of [wzPar1, (wzPar1 + wzPar2) / 2, wzPar2]) {
    calisteniaGrupo.add(
      crearBarraEntre([wxParO, 0.05, wzP], [wxParO, 1.2, wzP], 0.05, calisteniaAzulMat, true),
      crearBarraEntre([wxParE, 0.05, wzP], [wxParE, 1.2, wzP], 0.05, calisteniaAzulMat, true),
    );
  }
  calisteniaGrupo.add(
    crearBarraEntre([wxParO, 1.2, wzPar1], [wxParO, 1.2, wzPar2], 0.048, calisteniaAzulMat, true),
    crearBarraEntre([wxParE, 1.2, wzPar1], [wxParE, 1.2, wzPar2], 0.048, calisteniaAzulMat, true),
  );

  grupo.add(
    calisteniaGrupo,
    // Árbol junto al área de calistenia (donde estaba el banco sin espaldar) + arbustos discretos
    crearArbolRealista(102, 560, 10, 'frondoso', 83, mat),
    crearArbustoLowPoly(168, 520, 3.0, mat.copaBrillante),
    crearArbustoLowPoly(168, 540, 3.2, mat.copaClara),
  );

  // =========================================================================
  // 5. GRAN CANCHA TECHADA N–S, BÓVEDA PLATEADA Y GRADAS LATERALES ESTE
  // =========================================================================
  const canchaTechGrupo = new THREE.Group();
  canchaTechGrupo.name = 'gran-cancha-techada';

  const gtX1 = 54;
  const gtX2 = 124;
  const gtY1 = 586;
  const gtY2 = 690;
  canchaTechGrupo.add(crearCajaPlanta(gtX1, gtY1, gtX2, gtY2, 0.03, 0.05, concretoMat));

  const canchaTechTex = crearTexturaCanchaTechada();
  const canchaTechMat = canchaTechTex
    ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: canchaTechTex, roughness: 0.82 })
    : new THREE.MeshStandardMaterial({ color: '#4B7A72', roughness: 0.82 });
  const [wxG1, wzG1] = aMundo(gtX1, gtY1);
  const [wxG2, wzG2] = aMundo(gtX2, gtY2);
  const pistaTechada = new THREE.Mesh(
    new THREE.PlaneGeometry(Math.abs(wxG2 - wxG1), Math.abs(wzG2 - wzG1)),
    canchaTechMat,
  );
  pistaTechada.rotation.x = -Math.PI / 2;
  pistaTechada.position.set((wxG1 + wxG2) / 2, 0.09, (wzG1 + wzG2) / 2);
  pistaTechada.receiveShadow = true;
  canchaTechGrupo.add(pistaTechada);

  // Porterías de fútbol sala y aros en los extremos norte y sur
  canchaTechGrupo.add(
    crearArcoFutsal(89, 589, 'S', tableroBlancoMat),
    crearArcoFutsal(89, 687, 'N', tableroBlancoMat),
    crearAroBasquet(89, 587.5, 'S', barandaAzulMat, tableroBlancoMat, aroNaranjaMat, mallaBlancaMat),
    crearAroBasquet(89, 688.5, 'N', barandaAzulMat, tableroBlancoMat, aroNaranjaMat, mallaBlancaMat),
    // Muro bajo espaldar blanco con zócalo azul al fondo sur
    crearCajaPlanta(68, 691, 110, 694, 0.45, 2.8, mat.estuco),
    crearCajaPlanta(68, 690.8, 110, 694.2, 0, 0.45, mat.zocalo),
  );
  grupo.add(canchaTechGrupo);

  // Gradas laterales en el costado este (`x = 126..145, y = 588..686`) con muros triangulares blancos
  const gradasGrupo = new THREE.Group();
  gradasGrupo.name = 'gradas-canchas';

  const gXBase = 126;
  const gXTope = 145;
  const gY1 = 588;
  const gY2 = 686;
  const escalonesGrada = 6;
  const dxg = (gXTope - gXBase) / escalonesGrada;
  for (let i = 0; i < escalonesGrada; i++) {
    const hEsc = 0.45 * (i + 1);
    gradasGrupo.add(crearCajaPlanta(gXBase + i * dxg, gY1, gXBase + (i + 1) * dxg, gY2, 0.05, hEsc, concretoMat));
  }
  // Muro trasero blanco (al este en x = 145) y zócalo azul
  gradasGrupo.add(
    crearCajaPlanta(gXTope - 0.8, gY1, gXTope + 0.8, gY2, 0.45, 2.85, mat.estuco),
    crearCajaPlanta(gXTope - 0.8, gY1, gXTope + 0.8, gY2, 0, 0.45, mat.zocalo),
  );
  // Muros laterales triangulares blancos (norte mirando a la entrada y sur)
  const [wxGrBase] = aMundo(gXBase, gY1);
  const [wxGrTope] = aMundo(gXTope, gY1);
  for (const [pyWall, normalZ] of [
    [gY1, -1],
    [gY2, 1],
  ] as const) {
    const [, wzWall] = aMundo(gXBase, pyWall);
    gradasGrupo.add(
      crearCajaPlanta(gXBase, pyWall - 0.7, gXTope + 0.6, pyWall + 0.7, 0, 0.45, mat.zocalo),
      crearTriangulo3D(
        [wxGrBase, 0.45, wzWall],
        [wxGrTope, 0.45, wzWall],
        [wxGrTope, 3.3, wzWall],
        [0, 0, normalZ],
        mat.estuco,
      ),
      crearTriangulo3D(
        [wxGrBase, 0.45, wzWall - normalZ * 0.2],
        [wxGrTope, 0.45, wzWall - normalZ * 0.2],
        [wxGrTope, 3.3, wzWall - normalZ * 0.2],
        [0, 0, -normalZ],
        mat.estuco,
      ),
      crearBarraEntre([wxGrBase, 0.45, wzWall], [wxGrTope, 3.3, wzWall], 0.14, mat.madera),
    );
  }
  grupo.add(gradasGrupo);

  // Enorme bóveda metálica plateada N–S curvada de oeste a este (`x = 50..148, y = 582..694`)
  const techoGranGrupo = new THREE.Group();
  techoGranGrupo.name = 'techo-gran-cancha';

  const tX1 = 50;
  const tX2 = 148;
  const tY1 = 582;
  const tY2 = 694;
  const hColumna = 7.4;
  const flechaArco = 4.4; // Cumbre en 11.8 m
  const alturaArco = (t: number): number => hColumna + flechaArco * (1 - t * t);

  const [wxT1, wzT1] = aMundo(tX1, tY1);
  const [wxT2, wzT2] = aMundo(tX2, tY2);

  // Columnas altas de acero y cerchas parabólicas en 6 crujías (Oeste <-> Este)
  const numCerchas = 6;
  const segsArco = 16;
  for (let c = 0; c < numCerchas; c++) {
    const pyCol = 586 + (c / (numCerchas - 1)) * (690 - 586);
    const [wxColO, wzC] = aMundo(tX1 + 2, pyCol);
    const [wxColE] = aMundo(tX2 - 2, pyCol);
    techoGranGrupo.add(
      crearBarraEntre([wxColO, 0, wzC], [wxColO, hColumna, wzC], 0.24, aceroOscuroMat, true),
      crearBarraEntre([wxColE, 0, wzC], [wxColE, hColumna, wzC], 0.24, aceroOscuroMat, true),
      crearBarraEntre([wxColO, hColumna - 0.15, wzC], [wxColE, hColumna - 0.15, wzC], 0.08, aceroOscuroMat),
    );
    for (let s = 0; s < segsArco; s++) {
      const t0 = -1 + (2 * s) / segsArco;
      const t1 = -1 + (2 * (s + 1)) / segsArco;
      const wx0 = wxT1 + ((t0 + 1) / 2) * (wxT2 - wxT1);
      const wx1 = wxT1 + ((t1 + 1) / 2) * (wxT2 - wxT1);
      techoGranGrupo.add(
        crearBarraEntre([wx0, alturaArco(t0) - 0.1, wzC], [wx1, alturaArco(t1) - 0.1, wzC], 0.1, aceroOscuroMat),
      );
    }
  }

  // Superficie abovedada plateada en 16 franjas (normal superior hacia +Y)
  for (let s = 0; s < segsArco; s++) {
    const t0 = -1 + (2 * s) / segsArco;
    const t1 = -1 + (2 * (s + 1)) / segsArco;
    const wx0 = wxT1 + ((t0 + 1) / 2) * (wxT2 - wxT1);
    const wx1 = wxT1 + ((t1 + 1) / 2) * (wxT2 - wxT1);
    const hy0 = alturaArco(t0);
    const hy1 = alturaArco(t1);
    techoGranGrupo.add(
      crearQuad3D([wx0, hy0, wzT2], [wx1, hy1, wzT2], [wx1, hy1, wzT1], [wx0, hy0, wzT1], 4, 1, techoBovedaSupMat),
      crearQuad3D(
        [wx0, hy0 - 0.14, wzT1],
        [wx1, hy1 - 0.14, wzT1],
        [wx1, hy1 - 0.14, wzT2],
        [wx0, hy0 - 0.14, wzT2],
        4,
        1,
        techoBovedaInfMat,
      ),
    );
  }
  // Correas longitudinales metálicas N–S recorriendo la bóveda
  for (const frac of [-0.6, -0.3, 0, 0.3, 0.6]) {
    const wxCor = wxT1 + ((frac + 1) / 2) * (wxT2 - wxT1);
    const hyCor = alturaArco(frac) - 0.18;
    techoGranGrupo.add(crearBarraEntre([wxCor, hyCor, wzT1], [wxCor, hyCor, wzT2], 0.06, aceroOscuroMat));
  }
  grupo.add(techoGranGrupo);

  // =========================================================================
  // 6. OFICINA Y DUCHAS JUSTO DETRÁS DE LAS GRADAS (`148..170, 592..674`)
  // =========================================================================
  const ofiX1 = 148;
  const ofiX2 = 170;
  const ofiY1 = 592;
  const ofiY2 = 674;
  const hOfi = 3.5;

  const ofiGrupo = new THREE.Group();
  ofiGrupo.name = 'oficina-duchas-canchas';
  ofiGrupo.add(
    crearCajaPlanta(ofiX1, ofiY1, ofiX2, ofiY2, 0.42, hOfi - 0.42, mat.estuco),
    crearCajaPlanta(ofiX1, ofiY1, ofiX2, ofiY2, 0, 0.42, mat.zocalo),
    // Dos puertas oscuras en el hastial norte mirando hacia la cancha exterior/acceso
    crearCajaPlanta(ofiX1 + 3.5, ofiY1 - 0.5, ofiX1 + 9.5, ofiY1 + 0.5, 0.08, 2.35, mat.madera),
    crearCajaPlanta(ofiX1 + 12.5, ofiY1 - 0.5, ofiX1 + 18.5, ofiY1 + 0.5, 0.08, 2.35, mat.madera),
    crearCajaPlanta(ofiX1 + 10.5, ofiY1 - 0.6, ofiX1 + 11.5, ofiY1 + 0.4, 0.42, hOfi - 0.42, mat.madera),
    // Puerta y ventanitas altas de duchas hacia el este (visible desde el puente)
    crearCajaPlanta(ofiX2 - 0.5, ofiY1 + 18, ofiX2 + 0.5, ofiY1 + 25, 0.08, 2.3, mat.madera),
    crearCajaPlanta(ofiX2 - 0.45, ofiY1 + 34, ofiX2 + 0.45, ofiY1 + 42, 2.0, 0.85, mat.vidrio),
    crearCajaPlanta(ofiX2 - 0.45, ofiY1 + 50, ofiX2 + 0.45, ofiY1 + 58, 2.0, 0.85, mat.vidrio),
  );
  // Lámpara exterior junto al hastial norte
  const [wxFar, wzFar] = aMundo(ofiX1 + 11, ofiY1 - 1.2);
  ofiGrupo.add(
    crearBarraEntre([wxFar, 2.7, wzFar], [wxFar, 2.7, wzFar + 0.4 * ESCALA], 0.04, mat.hierro),
  );
  grupo.add(ofiGrupo);

  const techoOfiDuchas = crearTechoDosAguasMesh(ofiX1, ofiY1, ofiX2, ofiY2, hOfi + 0.02, {
    eje: 'y',
    altura: 1.35,
    alero: { n: 1.6, s: 1.6, e: 1.6, o: 1.4 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoOfiDuchas.name = 'techo-oficina-duchas';
  registrarTechoColonial(techoOfiDuchas);
  grupo.add(techoOfiDuchas);

  return grupo;
}
