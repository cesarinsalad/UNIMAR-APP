import * as THREE from 'three';

import type { Punto } from '../types';
import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearPiedraLowPoly,
  crearTechoDosAguasMesh,
  crearTechoUnAguaMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';
import { crearTexturaMuro25Aniversario } from './texturas';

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

function crearMesaCafetin(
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

  // Tablero en listones oscuros (Fotos 2 y 3)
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

  // Dos banquitos oscuros paralelos de listones (Fotos 2 y 3)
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

function crearTinajaBarro(x: number, y: number, yBase: number, escala: number, mat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);

  const cuerpo = new THREE.Mesh(new THREE.SphereGeometry(0.28 * escala, 8, 6), mat);
  cuerpo.scale.set(1, 1.15, 1);
  cuerpo.position.y = 0.28 * escala;
  cuerpo.castShadow = true;

  const cuello = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * escala, 0.14 * escala, 0.16 * escala, 8), mat);
  cuello.position.y = 0.6 * escala;
  cuello.castShadow = true;

  const boca = new THREE.Mesh(new THREE.CylinderGeometry(0.15 * escala, 0.11 * escala, 0.06 * escala, 8), mat);
  boca.position.y = 0.69 * escala;

  g.add(cuerpo, cuello, boca);
  return g;
}

function crearChuruataMesa(
  x: number,
  y: number,
  yBase: number,
  rotY: number,
  mats: {
    zocalo: THREE.Material;
    piedra: THREE.Material;
    poste: THREE.Material;
    madera: THREE.Material;
    paja: THREE.Material;
    pajaOscura: THREE.Material;
    pajaSombra: THREE.Material;
    tablero: THREE.Material;
    pata: THREE.Material;
  },
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, yBase, wz);
  g.rotation.y = rotY;

  const coordPostes: readonly [number, number][] = [
    [-1.35, -1.35],
    [1.35, -1.35],
    [1.35, 1.35],
    [-1.35, 1.35],
  ];
  for (const [px, pz] of coordPostes) {
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), mats.zocalo);
    pedestal.position.set(px, 0.14, pz);
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    g.add(pedestal);

    for (let i = 0; i < 3; i++) {
      const ang = (i / 3) * Math.PI * 2 + (px + pz) * 0.4;
      const piedrita = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 0), mats.piedra);
      piedrita.position.set(px + Math.cos(ang) * 0.22, 0.08, pz + Math.sin(ang) * 0.22);
      piedrita.rotation.y = ang;
      piedrita.castShadow = true;
      g.add(piedrita);
    }

    const poste = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 2.38, 6), mats.poste);
    poste.position.set(px, 1.47, pz);
    poste.castShadow = true;
    poste.receiveShadow = true;
    g.add(poste);
  }

  for (const pz of [-1.35, 1.35]) {
    const vigaX = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 0.09), mats.madera);
    vigaX.position.set(0, 2.62, pz);
    vigaX.castShadow = true;
    g.add(vigaX);
  }
  for (const px of [-1.35, 1.35]) {
    const vigaZ = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 2.8), mats.madera);
    vigaZ.position.set(px, 2.62, 0);
    vigaZ.castShadow = true;
    g.add(vigaZ);
  }

  const faldon = new THREE.Mesh(new THREE.ConeGeometry(2.55, 0.78, 8), mats.pajaOscura);
  faldon.position.y = 2.86;
  faldon.castShadow = true;
  faldon.receiveShadow = true;

  const conoPrincipal = new THREE.Mesh(new THREE.ConeGeometry(2.38, 1.35, 8), mats.paja);
  conoPrincipal.position.y = 3.36;
  conoPrincipal.rotation.y = Math.PI / 8;
  conoPrincipal.castShadow = true;
  conoPrincipal.receiveShadow = true;

  const remate = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.36, 8), mats.pajaOscura);
  remate.position.y = 4.12;
  remate.castShadow = true;

  const cieloRaso = new THREE.Mesh(new THREE.CircleGeometry(2.35, 8), mats.pajaSombra);
  cieloRaso.position.y = 2.52;
  cieloRaso.rotation.x = Math.PI / 2;
  cieloRaso.receiveShadow = true;

  g.add(faldon, conoPrincipal, remate, cieloRaso);

  const pedestalMesa = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.17, 0.74, 8), mats.zocalo);
  pedestalMesa.position.y = 0.37;
  pedestalMesa.castShadow = true;
  pedestalMesa.receiveShadow = true;

  const tablero = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.08, 8), mats.tablero);
  tablero.position.y = 0.76;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  g.add(pedestalMesa, tablero);

  for (const bz of [-0.92, 0.92]) {
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.07, 0.26), mats.tablero);
    asiento.position.set(0, 0.44, bz);
    asiento.castShadow = true;
    asiento.receiveShadow = true;
    g.add(asiento);

    for (const px of [-0.32, 0.32]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.2), mats.pata);
      pata.position.set(px, 0.21, bz);
      pata.castShadow = true;
      g.add(pata);
    }
  }

  return g;
}

