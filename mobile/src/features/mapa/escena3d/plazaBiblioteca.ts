import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearPiedraLowPoly,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function crearMesaPicnicOscura(
  x: number,
  y: number,
  rotY: number,
  tableroMat: THREE.Material,
  pataMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0.045, wz);
  g.rotation.y = rotY;

  const tablero = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.07, 0.72), tableroMat);
  tablero.position.y = 0.74;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  g.add(tablero);

  for (const px of [-0.62, 0.62]) {
    const pata = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.72, 0.56), pataMat);
    pata.position.set(px, 0.36, 0);
    pata.castShadow = true;
    g.add(pata);
  }

  for (const bz of [-0.78, 0.78]) {
    const banca = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.06, 0.34), tableroMat);
    banca.position.set(0, 0.44, bz);
    banca.castShadow = true;
    banca.receiveShadow = true;
    g.add(banca);

    for (const bx of [-0.62, 0.62]) {
      const soporte = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.28), pataMat);
      soporte.position.set(bx, 0.21, bz);
      soporte.castShadow = true;
      g.add(soporte);
    }
  }
  return g;
}

/**
 * Esculpe la Plaza de la Escultura Amarilla entre Biblioteca, Servicio Comunitario,
 * Centro de Idiomas, el puente de Comedor y A-13 (`x = 264..392, y = 318..456`, Fotos 1–3):
 * explanada amplia de gravilla clara, los 2 caminos peatonales con juntas de caico,
 * la escultura amarilla apilada, macizos de arecas con piedras, torre azul de
 * reflectores, faroles negros, 10 mesas oscuras y grandes árboles de sombra.
 */
