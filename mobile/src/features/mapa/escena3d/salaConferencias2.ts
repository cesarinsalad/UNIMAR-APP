import * as THREE from 'three';

import { COLOR_GRAVILLA, ESCALA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearQuad3D,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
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
      crearCajaPlanta(a1 - 0.5, posFija - 0.65, a2 + 0.5, posFija + 0.65, zBase + alto, 0.14, maderaMat),
    );
    const [wx1, wz] = aMundo(a1, posFija + sign * 0.55);
    const [wx2] = aMundo(a2, posFija + sign * 0.55);
    for (let i = 1; i <= 2; i++) {
      const bx = wx1 + (i / 3) * (wx2 - wx1);
      grupo.add(crearBarraEntre([bx, zBase, wz], [bx, zBase + alto, wz], 0.036, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx1, by, wz], [wx2, by, wz], 0.035, rejaMat));
    }
  } else {
    grupo.add(
      crearCajaPlanta(posFija - 0.5, a1, posFija + 0.5, a2, zBase, alto, vidrioMat),
      crearCajaPlanta(posFija - 0.65, a1 - 0.5, posFija + 0.65, a2 + 0.5, zBase + alto, 0.14, maderaMat),
    );
    const [wx, wz1] = aMundo(posFija + sign * 0.55, a1);
    const [, wz2] = aMundo(posFija + sign * 0.55, a2);
    for (let i = 1; i <= 2; i++) {
      const bz = wz1 + (i / 3) * (wz2 - wz1);
      grupo.add(crearBarraEntre([wx, zBase, bz], [wx, zBase + alto, bz], 0.036, rejaMat));
    }
    for (const frac of [0.35, 0.68]) {
      const by = zBase + alto * frac;
      grupo.add(crearBarraEntre([wx, by, wz1], [wx, by, wz2], 0.035, rejaMat));
    }
  }
}

function crearMesaSalaConf2(
  x: number,
  y: number,
  yBase: number,
  rotY: number,
  tableroMat: THREE.Material,
  pataMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);
  g.rotation.y = rotY;

  for (const lz of [-0.18, 0.18]) {
    const listonMesa = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.08, 0.3), tableroMat);
    listonMesa.position.set(0, 0.76, lz);
    listonMesa.castShadow = true;
    listonMesa.receiveShadow = true;
    g.add(listonMesa);
  }
  for (const px of [-0.52, 0.52]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.74, 0.56), pataMat);
    pata.position.set(px, 0.37, 0);
    pata.castShadow = true;
    g.add(pata);
  }
  for (const bz of [-0.62, 0.62]) {
    for (const lz of [-0.08, 0.08]) {
      const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.07, 0.13), tableroMat);
      asiento.position.set(0, 0.44, bz + lz);
      asiento.castShadow = true;
      asiento.receiveShadow = true;
      g.add(asiento);
    }
    for (const px of [-0.5, 0.5]) {
      const pataB = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.24), pataMat);
      pataB.position.set(px, 0.21, bz);
      g.add(pataB);
    }
  }
  return g;
}

function crearBanquitoMostrador(
  x: number,
  y: number,
  yBase: number,
  asientoMat: THREE.Material,
  pataMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);

  const asiento = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 8), asientoMat);
  asiento.position.y = 0.62;
  asiento.castShadow = true;
  asiento.receiveShadow = true;

  const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.6, 6), pataMat);
  pata.position.y = 0.3;
  pata.castShadow = true;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.04, 8), pataMat);
  base.position.y = 0.02;

  const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 8), pataMat);
  aro.position.y = 0.22;

  g.add(asiento, pata, base, aro);
  return g;
}

/**
 * Esculpe el edificio de 2 pisos de Sala de Conferencias II y Aulas A-40, A-41 y A-42
 * (`274..390, 11..60`), con galería abierta en ambos niveles, entradas de A-42 (PB) y
 * Sala de Conferencias II (Piso 1) al final oeste del pasillo (`x = 292`), barandas
 * horizontales, escalera exterior este, cartelera, extintor y plazoleta despejada (Foto 1).
 */