/**
 * Esculpe el complejo completo del Cafetín grande, Comedor, Baños y plaza de mesas:
 * - `muro-25-aniversario`: muro conmemorativo frente al pasillo hacia el puente (Foto 4).
 * - `comedor-edificio` y `techo-comedor`: bloque oeste cerrado con ventanas al pasillo y puente.
 * - `cafetin-pabellon` y `techo-cafetin`: pabellón abierto techado con doble altura y barandas.
 * - `banos-comedor-bloque` y `techo-banos-comedor`: módulo este con accesos en ambos extremos,
 *   bebederos y cartelera en galería cubierta (Foto 1).
 * - `plaza-mesas-cafetin`: plaza de gravilla al norte con tarima verde, mesas y palmeras (Fotos 2 y 3).
 */
export function construirCafetinComedor(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'ComplejoCafetinComedor';

  const mesaOscuraMat = new THREE.MeshLambertMaterial({ color: '#24272B' });
  const pataMesaMat = new THREE.MeshLambertMaterial({ color: '#4A433B' });
  const aceroPosteMat = new THREE.MeshLambertMaterial({ color: '#1F2327' });
  const aceroInoxMat = new THREE.MeshStandardMaterial({ color: '#C6CED4', roughness: 0.35, metalness: 0.55 });
  const ceramicaBanoMat = new THREE.MeshLambertMaterial({ color: '#E2DDD1' });
  const barroMat = new THREE.MeshLambertMaterial({ color: '#A6563B' });
  const piedraOscuraMat = new THREE.MeshLambertMaterial({ color: '#6E5A43' });
  const gravillaAzulMat = new THREE.MeshLambertMaterial({ color: '#2D6FA8' });
  const tarimaVerdeMat = new THREE.MeshLambertMaterial({ color: '#4F8A63' });
  const concretoPisoMat = new THREE.MeshLambertMaterial({ color: '#DFD6C3' });
  const farolFocoMat = new THREE.MeshLambertMaterial({ color: '#FFF7D6' });
  const trinitariaMat = new THREE.MeshLambertMaterial({ color: '#C42D7A' });
  const caicoMat = new THREE.MeshLambertMaterial({ color: COLOR_CAICO });
  const arbustoRojizoMat = new THREE.MeshLambertMaterial({ color: '#6E2D38' });
  const pajaChuruataMat = new THREE.MeshLambertMaterial({ color: '#7D6340' });
  const pajaOscuraMat = new THREE.MeshLambertMaterial({ color: '#5F4A2F' });
  const pajaSombraMat = new THREE.MeshLambertMaterial({ color: '#3B2E1F' });

  // =========================================================================
  // 1. MURO Y JARDÍN FRONTAL (`288..324, 458.5..464.0`, SIN TAPAR VENTANA/PUERTA)
  // =========================================================================
  const muroGrupo = new THREE.Group();
  muroGrupo.name = 'muro-25-aniversario';

  muroGrupo.add(
    crearCajaPlanta(288, 458.5, 324, 464.0, 0, 2.15, mat.estuco),
    crearCajaPlanta(286, 450, 326, 459, 0, 0.04, mat.copaClara),
    crearCajaPlanta(291, 452, 321, 457.5, 0.04, 0.035, gravillaAzulMat),
    crearTinajaBarro(294, 454.5, 0.07, 1.0, barroMat),
    crearTinajaBarro(300, 454.5, 0.07, 0.8, barroMat),
    crearTinajaBarro(317, 454.5, 0.07, 0.95, barroMat),
    crearPiedraLowPoly(290, 454, 1.4, 0.04, 301, piedraOscuraMat),
    crearPiedraLowPoly(306, 452, 1.2, 0.04, 302, piedraOscuraMat),
    crearPiedraLowPoly(322, 455.5, 1.5, 0.04, 303, piedraOscuraMat),
    crearArbustoLowPoly(284, 454, 2.4, trinitariaMat),
  );

  const muroTex = crearTexturaMuro25Aniversario();
  const [wxM1, wzMN] = aMundo(288, 458.2);
  const [wxM2] = aMundo(324, 458.2);
  const frenteMuroMat = muroTex
    ? new THREE.MeshStandardMaterial({ color: '#FFFFFF', map: muroTex, roughness: 0.72 })
    : mat.estuco;
  const cartelMuro = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(wxM2 - wxM1), 2.12), frenteMuroMat);
  cartelMuro.rotation.y = Math.PI;
  cartelMuro.position.set((wxM1 + wxM2) / 2, 1.08, wzMN);
  muroGrupo.add(cartelMuro);
  grupo.add(muroGrupo);

  // =========================================================================
  // 2. COMEDOR CERRADO OESTE (`264..316, 466..508`, FOTO 4)
  // =========================================================================
  const hCom = 3.65;
  const comedorGrupo = new THREE.Group();
  comedorGrupo.name = 'comedor-edificio';

  const techoComedor = crearTechoDosAguasMesh(264, 466, 316, 508, hCom + 0.03, {
    eje: 'y',
    altura: 1.55,
    alero: { n: 2.0, s: 1.4, e: 0.6, o: 2.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoComedor.name = 'techo-comedor';
  registrarTechoColonial(techoComedor);
  grupo.add(techoComedor);

  // Detalles fachada norte (hastial tras Muro 25 Aniversario), este (pasaje) y sur (hacia Cafetín)
  comedorGrupo.add(
    // Pilastra oscura de cumbrera y rejilla alta de ventilación en hastial norte
    crearCajaPlanta(289.2, 465.2, 290.8, 466.4, 2.2, 2.8, mat.madera),
    crearCajaPlanta(292.5, 465.2, 296.5, 466.3, 4.05, 0.55, mat.hierro),
    // Ventanilla/barra de despacho en muro sur (y = 508) mirando directo al interior del Cafetín
    crearCajaPlanta(276, 507.4, 308, 508.6, 1.05, 1.35, mat.vidrio),
    crearCajaPlanta(275, 507.2, 309, 509.2, 0.92, 0.14, mat.madera),
  );
  agregarVentanaReja(comedorGrupo, 'N', 466, 272, 286, 1.15, 1.6, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(comedorGrupo, 'O', 264, 473, 486, 1.1, 1.65, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(comedorGrupo, 'O', 264, 491, 503, 1.1, 1.65, mat.vidrio, mat.hierro, mat.madera);
  comedorGrupo.add(crearArbustoLowPoly(261, 470, 2.4, mat.copaBrillante));
  grupo.add(comedorGrupo);

  // =========================================================================
  // 3. CAFETÍN PABELLÓN ABIERTO (`266..342, 508..558`, ÁREA REAL EN AZUL)
  // =========================================================================
  const cafetinGrupo = new THREE.Group();
  cafetinGrupo.name = 'cafetin-pabellon';

  // Acceso oeste (`510..532`) y este (`520..546`), con zócalo y barandas continuas en todo el sur
  cafetinGrupo.add(
    crearCajaPlanta(342, 522, 392, 544, 0, 0.05, concretoPisoMat),
    crearCajaPlanta(264.2, 512, 267, 532, 0, 0.18, concretoPisoMat),
    crearCajaPlanta(266, 557.2, 342, 558.5, 0, 0.42, mat.zocalo),
    crearCajaPlanta(265.5, 532, 266.8, 558.5, 0, 0.42, mat.zocalo),
    crearCajaPlanta(341.2, 508, 342.4, 520, 0, 0.42, mat.zocalo),
    crearCajaPlanta(341.2, 546, 342.4, 558.5, 0, 0.42, mat.zocalo),
  );

  // Columnas metálicas esbeltas oscuras y barandas abiertas alrededor del pabellón (Fotos 1 y 2)
  const postesPabellon: readonly [number, number][] = [
    [267, 510],
    [267, 534],
    [267, 557],
    [293, 557],
    [315, 557],
    [341.5, 557],
    [341.5, 546],
    [341.5, 520],
    [341.5, 510],
    [316, 509],
  ];
  for (const [px, py] of postesPabellon) {
    const [wxP, wzP] = aMundo(px, py);
    cafetinGrupo.add(crearBarraEntre([wxP, 0.36, wzP], [wxP, 3.08, wzP], 0.1, aceroPosteMat));
  }
  const barandasPabellon: readonly [number, number, number, number][] = [
    [267, 557, 341.5, 557],
    [267, 534, 267, 557],
    [341.5, 510, 341.5, 520],
    [341.5, 546, 341.5, 557],
  ];
  for (const [bx1, by1, bx2, by2] of barandasPabellon) {
    const [wx1, wz1] = aMundo(bx1, by1);
    const [wx2, wz2] = aMundo(bx2, by2);
    cafetinGrupo.add(crearBarraEntre([wx1, 0.96, wz1], [wx2, 0.96, wz2], 0.045, aceroPosteMat));
  }
  const vigasPabellon: readonly [number, number, number, number][] = [
    [267, 557, 341.5, 557],
    [267, 510, 267, 557],
    [341.5, 510, 341.5, 520],
    [341.5, 546, 341.5, 557],
  ];
  for (const [vx1, vy1, vx2, vy2] of vigasPabellon) {
    const [wx1, wz1] = aMundo(vx1, vy1);
    const [wx2, wz2] = aMundo(vx2, vy2);
    cafetinGrupo.add(crearBarraEntre([wx1, 3.04, wz1], [wx2, 3.04, wz2], 0.08, mat.madera));
  }

  // 6 mesas con banquitos oscuros dentro del área techada del cafetín
  for (const [mx, my] of [
    [282, 523],
    [304, 523],
    [326, 523],
    [282, 543],
    [304, 543],
    [326, 543],
  ] as const) {
    cafetinGrupo.add(crearMesaCafetin(mx, my, 0.38, 0, mesaOscuraMat, pataMesaMat));
  }

  // Cubierta colonial continua y simétrica sobre el rectángulo real `266..342, 508..558`
  const techoCafetin = new THREE.Group();
  techoCafetin.name = 'techo-cafetin';
  techoCafetin.add(
    // Techo central elevado a dos aguas con hastiales abiertos este y oeste (Foto 2)
    crearTechoDosAguasMesh(266, 518, 342, 548, 3.85, {
      eje: 'x',
      altura: 1.45,
      alero: { n: 1.6, s: 1.6, e: 2.2, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
      abierto: true,
    }),
    // Faldones inferiores de teja cubriendo todo el frente norte (`508..519`) y sur (`547..558`) sin huecos
    crearTechoUnAguaMesh(266, 508, 342, 519, 3.05, 'N', {
      altura: 0.8,
      alero: { n: 0.8, s: 0.4, e: 2.2, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
    crearTechoUnAguaMesh(266, 547, 342, 558, 3.05, 'S', {
      altura: 0.8,
      alero: { n: 0.4, s: 2.0, e: 2.2, o: 2.2 },
      materialTecho: mat.tejaHito,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );
  // Armadura visible en los dos hastiales abiertos (x = 266 y x = 342)
  for (const pxCercha of [266, 342]) {
    const [wxC, wzCN] = aMundo(pxCercha, 518);
    const [, wzCS] = aMundo(pxCercha, 548);
    const wzMid = (wzCN + wzCS) / 2;
    techoCafetin.add(
      crearBarraEntre([wxC, 3.85, wzCN], [wxC, 3.85, wzCS], 0.09, mat.madera),
      crearBarraEntre([wxC, 3.85, wzMid], [wxC, 5.3, wzMid], 0.09, mat.madera),
      crearBarraEntre([wxC, 3.85, wzCN], [wxC, 5.3, wzMid], 0.08, mat.madera),
      crearBarraEntre([wxC, 3.85, wzCS], [wxC, 5.3, wzMid], 0.08, mat.madera),
    );
  }
  registrarTechoColonial(techoCafetin);
  grupo.add(techoCafetin);

  // Farol colonial con pedestal azul en la esquina sureste del Cafetín (sin arbusto que estorbe el paso)
  cafetinGrupo.add(crearCajaPlanta(343, 557, 346, 560, 0, 0.42, mat.zocalo));
  const [wxFar, wzFar] = aMundo(344.5, 558.5);
  cafetinGrupo.add(
    crearBarraEntre([wxFar, 0.42, wzFar], [wxFar, 3.3, wzFar], 0.075, aceroPosteMat, true),
    crearBarraEntre([wxFar, 3.28, wzFar], [wxFar, 3.42, wzFar + 0.32], 0.04, aceroPosteMat),
  );
  const lamp = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 7), farolFocoMat);
  lamp.position.set(wxFar, 3.32, wzFar + 0.32);
  cafetinGrupo.add(lamp);
  grupo.add(cafetinGrupo);

  // =========================================================================
  // 4. MÓDULO DE BAÑOS, BEBEDEROS Y CARTELERA (`318..344, 466..508`, SIN VOLADO)
  // =========================================================================
  const hBano = 3.55;
  const banosGrupo = new THREE.Group();
  banosGrupo.name = 'banos-comedor-bloque';

  const techoBanos = crearTechoDosAguasMesh(318, 466, 344, 508, hBano + 0.03, {
    eje: 'y',
    altura: 1.3,
    alero: { n: 1.2, s: 1.2, e: 1.4, o: 0.6 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: false,
  });
  techoBanos.name = 'techo-banos-comedor';
  registrarTechoColonial(techoBanos);
  grupo.add(techoBanos);

  // Puerta en cada lado del bloque (norte y sur), pilastras de hastial y ventanas altas
  banosGrupo.add(
    crearCajaPlanta(326, 465.4, 333, 466.5, 0.05, 2.35, mat.madera),
    crearCajaPlanta(326, 507.4, 333, 508.5, 0.05, 2.35, mat.madera),
    crearCajaPlanta(332.4, 507.2, 333.8, 508.5, 2.35, 2.45, mat.madera),
    crearCajaPlanta(332.4, 465.4, 333.8, 466.6, 2.35, 2.45, mat.madera),
  );
  agregarVentanaReja(banosGrupo, 'N', 466, 320, 324, 2.0, 0.8, mat.vidrio, mat.hierro, mat.madera);
  agregarVentanaReja(banosGrupo, 'S', 508, 320, 324, 2.0, 0.8, mat.vidrio, mat.hierro, mat.madera);

  const corchoMat = new THREE.MeshLambertMaterial({ color: '#B88B58' });
  const senalBlancaMat = new THREE.MeshLambertMaterial({ color: '#F5F5F0' });
  const senalRojaMat = new THREE.MeshLambertMaterial({ color: '#C82828' });

  // Entre ambos baños (pared este x = 344): cerámica clara + 2 bebederos + carteleras y señalética
  banosGrupo.add(
    crearCajaPlanta(343.8, 474, 344.4, 501, 0.35, 1.55, ceramicaBanoMat),
    // Bebedero 1 y Bebedero 2
    crearCajaPlanta(344.2, 476, 346.6, 480, 0.05, 0.92, aceroInoxMat),
    crearCajaPlanta(344.2, 482, 346.6, 486, 0.05, 0.92, aceroInoxMat),
    crearCajaPlanta(345.0, 477.4, 346.0, 478.6, 0.96, 0.16, mat.hierro),
    crearCajaPlanta(345.0, 483.4, 346.0, 484.6, 0.96, 0.16, mat.hierro),
    // Cartelera de corcho con marco de madera
    crearCajaPlanta(343.9, 467.5, 344.7, 473.5, 1.25, 1.05, mat.madera),
    crearCajaPlanta(344.1, 468.0, 344.85, 473.0, 1.33, 0.89, corchoMat),
    // Cartelera informativa acristalada
    crearCajaPlanta(343.9, 489, 344.7, 500, 1.25, 1.05, mat.madera),
    crearCajaPlanta(344.1, 489.8, 344.85, 499.2, 1.33, 0.89, mat.vidrio),
    // Señal blanca y roja "No Fumar"
    crearCajaPlanta(344.0, 501.5, 344.7, 503.2, 1.85, 0.37, senalBlancaMat),
    crearCajaPlanta(344.1, 501.9, 344.8, 502.8, 1.93, 0.21, senalRojaMat),
  );
  grupo.add(banosGrupo);

  // =========================================================================
  // 5. ÁREA EXTERIOR DE MESAS SOBRE GRAVILLA Y TARIMA (`240..350, 514..696`, FOTOS 1-4)
  // =========================================================================
  const plazaMesasGrupo = new THREE.Group();
  plazaMesasGrupo.name = 'plaza-mesas-cafetin';

  const gravillaPlazaMat = new THREE.MeshStandardMaterial({ color: COLOR_GRAVILLA, roughness: 0.9 });
  const contornoGravilla: readonly Punto[] = [
    [242, 514],
    [254, 514],
    [260, 562],
    [350, 576],
    [350, 614],
    [335, 624],
    [335, 696],
    [294, 696],
    [272, 636],
    [250, 578],
    [240, 550],
  ];
  plazaMesasGrupo.add(
    crearExtrusionPoligono(contornoGravilla, 0, 0.04, gravillaPlazaMat),
    // Tarima verde baja de concreto frente al costado sur del Cafetín (Fotos 2 y 3)
    crearCajaPlanta(320, 580, 346, 606, 0.04, 0.28, tarimaVerdeMat),
  );

  // 12 juegos de mesa con banquitos oscuros distribuidos dentro de la zona azul
  const mesasPlaza: readonly [number, number, number][] = [
    [270, 588, 0.12],
    [294, 592, -0.15],
    [306, 610, 0.18],
    [278, 612, -0.08],
    [292, 632, 0.1],
    [318, 634, -0.18],
    [288, 654, 0.14],
    [316, 656, -0.1],
    [302, 676, 0.08],
    [324, 680, -0.16],
    [250, 530, Math.PI / 2],
    [253, 550, Math.PI / 2],
  ];
  for (const [mx, my, rot] of mesasPlaza) {
    plazaMesasGrupo.add(crearMesaCafetin(mx, my, 0.04, rot, mesaOscuraMat, pataMesaMat));
  }

  // Palmeras y árboles de sombra dentro del área exterior del cafetín
  plazaMesasGrupo.add(
    crearArbolRealista(282, 598, 10, 'palmera', 95, mat),
    crearArbolRealista(324, 616, 10, 'palmera', 96, mat),
    crearArbolRealista(300, 644, 10, 'palmera', 97, mat),
    crearArbolRealista(280, 624, 10, 'palmera', 98, mat),
    crearArbolRealista(312, 668, 10, 'palmera', 99, mat),
    crearArbolRealista(262, 582, 11, 'frondoso', 100, mat),
    crearArbolRealista(288, 674, 11, 'frondoso', 101, mat),
  );
  // =========================================================================
  // 6. JARDÍN DISTRIBUIDOR DE CAMINOS AL FRENTE ESTE DEL CAFETÍN (FOTO 1 IZQ.)
  // =========================================================================
  const jardinDistribuidorGrupo = new THREE.Group();
  jardinDistribuidorGrupo.name = 'jardin-distribuidor-cafetin';

  jardinDistribuidorGrupo.add(
    crearExtrusionPoligono(
      [
        [342, 543],
        [357, 543],
        [353, 550],
        [357, 561.5],
        [346, 561.5],
        [342, 555],
      ],
      0,
      0.05,
      concretoPisoMat,
    ),
    crearExtrusionPoligono(
      [
        [375, 543],
        [392, 543],
        [392, 561.5],
        [373, 561.5],
        [377, 553],
      ],
      0,
      0.05,
      concretoPisoMat,
    ),
    // Franjas transversales de ladrillo/caico sobre las aceras de acceso
    crearCajaPlanta(345.0, 524, 346.2, 542, 0.05, 0.008, caicoMat),
    crearCajaPlanta(350.0, 524, 351.2, 542, 0.05, 0.008, caicoMat),
    crearCajaPlanta(348.5, 546, 350.0, 559, 0.05, 0.008, caicoMat),
    crearCajaPlanta(381.0, 545, 382.2, 560, 0.05, 0.008, caicoMat),
    // Isla ajardinada redondeada con borde de grama y cama interior de gravilla
    crearExtrusionPoligono(
      [
        [354.5, 549.5],
        [357.5, 545],
        [364, 544],
        [371.5, 545.5],
        [375.5, 550.5],
        [374.5, 557],
        [369, 560],
        [360, 560],
        [355, 556],
      ],
      0,
      0.06,
      mat.copaClara,
    ),
    crearExtrusionPoligono(
      [
        [357, 550],
        [359.5, 546.8],
        [364.5, 546],
        [370, 547.2],
        [373, 551],
        [372, 555.5],
        [368, 558],
        [361.5, 558],
        [357.5, 554.5],
      ],
      0.06,
      0.025,
      gravillaPlazaMat,
    ),
    crearPiedraLowPoly(358, 555.5, 0.9, 0.06, 311, piedraOscuraMat),
    crearPiedraLowPoly(362, 558, 1.0, 0.06, 312, piedraOscuraMat),
    crearPiedraLowPoly(368.5, 557.8, 0.9, 0.06, 313, piedraOscuraMat),
    crearPiedraLowPoly(372.8, 553, 1.0, 0.06, 314, piedraOscuraMat),
    crearPiedraLowPoly(371, 547.2, 0.85, 0.06, 315, piedraOscuraMat),
    crearPiedraLowPoly(360, 546.8, 0.9, 0.06, 316, piedraOscuraMat),
    crearArbolRealista(362.5, 552.5, 7.5, 'palmera', 110, mat),
    crearArbolRealista(366, 551, 8, 'palmera', 111, mat),
    crearArbolRealista(364.5, 548.5, 7.5, 'palmera', 112, mat),
    crearArbustoLowPoly(368.5, 549.5, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(362, 547.5, 1.8, arbustoRojizoMat),
    crearArbustoLowPoly(371, 555, 1.5, mat.copaClara),
    crearCajaPlanta(374.5, 558, 376.5, 560, 0, 0.42, mat.zocalo),
  );
  const [wxFarJ, wzFarJ] = aMundo(375.5, 559);
  const lampJardin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.13, 7), farolFocoMat);
  lampJardin.position.set(wxFarJ, 3.22, wzFarJ + 0.28);
  jardinDistribuidorGrupo.add(
    crearBarraEntre([wxFarJ, 0.42, wzFarJ], [wxFarJ, 3.25, wzFarJ], 0.065, aceroPosteMat, true),
    crearBarraEntre([wxFarJ, 3.22, wzFarJ], [wxFarJ, 3.34, wzFarJ + 0.28], 0.035, aceroPosteMat),
    lampJardin,
  );

  // =========================================================================
  // 7. DOS CHURUATAS CON MESAS PEQUEÑAS FRENTE AL CAFETÍN (FOTO 1 DER.)
  // =========================================================================
  const churuatasGrupo = new THREE.Group();
  churuatasGrupo.name = 'churuatas-cafetin';

  churuatasGrupo.add(
    crearExtrusionPoligono(
      [
        [354, 580],
        [357, 577.5],
        [394, 577.5],
        [397, 580],
        [397, 609.5],
        [394, 612],
        [357, 612],
        [354, 609.5],
      ],
      0,
      0.045,
      gravillaPlazaMat,
    ),
    crearChuruataMesa(365, 594, 0.045, 0.08, {
      zocalo: mat.zocalo,
      piedra: piedraOscuraMat,
      poste: aceroPosteMat,
      madera: mat.madera,
      paja: pajaChuruataMat,
      pajaOscura: pajaOscuraMat,
      pajaSombra: pajaSombraMat,
      tablero: mesaOscuraMat,
      pata: pataMesaMat,
    }),
    crearChuruataMesa(386, 596, 0.045, -0.1, {
      zocalo: mat.zocalo,
      piedra: piedraOscuraMat,
      poste: aceroPosteMat,
      madera: mat.madera,
      paja: pajaChuruataMat,
      pajaOscura: pajaOscuraMat,
      pajaSombra: pajaSombraMat,
      tablero: mesaOscuraMat,
      pata: pataMesaMat,
    }),
    crearArbustoLowPoly(375.5, 581, 2.2, mat.copaBrillante),
    crearArbustoLowPoly(357, 608, 2.0, mat.copaClara),
    crearArbustoLowPoly(394, 607, 2.2, mat.copaOscura),
  );

  grupo.add(
    plazaMesasGrupo,
    jardinDistribuidorGrupo,
    churuatasGrupo,
  );

  return grupo;
}
