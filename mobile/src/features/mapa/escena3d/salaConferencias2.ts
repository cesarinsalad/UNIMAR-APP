import * as THREE from 'three';

import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearQuad3D,
  crearTechoCuatroAguasMesh,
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

  const h1 = 4.0;
  const h2 = 8.0;

  const concretoMat = new THREE.MeshLambertMaterial({ color: '#DDD5C5' });
  const gravillaMat = new THREE.MeshLambertMaterial({ color: COLOR_GRAVILLA });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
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

  // Piso de concreto con líneas de caico + losa blanca de entrepiso
  galeriaGrupo.add(
    crearCajaPlanta(292, 50, 390.4, 60.2, 0, 0.14, concretoMat),
    crearCajaPlanta(292, 58.6, 390, 59.2, 0.14, 0.012, caicoMat),
    crearCajaPlanta(292, 57.2, 390, 57.6, 0.14, 0.012, caicoMat),
    crearCajaPlanta(292, 49.5, 390.5, 60.4, 3.82, 0.32, mat.estuco),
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
    [356, 365],
  ] as const) {
    agregarVentanaReja(galeriaGrupo, 'S', 50, vx1, vx2, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaReja(galeriaGrupo, 'S', 50, vx1, vx2, h1 + 0.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  }
  // Cartelera informativa y caja roja de extintor en PB
  galeriaGrupo.add(
    crearCajaPlanta(307, 49.6, 311, 50.4, 1.3, 1.0, discoBlancoMat),
    crearCajaPlanta(307.4, 49.7, 310.6, 50.5, 1.38, 0.84, mat.vidrio),
    crearCajaPlanta(367, 49.6, 370, 50.6, 1.2, 0.85, extintorRojoMat),
  );

  // Puertas de A-41 y A-40 en Piso 1, señal verde de salida y disco circular blanco en el balcón
  for (const [px1, px2] of [
    [325, 333],
    [368, 374],
  ] as const) {
    galeriaGrupo.add(
      crearCajaPlanta(px1, 49.4, px2, 50.6, h1 + 0.14, 2.45, metalOscuroMat),
      crearCajaPlanta(px1 - 0.3, 49.35, px2 + 0.3, 50.65, h1 + 2.59, 0.14, mat.madera),
    );
  }
  galeriaGrupo.add(crearCajaPlanta(350, 49.7, 353, 50.4, 6.65, 0.25, verdeSalidaMat));
  const [wxDisco, wzDisco] = aMundo(372, 57.5);
  const disco = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.08, 16), discoBlancoMat);
  disco.position.set(wxDisco, 5.35, wzDisco);
  disco.rotation.x = Math.PI / 2;
  disco.castShadow = true;
  galeriaGrupo.add(disco);
  grupo.add(galeriaGrupo);

  // =========================================================================
  // 3. ESCALERA EXTERIOR EN EXTREMO ESTE (`x = 374..389, y = 50..59`)
  // =========================================================================
  const escaleraGrupo = new THREE.Group();
  escaleraGrupo.name = 'escalera-sala-conf-2';

  const numEscalones = 12;
  const xEscIni = 374;
  const xEscFin = 388;
  const dxEsc = (xEscFin - xEscIni) / numEscalones;
  const hEscIni = 0.14;
  const hEscFin = 4.05;
  const dhEsc = (hEscFin - hEscIni) / numEscalones;
  for (let i = 0; i < numEscalones; i++) {
    const px1 = xEscIni + i * dxEsc;
    const px2 = px1 + dxEsc;
    const hSup = hEscIni + (i + 1) * dhEsc;
    escaleraGrupo.add(
      crearCajaPlanta(px1, 50.5, px2 + 0.12, 56.5, hEscIni, Math.max(0.08, hSup - hEscIni - 0.07), metalOscuroMat),
      crearCajaPlanta(px1, 50.5, px2 + 0.12, 56.5, hSup - 0.07, 0.07, concretoMat),
    );
  }
  const [wxEsc1, wzEscBar] = aMundo(xEscIni, 56.4);
  const [wxEsc2] = aMundo(xEscFin, 56.4);
  escaleraGrupo.add(
    crearBarraEntre([wxEsc1, hEscIni + 0.9, wzEscBar], [wxEsc2, hEscFin + 0.9, wzEscBar], 0.045, metalOscuroMat),
  );
  grupo.add(escaleraGrupo);

  // =========================================================================
  // 4. FACHADAS EXTERIORES NORTE (`y = 11`), OESTE (`x = 274`) Y ESTE (`384/390`)
  // =========================================================================
  for (const vx of [282, 300, 318, 336, 354, 372]) {
    agregarVentanaReja(grupo, 'N', 11, vx, vx + 9, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaReja(grupo, 'N', 11, vx, vx + 9, 4.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  }
  for (const [vy1, vy2] of [
    [18, 28],
    [38, 48],
  ] as const) {
    agregarVentanaReja(grupo, 'O', 274, vy1, vy2, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
    agregarVentanaReja(grupo, 'O', 274, vy1, vy2, 4.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  }
  agregarVentanaReja(grupo, 'E', 390, 18, 28, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'E', 390, 18, 28, 4.95, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'E', 384, 38, 46, 0.9, 1.85, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(grupo, 'E', 384, 38, 46, 4.95, 1.85, mat.vidrio, mat.hierro, mat.madera);

  // =========================================================================
  // 5. PLAZOLETA FRONTAL DESPEJADA CON MESAS (`278..390, 60..96`)
  // =========================================================================
  const plazaGrupo = new THREE.Group();
  plazaGrupo.name = 'plaza-sala-conf-2';

  plazaGrupo.add(crearCajaPlanta(278, 60, 390, 96, 0, 0.045, gravillaMat));

  // 4 juegos de mesa oscura de listones con dos banquitos (sin árboles que tapen la vista)
  for (const [mx, my, rot] of [
    [304, 72, 0.1],
    [304, 86, -0.08],
    [348, 84, 0.12],
    [370, 76, -0.14],
  ] as const) {
    plazaGrupo.add(crearMesaSalaConf2(mx, my, 0.045, rot, mesaOscuraMat, pataMesaMat));
  }

  plazaGrupo.add(
    crearArbustoLowPoly(280, 64, 2.2, mat.copaClara),
    crearArbustoLowPoly(386, 88, 2.0, mat.copaOscura),
  );
  grupo.add(plazaGrupo);

  return grupo;
}