export function construirPlazaBiblioteca(mat: MaterialesSector1): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'PlazaBiblioteca';

  const gravillaMat = new THREE.MeshStandardMaterial({ color: '#DDDCD6', roughness: 0.92 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7A5B40', roughness: 0.92 });
  const caminoMat = new THREE.MeshStandardMaterial({ color: '#E5DEC9', roughness: 0.84 });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.82 });
  const esculturaAmarillaMat = new THREE.MeshStandardMaterial({
    color: '#CFA92D',
    roughness: 0.62,
  });
  const mesaOscuraMat = new THREE.MeshStandardMaterial({ color: '#3A3F45', roughness: 0.78 });
  const arbustoClaroMat = new THREE.MeshStandardMaterial({
    color: '#A7C957',
    roughness: 0.82,
    flatShading: true,
  });
  const crotonAmarilloMat = new THREE.MeshStandardMaterial({
    color: '#9CC13F',
    roughness: 0.78,
    flatShading: true,
  });
  const crotonVerdeMat = new THREE.MeshStandardMaterial({
    color: '#5C8A2F',
    roughness: 0.8,
    flatShading: true,
  });
  const focoMat = new THREE.MeshStandardMaterial({
    color: '#FFF6CF',
    emissive: '#FFE79A',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  const piedraMats = [
    new THREE.MeshStandardMaterial({ color: '#796E60', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#8E8272', roughness: 0.86, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#645A4D', roughness: 0.9, flatShading: true }),
  ] as const;

  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };

  // =========================================================================
  // 1. GRAVILLA Y LOS 2 CAMINOS AMARILLOS (`caminos-plaza-biblioteca`)
  // =========================================================================
  const caminos = new THREE.Group();
  caminos.name = 'caminos-plaza-biblioteca';

  caminos.add(
    // Explanada principal de gravilla + claros abiertos por el recorte de Serv. Comunitario
    crearCajaPlanta(266, 340, 388, 446, 0, 0.045, gravillaMat),
    crearCajaPlanta(266, 318, 318, 342, 0, 0.045, gravillaMat),
    crearCajaPlanta(318, 338, 346, 342, 0, 0.045, gravillaMat),
    // Camino amarillo sur (`y ≈ 442..450`)
    crearExtrusionPoligono(
      [
        [264, 456],
        [264, 448],
        [302, 441],
        [392, 444],
        [392, 452],
        [302, 449],
      ],
      0.045,
      0.023,
      caminoMat,
    ),
    // Camino amarillo diagonal hacia el noreste (Foto 1)
    crearExtrusionPoligono(
      [
        [264, 450],
        [264, 441],
        [312, 415],
        [356, 389],
        [392, 378],
        [392, 387],
        [360, 397],
        [316, 423],
      ],
      0.045,
      0.027,
      caminoMat,
    ),
  );

  for (const cx of [282, 312, 344, 376]) {
    caminos.add(crearCajaPlanta(cx - 0.35, 442, cx + 0.35, 451, 0.068, 0.008, caicoMat));
  }

  for (let i = 0; i < 7; i++) {
    const t = (i + 0.5) / 7;
    const cx = 270 + t * 116;
    const cy = 442 - t * 58;
    const [wx, wz] = aMundo(cx, cy);
    const junta = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.015, 2.35), caicoMat);
    junta.position.set(wx, 0.072, wz);
    junta.rotation.y = 0.46;
    caminos.add(junta);
  }
  grupo.add(caminos);

  // =========================================================================
  // 2. ESCULTURA AMARILLA APILADA (`escultura-amarilla-plaza`)
  // =========================================================================
  const esculturaGrupo = new THREE.Group();
  esculturaGrupo.name = 'escultura-amarilla-plaza';

  const [ex, ez] = aMundo(296, 408);
  const canteroEsc = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.7, 0.05, 10), tierraMat);
  canteroEsc.position.set(ex, 0.068, ez);
  canteroEsc.receiveShadow = true;

  const bloque1 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.85, 1.25), esculturaAmarillaMat);
  bloque1.position.set(ex, 0.48, ez);
  bloque1.rotation.y = 0.15;
  bloque1.castShadow = true;
  bloque1.receiveShadow = true;

  const bloque2 = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.95, 1.65), esculturaAmarillaMat);
  bloque2.position.set(ex, 1.38, ez);
  bloque2.rotation.y = -0.25;
  bloque2.castShadow = true;
  bloque2.receiveShadow = true;

  const bloque3 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.82, 1.15), esculturaAmarillaMat);
  bloque3.position.set(ex, 2.26, ez);
  bloque3.rotation.y = 0.2;
  bloque3.castShadow = true;
  bloque3.receiveShadow = true;

  esculturaGrupo.add(canteroEsc, bloque1, bloque2, bloque3);

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    esculturaGrupo.add(
      crearPiedraLowPoly(
        296 + Math.cos(ang) * 5.2,
        408 + Math.sin(ang) * 4.4,
        1.1,
        0.045,
        240 + i,
        piedraMats[i % piedraMats.length]!,
      ),
    );
  }
  for (const [ax, ay] of [
    [292, 406],
    [300, 406],
    [294, 411],
    [299, 410],
  ] as const) {
    const arb = crearArbustoLowPoly(ax, ay, 1.15, mat.copaBrillante);
    arb.position.y = 0.06;
    esculturaGrupo.add(arb);
  }
  grupo.add(esculturaGrupo);

  // =========================================================================
  // 3. MACIZO CENTRAL DE ARECAS Y CANTERO NORTE (`islotes-plaza-biblioteca`)
  // =========================================================================
  const islotes = new THREE.Group();
  islotes.name = 'islotes-plaza-biblioteca';

  const [ix1, iz1] = aMundo(314, 382);
  const canteroCentral = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.0, 0.05, 12), tierraMat);
  canteroCentral.position.set(ix1, 0.068, iz1);
  canteroCentral.receiveShadow = true;

  const [ix2, iz2] = aMundo(296, 362);
  const canteroNorte = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.25, 0.05, 10), tierraMat);
  canteroNorte.position.set(ix2, 0.068, iz2);
  canteroNorte.receiveShadow = true;

  const arbClaro = crearArbustoLowPoly(296, 362, 1.85, arbustoClaroMat);
  arbClaro.position.y = 0.06;

  islotes.add(
    canteroCentral,
    crearArbolRealista(314, 382, 6.2, 'palmera', 310, matArbol),
    canteroNorte,
    arbClaro,
  );
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    islotes.add(
      crearPiedraLowPoly(
        314 + Math.cos(ang) * 6.0,
        382 + Math.sin(ang) * 5.8,
        1.15,
        0.045,
        260 + i,
        piedraMats[i % piedraMats.length]!,
      ),
    );
  }
  for (const [ax, ay, rad] of [
    [311, 380, 1.4],
    [317, 381, 1.35],
    [314, 385, 1.45],
  ] as const) {
    const a = crearArbustoLowPoly(ax, ay, rad, mat.copaBrillante);
    a.position.y = 0.06;
    islotes.add(a);
  }
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    islotes.add(
      crearPiedraLowPoly(
        296 + Math.cos(ang) * 3.8,
        362 + Math.sin(ang) * 3.6,
        0.95,
        0.045,
        280 + i,
        piedraMats[i % piedraMats.length]!,
      ),
    );
  }
  grupo.add(islotes);

  // =========================================================================
  // 4. TORRE AZUL DE REFLECTORES Y FAROLES NEGROS (`luminarias-plaza-biblioteca`)
  // =========================================================================
  const luminarias = new THREE.Group();
  luminarias.name = 'luminarias-plaza-biblioteca';

  const [tx, tz] = aMundo(282, 390);
  const canastilla = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.95), mat.hierro);
  canastilla.position.set(tx, 7.65, tz);
  canastilla.castShadow = true;
  luminarias.add(crearBarraEntre([tx, 0.04, tz], [tx, 7.8, tz], 0.18, mat.zocalo, true), canastilla);
  for (const [dxF, dzF] of [
    [-0.36, -0.36],
    [0.36, -0.36],
    [-0.36, 0.36],
    [0.36, 0.36],
  ] as const) {
    const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.22, 0.18), focoMat);
    reflector.position.set(tx + dxF, 7.8, tz + dzF);
    luminarias.add(reflector);
  }

  // Farol negro con pedestal azul (`(336, 376)`)
  const [fx1, fz1] = aMundo(336, 376);
  const pedestalAzul = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 0.55), mat.zocalo);
  pedestalAzul.position.set(fx1, 0.27, fz1);
  pedestalAzul.castShadow = true;
  const cabezalNegro = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.42), mat.hierro);
  cabezalNegro.position.set(fx1, 3.8, fz1);
  cabezalNegro.castShadow = true;
  luminarias.add(
    pedestalAzul,
    crearBarraEntre([fx1, 0.45, fz1], [fx1, 3.6, fz1], 0.085, mat.hierro, true),
    cabezalNegro,
  );

  // Farol negro de primer plano (`(338, 414)`) + croton variegado (`(342, 412)`)
  const [fx2, fz2] = aMundo(338, 414);
  const [fx2Tip, fz2Tip] = aMundo(335, 412);
  const foco2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), focoMat);
  foco2.position.set(fx2Tip, 4.3, fz2Tip);
  luminarias.add(
    crearBarraEntre([fx2, 0.04, fz2], [fx2, 4.2, fz2], 0.095, mat.hierro, true),
    crearBarraEntre([fx2, 4.15, fz2], [fx2Tip, 4.38, fz2Tip], 0.05, mat.hierro),
    foco2,
    crearArbustoLowPoly(342, 412, 1.55, crotonVerdeMat),
    crearArbustoLowPoly(342.8, 412.6, 1.15, crotonAmarilloMat),
  );
  grupo.add(luminarias);

  // =========================================================================
  // 5. 10 MESAS OSCURAS DE PICNIC (`mesas-plaza-biblioteca`)
  // =========================================================================
  const mesas = new THREE.Group();
  mesas.name = 'mesas-plaza-biblioteca';

  const coordsMesas: readonly [number, number, number][] = [
    [352, 376, 0.2],
    [362, 358, -0.15],
    [348, 352, 0.35],
    [338, 390, 0.15],
    [326, 404, -0.2],
    [324, 364, 0.1],
    [304, 344, 0.25],
    [286, 356, -0.15],
    [280, 418, 0.2],
    [300, 380, -0.1],
  ];
  for (const [mx, my, rotY] of coordsMesas) {
    mesas.add(crearMesaPicnicOscura(mx, my, rotY, mesaOscuraMat, mat.hierro));
  }
  grupo.add(mesas);

  // =========================================================================
  // 6. PALMERAS Y ARBUSTOS (`vegetacion-plaza-biblioteca`)
  // =========================================================================
  const vegetacion = new THREE.Group();
  vegetacion.name = 'vegetacion-plaza-biblioteca';

  vegetacion.add(
    crearArbolRealista(274, 372, 9.5, 'palmera', 325, matArbol),
    crearArbustoLowPoly(330, 342, 2.1, mat.copaOscura),
  );
  grupo.add(vegetacion);

  return grupo;
}