export function construirSalaConferencias2(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'BloqueSalaConferencias2';
  grupo.position.x = -24 * ESCALA;

  const h1 = 4.0;
  const h2 = 8.0;

  const concretoMat = mat.pavimento;
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const cieloTerracotaMat = new THREE.MeshLambertMaterial({ color: '#A85A3B' });
  const metalOscuroMat = new THREE.MeshLambertMaterial({ color: '#23282E' });
  const mesaOscuraMat = new THREE.MeshLambertMaterial({ color: '#24272B' });
  const pataMesaMat = new THREE.MeshLambertMaterial({ color: '#4A433B' });
  const extintorRojoMat = new THREE.MeshLambertMaterial({ color: '#C22B24' });
  const verdeSalidaMat = new THREE.MeshLambertMaterial({ color: '#1E8B46' });
  const discoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F5F4EE' });

  // =========================================================================
  // 1. TECHO COLONIAL A 4 AGUAS Y CIELO RASO DEL ALERO SUR (`274..390, 11..60`)
  // =========================================================================
  const techo = crearTechoCuatroAguasMesh(274, 11, 390, 60, h2 + 0.02, {
    altura: 2.15,
    alero: { n: 2.2, s: 2.6, e: 2.2, o: 2.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialMadera: mat.madera,
  });
  techo.name = 'techo-sala-conf-2';
  registrarTechoColonial(techo);
  grupo.add(techo);

  const [wxAlO, wzAlS] = aMundo(292, 62.4);
  const [wxAlE, wzAlN] = aMundo(392, 50);
  grupo.add(
    crearQuad3D(
      [wxAlO, h2 - 0.05, wzAlS],
      [wxAlE, h2 - 0.05, wzAlS],
      [wxAlE, h2 + 0.02, wzAlN],
      [wxAlO, h2 + 0.02, wzAlN],
      6,
      2,
      cieloTerracotaMat,
    ),
  );
  for (let px = 294; px <= 390; px += 8) {
    const [wxC] = aMundo(px, 50);
    grupo.add(crearBarraEntre([wxC, h2 - 0.02, wzAlN], [wxC, h2 - 0.08, wzAlS], 0.055, mat.madera));
  }

  // =========================================================================
  // 2. GALERÍA ABIERTA DE 2 PISOS Y FACHADA SUR RETRANQUEADA (`292..390`)
  // =========================================================================
  const galeriaGrupo = new THREE.Group();
  galeriaGrupo.name = 'galeria-sala-conf-2';

  // Piso de concreto con líneas de caico + losa blanca de entrepiso (abierta en hueco de escalera 377.5..390.5, 49.5..54.5)
  galeriaGrupo.add(
    crearCajaPlanta(292, 50, 390.4, 60.2, 0, 0.14, concretoMat),
    crearCajaPlanta(292, 58.6, 390, 59.2, 0.14, 0.012, mat.junta),
    crearCajaPlanta(292, 57.2, 390, 57.6, 0.14, 0.012, mat.junta),
    crearCajaPlanta(292, 54.5, 390.5, 60.4, 3.82, 0.32, mat.estuco),
    crearCajaPlanta(292, 49.5, 377.5, 54.5, 3.82, 0.32, mat.estuco),
  );

  // Columnas metálicas oscuras en ambos niveles a lo largo de y = 59.5 y vigas
  const colsGaleria = [293, 309, 325, 341, 357, 373, 389.5];
  const [, wzGalFrente] = aMundo(293, 59.5);
  const [, wzGalPared] = aMundo(293, 50);
  for (const cx of colsGaleria) {
    const [wxC] = aMundo(cx, 59.5);
    galeriaGrupo.add(
      crearBarraEntre([wxC, 0.14, wzGalFrente], [wxC, 3.82, wzGalFrente], 0.09, metalOscuroMat, true),
      crearBarraEntre([wxC, 4.14, wzGalFrente], [wxC, h2, wzGalFrente], 0.09, metalOscuroMat, true),
      crearBarraEntre([wxC, 3.74, wzGalPared], [wxC, 3.74, wzGalFrente], 0.08, metalOscuroMat),
      crearBarraEntre([wxC, 7.9, wzGalPared], [wxC, 7.9, wzGalFrente], 0.08, metalOscuroMat),
    );
  }
  const [wxGalIzq] = aMundo(293, 59.5);
  const [wxGalDer] = aMundo(389.5, 59.5);
  galeriaGrupo.add(
    crearBarraEntre([wxGalIzq, 3.74, wzGalFrente], [wxGalDer, 3.74, wzGalFrente], 0.09, metalOscuroMat),
    crearBarraEntre([wxGalIzq, 7.9, wzGalFrente], [wxGalDer, 7.9, wzGalFrente], 0.09, metalOscuroMat),
  );

  // Barandas metálicas horizontales en PB (tramos) y Piso 1 (corrida hasta muro oeste x = 292)
  for (const [bx1, bx2] of [
    [293, 316],
    [328, 373],
  ] as const) {
    const [wx1] = aMundo(bx1, 59.5);
    const [wx2] = aMundo(bx2, 59.5);
    for (const hBar of [0.38, 0.7, 1.02]) {
      galeriaGrupo.add(crearBarraEntre([wx1, hBar, wzGalFrente], [wx2, hBar, wzGalFrente], 0.032, metalOscuroMat));
    }
  }
  for (const hBar of [4.42, 4.7, 4.98, 5.26]) {
    galeriaGrupo.add(
      crearBarraEntre([wxGalIzq, hBar, wzGalFrente], [wxGalDer, hBar, wzGalFrente], 0.034, metalOscuroMat),
      crearBarraEntre([wxGalDer, hBar, wzGalPared], [wxGalDer, hBar, wzGalFrente], 0.034, metalOscuroMat),
    );
  }

  // Entradas al final oeste del pasillo (x = 292): A-42 en PB y Sala de Conferencias II en Piso 1
  galeriaGrupo.add(
    crearCajaPlanta(291.4, 52, 292.6, 58, 0.14, 2.61, metalOscuroMat),
    crearCajaPlanta(291.35, 51.7, 292.65, 58.3, 2.75, 0.14, mat.madera),
    crearCajaPlanta(291.4, 52, 292.6, 58, h1 + 0.14, 2.51, metalOscuroMat),
    crearCajaPlanta(291.35, 51.7, 292.65, 58.3, h1 + 2.65, 0.14, mat.madera),
  );
  // Ventanas en la cara sur del volumen saliente oeste (y = 60, x = 274..292)
  agregarVentanaReja(galeriaGrupo, 'S', 60, 278, 288, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(galeriaGrupo, 'S', 60, 278, 288, 4.95, 1.85, mat.vidrio, mat.hierro, mat.madera);

  // Fachada retranqueada a lo largo del pasillo (y = 50, x = 292..384): sin puertas de A-42 / Sala Conf. II
  galeriaGrupo.add(
    crearCajaPlanta(325, 49.4, 333, 50.6, 0.14, 2.55, metalOscuroMat),
    crearCajaPlanta(324.7, 49.35, 333.3, 50.65, 2.69, 0.14, mat.madera),
  );
  for (const [vx1, vx2] of [
    [296, 305],
    [312, 321],
    [340, 349],
    [353, 361],
  ] as const) {
    agregarVentanaReja(galeriaGrupo, 'S', 50, vx1, vx2, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaReja(galeriaGrupo, 'S', 50, vx1, vx2, h1 + 0.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  }
  // Cartelera informativa y caja roja de extintor en PB
  galeriaGrupo.add(
    crearCajaPlanta(307, 49.6, 311, 50.4, 1.3, 1.0, discoBlancoMat),
    crearCajaPlanta(307.4, 49.7, 310.6, 50.5, 1.38, 0.84, mat.vidrio),
    crearCajaPlanta(364, 49.6, 367, 50.6, 1.2, 0.85, extintorRojoMat),
  );

  // Puertas de A-41 y A-40 en Piso 1 y señal verde de salida
  for (const [px1, px2] of [
    [325, 333],
    [365, 371],
  ] as const) {
    galeriaGrupo.add(
      crearCajaPlanta(px1, 49.4, px2, 50.6, h1 + 0.14, 2.45, metalOscuroMat),
      crearCajaPlanta(px1 - 0.3, 49.35, px2 + 0.3, 50.65, h1 + 2.59, 0.14, mat.madera),
    );
  }
  galeriaGrupo.add(crearCajaPlanta(350, 49.7, 353, 50.4, 6.65, 0.25, verdeSalidaMat));
  grupo.add(galeriaGrupo);

  // =========================================================================
  // 3. ESCALERA EN U NORTE-SUR HACIA DENTRO Y REGRESANDO AL PISO 1 (`377.5..389.2, 36..58.5`)
  // =========================================================================
  const escaleraGrupo = new THREE.Group();
  escaleraGrupo.name = 'escalera-sala-conf-2';

  // Suelo de concreto bajo el cubo de escalera + muro exterior este cerrando el costado (`389.2..390.2, 35..59.8`)
  escaleraGrupo.add(
    crearCajaPlanta(377, 35, 390.4, 50.2, 0, 0.14, concretoMat),
    crearCajaPlanta(389.2, 35, 390.2, 50.2, 0, 0.66, mat.zocalo),
    crearCajaPlanta(389.2, 35, 390.2, 50.2, 0.66, h2 - 0.66, mat.estuco),
    crearCajaPlanta(389.2, 50.2, 390.2, 59.8, 0, 0.66, mat.zocalo),
    crearCajaPlanta(389.2, 50.2, 390.2, 59.8, 0.66, 3.82 - 0.66, mat.estuco),
  );

  // Tramo 1: sube al norte (-Y) desde el frente (y = 58.5, h = 0.14) al descanso (y = 41.5, h = 2.10)
  const tramosPasos = 8;
  const dyTramo1 = (58.5 - 41.5) / tramosPasos;
  const dhTramo1 = (2.1 - 0.14) / tramosPasos;
  for (let i = 0; i < tramosPasos; i++) {
    const py2 = 58.5 - i * dyTramo1;
    const py1 = py2 - dyTramo1;
    const hSup = 0.14 + (i + 1) * dhTramo1;
    const yBot = Math.max(0.14, hSup - 0.32);
    escaleraGrupo.add(
      crearCajaPlanta(384, py1 - 0.08, 389.2, py2, yBot, Math.max(0.06, hSup - 0.07 - yBot), metalOscuroMat),
      crearCajaPlanta(384, py1 - 0.08, 389.2, py2, hSup - 0.07, 0.07, concretoMat),
    );
  }
  const [wxBar1, wzBar1Ini] = aMundo(384.1, 58.5);
  const [, wzBar1Fin] = aMundo(384.1, 41.5);
  escaleraGrupo.add(
    crearBarraEntre([wxBar1, 0.14 + 0.85, wzBar1Ini], [wxBar1, 2.1 + 0.85, wzBar1Fin], 0.045, metalOscuroMat),
  );

  // Descanso intermedio al fondo norte (`y = 36..41.5, x = 377.5..389.2`)
  escaleraGrupo.add(
    crearCajaPlanta(377.5, 36, 389.2, 41.6, 1.88, 0.1, metalOscuroMat),
    crearCajaPlanta(377.5, 36, 389.2, 41.6, 1.98, 0.14, concretoMat),
  );
  for (const [pxSop, pySop] of [
    [377.9, 36.4],
    [388.8, 36.4],
    [377.9, 41.2],
    [388.8, 41.2],
  ] as const) {
    const [wxS, wzS] = aMundo(pxSop, pySop);
    escaleraGrupo.add(crearBarraEntre([wxS, 0.14, wzS], [wxS, 1.98, wzS], 0.065, metalOscuroMat, true));
  }
  const [wxDescO, wzDescN] = aMundo(377.5, 36.1);
  const [wxDescE] = aMundo(389.2, 36.1);
  escaleraGrupo.add(
    crearBarraEntre([wxDescO, 2.95, wzDescN], [wxDescE, 2.95, wzDescN], 0.045, metalOscuroMat),
  );

  // Tramo 2: regresa al sur (+Y) desde el descanso (y = 41.5, h = 2.10) al pasillo Piso 1 (y = 54.5, h = 4.05)
  const dyTramo2 = (54.5 - 41.5) / tramosPasos;
  const dhTramo2 = (4.05 - 2.1) / tramosPasos;
  for (let i = 0; i < tramosPasos; i++) {
    const py1 = 41.5 + i * dyTramo2;
    const py2 = py1 + dyTramo2;
    const hSup = 2.1 + (i + 1) * dhTramo2;
    const yBot = Math.max(0.14, hSup - 0.32);
    escaleraGrupo.add(
      crearCajaPlanta(377.5, py1, 383.2, py2 + 0.08, yBot, Math.max(0.06, hSup - 0.07 - yBot), metalOscuroMat),
      crearCajaPlanta(377.5, py1, 383.2, py2 + 0.08, hSup - 0.07, 0.07, concretoMat),
    );
  }
  const [wxBar2, wzBar2Ini] = aMundo(383.2, 41.5);
  const [, wzBar2Fin] = aMundo(383.2, 54.5);
  const [wxHuecoE, wzHueco] = aMundo(389.5, 54.5);
  const [wxHuecoO] = aMundo(383.4, 54.5);
  escaleraGrupo.add(
    crearBarraEntre([wxBar2, 2.1 + 0.85, wzBar2Ini], [wxBar2, 4.14 + 0.85, wzBar2Fin], 0.045, metalOscuroMat),
    crearBarraEntre([wxHuecoO, 4.14, wzHueco], [wxHuecoO, 5.3, wzHueco], 0.055, metalOscuroMat, true),
  );
  for (const hBar of [4.42, 4.7, 4.98, 5.26]) {
    escaleraGrupo.add(crearBarraEntre([wxHuecoO, hBar, wzHueco], [wxHuecoE, hBar, wzHueco], 0.034, metalOscuroMat));
  }
  grupo.add(escaleraGrupo);

  // =========================================================================
  // 4. FACHADA OESTE HACIA CAFETÍN NORTE (`x = 274`, SIN VENTANAS ATRÁS NI ESTE)
  // =========================================================================
  agregarVentanaReja(grupo, 'O', 274, 22, 28, 5.4, 1.1, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'O', 274, 36, 42, 5.4, 1.1, mat.vidrio, mat.hierro, mat.madera);
  grupo.add(
    crearCajaPlanta(273.4, 40, 274.6, 46, 0.1, 2.25, metalOscuroMat),
    crearCajaPlanta(273.4, 36, 274.1, 38, 1.1, 0.65, extintorRojoMat),
  );

  // =========================================================================
  // 5. CAFETÍN NORTE (`233..272, 70..106`, ACORTADO 1/3 + BANQUITOS MOSTRADOR)
  // =========================================================================
  const techoCafNorte = crearTechoDosAguasMesh(233, 70, 272, 106, 3.32, {
    eje: 'x',
    altura: 1.55,
    alero: { n: 1.8, s: 1.8, e: 0, o: 1.6 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoCafNorte.name = 'techo-cafetin-norte';

  const sofitoBlancoMat = new THREE.MeshLambertMaterial({ color: '#F2EFE6', side: THREE.DoubleSide });
  const [wxMuroCaf, wzCafNOut] = aMundo(264, 68.2);
  const [wxPorticoCaf, wzCafSOut] = aMundo(272, 107.8);
  const wzCafMid = (wzCafNOut + wzCafSOut) / 2;
  techoCafNorte.add(
    crearTriangulo3D(
      [wxMuroCaf, 3.32, wzCafNOut + 0.12],
      [wxMuroCaf, 3.32, wzCafSOut - 0.12],
      [wxMuroCaf, 4.85, wzCafMid],
      [1, 0, 0],
      mat.estuco,
    ),
    crearQuad3D(
      [wxMuroCaf, 3.3, wzCafNOut],
      [wxPorticoCaf, 3.3, wzCafNOut],
      [wxPorticoCaf, 4.82, wzCafMid],
      [wxMuroCaf, 4.82, wzCafMid],
      2,
      2,
      sofitoBlancoMat,
    ),
    crearQuad3D(
      [wxMuroCaf, 3.3, wzCafSOut],
      [wxPorticoCaf, 3.3, wzCafSOut],
      [wxPorticoCaf, 4.82, wzCafMid],
      [wxMuroCaf, 4.82, wzCafMid],
      2,
      2,
      sofitoBlancoMat,
    ),
    crearBarraEntre([wxPorticoCaf, 3.3, wzCafNOut], [wxPorticoCaf, 4.86, wzCafMid], 0.06, mat.madera),
    crearBarraEntre([wxPorticoCaf, 3.3, wzCafSOut], [wxPorticoCaf, 4.86, wzCafMid], 0.06, mat.madera),
  );
  for (const pxR of [264, 266.5, 269, 271.5]) {
    const [wxR] = aMundo(pxR, 88);
    techoCafNorte.add(
      crearBarraEntre([wxR, 3.26, wzCafNOut + 0.05], [wxR, 4.78, wzCafMid], 0.05, mat.madera),
      crearBarraEntre([wxR, 3.26, wzCafSOut - 0.05], [wxR, 4.78, wzCafMid], 0.05, mat.madera),
    );
  }
  registrarTechoColonial(techoCafNorte);
  grupo.add(techoCafNorte);

  const cafetinNorteGrupo = new THREE.Group();
  cafetinNorteGrupo.name = 'cafetin-norte-bloque';

  // Pórtico frontal y barra de despacho al este (x = 264..272)
  const [wxPCen, wzPCen] = aMundo(271.5, 88);
  const [, wzPN] = aMundo(271.5, 71.5);
  const [, wzPS] = aMundo(271.5, 104.5);
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.15, 0.65, 8), metalOscuroMat);
  const [wxBin, wzBin] = aMundo(271, 104.5);
  trashBin.position.set(wxBin, 0.46, wzBin);
  trashBin.castShadow = true;

  cafetinNorteGrupo.add(
    crearCajaPlanta(264, 69.5, 272.5, 106.5, 0, 0.14, concretoMat),
    crearBarraEntre([wxPCen, 0.14, wzPCen], [wxPCen, 4.82, wzPCen], 0.085, metalOscuroMat, true),
    crearBarraEntre([wxPCen, 0.14, wzPN], [wxPCen, 3.32, wzPN], 0.075, metalOscuroMat, true),
    crearBarraEntre([wxPCen, 0.14, wzPS], [wxPCen, 3.32, wzPS], 0.075, metalOscuroMat, true),
    crearCajaPlanta(263.5, 73, 264.8, 103, 1.05, 1.15, metalOscuroMat),
    crearCajaPlanta(264.2, 72.5, 265.6, 103.5, 0.96, 0.1, mat.madera),
    crearCajaPlanta(264.1, 79, 264.9, 85, 2.45, 0.35, discoBlancoMat),
    crearCajaPlanta(264.1, 92, 264.9, 96, 2.45, 0.35, discoBlancoMat),
    crearCajaPlanta(264.1, 103.8, 264.9, 105.2, 1.75, 0.35, extintorRojoMat),
    trashBin,
  );
  // Sobre el tramo libre de la barra, frente al taburete junto a la papelera.
  const postres = new THREE.Group();
  postres.name = 'plato-galleta-brownie';
  const [platoX, platoZ] = aMundo(265.2, 100.5);
  postres.position.set(platoX, 1.06, platoZ);
  const plato = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.087, 0.014, 16), discoBlancoMat);
  plato.scale.z = 1.65;
  plato.position.y = 0.007;
  const masa = new THREE.MeshLambertMaterial({ color: '#D69851' });
  const chocolate = new THREE.MeshLambertMaterial({ color: '#50291E' });
  const galleta = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.069, 0.022, 12), masa);
  galleta.position.set(0, 0.025, -0.068);
  const brownie = new THREE.Mesh(new THREE.BoxGeometry(0.113, 0.048, 0.113), chocolate);
  brownie.position.set(0, 0.038, 0.067);
  brownie.rotation.y = 0.09;
  postres.add(plato, galleta, brownie);
  const chispa = new THREE.IcosahedronGeometry(0.01);
  for (const [x, z] of [[-0.032, -0.014], [0.01, -0.036], [0.037, 0.004], [-0.012, 0.028], [0, 0]] as const) {
    const trozo = new THREE.Mesh(chispa, chocolate);
    trozo.position.set(x, 0.012, z);
    galleta.add(trozo);
  }
  cafetinNorteGrupo.add(postres);

  for (const pyPart of [73, 88, 103]) {
    cafetinNorteGrupo.add(
      crearCajaPlanta(263.5, pyPart - 0.3, 264.9, pyPart + 0.3, 0.14, 3.16, metalOscuroMat),
    );
  }
  // 4 banquitos frente a las dos ventanas del mostrador (2 por ventana)
  for (const by of [77, 83, 93, 99]) {
    cafetinNorteGrupo.add(crearBanquitoMostrador(266.8, by, 0.14, mesaOscuraMat, pataMesaMat));
  }

  // Pilastras en parte trasera y costados (sin ventanas), 2 puertas traseras y pasillo posterior (Foto 2)
  for (const pxPil of [234, 248, 263]) {
    cafetinNorteGrupo.add(
      crearCajaPlanta(pxPil - 0.35, 69.45, pxPil + 0.35, 70.55, 0.55, 2.75, metalOscuroMat),
      crearCajaPlanta(pxPil - 0.35, 105.45, pxPil + 0.35, 106.55, 0.55, 2.75, metalOscuroMat),
    );
  }
  for (const pyPil of [71, 88, 105]) {
    cafetinNorteGrupo.add(
      crearCajaPlanta(232.45, pyPil - 0.35, 233.55, pyPil + 0.35, 0.55, 2.75, metalOscuroMat),
    );
  }
  cafetinNorteGrupo.add(
    crearCajaPlanta(250, 69.4, 255, 70.6, 0.1, 2.25, metalOscuroMat),
    crearCajaPlanta(256.5, 69.4, 261.5, 70.6, 0.1, 2.25, metalOscuroMat),
    crearCajaPlanta(253, 69.3, 259, 70.1, 2.55, 0.12, discoBlancoMat),
    crearCajaPlanta(252, 67.5, 262, 70, 0, 0.12, concretoMat),
    // Pasillo trasero con franjas de caico y vegetación posterior
    crearCajaPlanta(254, 34, 273, 70, 0, 0.05, concretoMat),
    crearCajaPlanta(254, 41.5, 273, 42.5, 0.05, 0.008, mat.junta),
    crearCajaPlanta(254, 51.5, 273, 52.5, 0.05, 0.008, mat.junta),
    crearCajaPlanta(254, 61.5, 273, 62.5, 0.05, 0.008, mat.junta),
    crearArbustoLowPoly(240, 63, 2.0, mat.copaOscura),
    crearArbustoLowPoly(247, 64, 1.8, mat.copaClara),
    crearArbolRealista(246, 58, 8.5, 'palmera', 130, mat),
  );
  grupo.add(cafetinNorteGrupo);

  // =========================================================================
  // 6. JARDÍN DEL CAFETÍN CON 4 MESAS POR LADO Y MANGO CENTRAL (`272..390, 69..107`)
  // =========================================================================
  const plazaGrupo = new THREE.Group();
  plazaGrupo.name = 'plaza-sala-conf-2';

  plazaGrupo.add(crearCajaPlanta(272, 69, 390, 107, 0, 0.045, gravillaMat));

  // 4 mesas en el lado norte (y ≈ 77) y 4 mesas en el lado sur (y ≈ 98)
  for (const [mx, my, rot] of [
    [286, 77, 0.05],
    [310, 76, -0.06],
    [352, 76, 0.08],
    [376, 77, -0.08],
    [286, 98, -0.06],
    [310, 99, 0.08],
    [352, 99, -0.08],
    [376, 98, 0.06],
  ] as const) {
    plazaGrupo.add(crearMesaSalaConf2(mx, my, 0.045, rot, mesaOscuraMat, pataMesaMat));
  }

  // Gran árbol de mango en medio del jardín `(331, 88)` con ramas maestras y papelera
  const [wxMango, wzMango] = aMundo(331, 88);
  const troncoMango = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 4.8, 7), mat.tronco);
  troncoMango.position.set(wxMango, 2.4, wzMango);
  troncoMango.castShadow = true;
  troncoMango.receiveShadow = true;
  plazaGrupo.add(troncoMango);

  for (const [rx, rz, rotX, rotZ] of [
    [0.65, 0.6, 0.42, -0.4],
    [-0.55, -0.5, -0.38, 0.42],
  ] as const) {
    const rama = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6), mat.tronco);
    rama.position.set(wxMango + rx, 4.7, wzMango + rz);
    rama.rotation.set(rotX, 0, rotZ);
    rama.castShadow = true;
    plazaGrupo.add(rama);
  }

  const lobulosMango: readonly [number, number, number, number, THREE.Material][] = [
    [0, 6.6, 0, 3.2, mat.copaOscura],
    [2.0, 6.2, 1.4, 2.5, mat.copaClara],
    [-1.9, 6.3, 1.3, 2.4, mat.copaBrillante],
    [1.8, 6.4, -1.5, 2.3, mat.copaOscura],
    [-1.7, 6.1, -1.4, 2.2, mat.copaClara],
    [0.2, 7.9, 0.3, 2.5, mat.copaBrillante],
    [0.5, 5.6, 2.1, 2.1, mat.copaOscura],
    [-0.6, 7.4, -0.7, 2.2, mat.copaClara],
    [1.2, 7.2, 0.8, 2.0, mat.copaBrillante],
  ];
  lobulosMango.forEach(([ox, oy, oz, rad, matM], idx) => {
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 1), matM);
    blob.position.set(wxMango + ox, oy, wzMango + oz);
    blob.scale.set(1.08, 0.76, 1.05);
    blob.rotation.y = idx * 0.65;
    blob.castShadow = true;
    blob.receiveShadow = true;
    plazaGrupo.add(blob);
  });

  const [wxBinJ, wzBinJ] = aMundo(335, 86);
  const binJardin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.16, 0.65, 8), metalOscuroMat);
  binJardin.position.set(wxBinJ, 0.37, wzBinJ);
  binJardin.castShadow = true;
  plazaGrupo.add(
    binJardin,
    crearArbustoLowPoly(278, 71, 1.8, mat.copaClara),
    crearArbustoLowPoly(386, 103, 1.8, mat.copaOscura),
  );
  grupo.add(plazaGrupo);

  return grupo;
}
