import * as THREE from 'three';

import {
  COLOR_AMARILLO_VIAL,
  COLOR_ASFALTO,
  COLOR_CAICO,
  COLOR_GRAVILLA,
  COLOR_LOSA_OSCURA,
  COLOR_LOSA_ROJA,
  COLOR_PARAPETO,
  COLOR_PUNTO_ENCUENTRO,
  METROS_POR_PISO,
  aMundo,
} from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBandera,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearMuroConTeja,
  crearMuroRejaEnX,
  crearPortonHierro,
  crearQuad3D,
  crearTechoCuatroAguasMesh,
  crearTechoDosAguasMesh,
  crearTechoPlanoMesh,
  crearTechoUnAguaMesh,
  crearTriangulo3D,
  crearVehiculo,
} from './primitivas';
import {
  crearTexturaCruceEntrada,
  crearTexturaLetreroMuro,
  crearTexturaPortonEscudo,
} from './texturas';

export interface MaterialesSector1 {
  estuco: THREE.MeshStandardMaterial;
  zocalo: THREE.MeshStandardMaterial;
  tejaHito: THREE.MeshStandardMaterial;
  tejaCumbrera: THREE.MeshStandardMaterial;
  tejaSec: THREE.MeshStandardMaterial;
  madera: THREE.MeshStandardMaterial;
  hierro: THREE.MeshStandardMaterial;
  vidrio: THREE.MeshStandardMaterial;
  tronco: THREE.MeshStandardMaterial;
  copaOscura: THREE.MeshStandardMaterial;
  copaClara: THREE.MeshStandardMaterial;
  copaBrillante: THREE.MeshStandardMaterial;
  copaFlor: THREE.MeshStandardMaterial;
  palma: THREE.MeshStandardMaterial;
  llanta: THREE.MeshStandardMaterial;
}

/**
 * Construye el Sector 1 en estilo diorama low-poly cálido y detallado:
 * - Entrada Principal monumental con cerchas abiertas, farol cálido y portón negro abierto
 * - Muro perimetral continuo con reja en X frente a la parada BUS
 * - Muro inclinado "ALMA MATER DEL CARIBE" y portón con escudo UNIMAR
 * - Av. Concepción Mariño con isleta triangular rayada, isleta amarilla con árbol, flechas y BUS
 * - Seguridad, Caja (galería + caico + arbustos + 4 astas con banderines + flamboyán + punto encuentro),
 *   Administración, Contabilidad, Postgrado/Simarca, CEU, Servicios Generales + torre y Estac. Profesores
 */
export function construirSector1(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'sector-1';

  const cruceTex = crearTexturaCruceEntrada();
  const letreroTex = crearTexturaLetreroMuro('ALMA MATER DEL CARIBE');
  const escudoTex = crearTexturaPortonEscudo();

  const asfaltoMat = new THREE.MeshStandardMaterial({
    color: COLOR_ASFALTO,
    roughness: 0.85,
    flatShading: true,
  });
  const gravillaMat = new THREE.MeshStandardMaterial({
    color: COLOR_GRAVILLA,
    roughness: 0.88,
  });
  const losaOscuraMat = new THREE.MeshStandardMaterial({
    color: COLOR_LOSA_OSCURA,
    roughness: 0.78,
  });
  const losaRojaMat = new THREE.MeshStandardMaterial({
    color: COLOR_LOSA_ROJA,
    roughness: 0.76,
  });
  const caicoMat = new THREE.MeshStandardMaterial({
    color: COLOR_CAICO,
    roughness: 0.8,
  });
  const parapetoMat = new THREE.MeshStandardMaterial({
    color: COLOR_PARAPETO,
    roughness: 0.75,
  });
  const equipoACMat = new THREE.MeshStandardMaterial({
    color: '#E6ECF2',
    roughness: 0.55,
    metalness: 0.12,
  });
  const amarilloVialMat = new THREE.MeshStandardMaterial({
    color: COLOR_AMARILLO_VIAL,
    roughness: 0.65,
  });
  const concretoMat = new THREE.MeshStandardMaterial({
    color: '#F4EFE4',
    roughness: 0.82,
  });

  // ── 1. Vialidad Av. Concepción Mariño, gravilla y superficies ─────────
  grupo.add(
    crearCajaPlanta(932, -10, 1008, 756, -0.02, 0.04, asfaltoMat),
    crearCajaPlanta(882, 344, 932, 414, -0.015, 0.04, asfaltoMat),
    crearCajaPlanta(922, 266, 934, 334, -0.015, 0.04, asfaltoMat),
    crearCajaPlanta(926.5, 424, 934, 514, -0.015, 0.04, asfaltoMat),
    crearCajaPlanta(920, -10, 932, 266, 0, 0.14, concretoMat),
    crearCajaPlanta(920, 334, 932, 348, 0, 0.14, concretoMat),
    crearCajaPlanta(919.5, 424, 926.5, 514, 0, 0.14, concretoMat),
    crearCajaPlanta(918, 412, 932, 424, 0, 0.14, concretoMat),
    crearCajaPlanta(920, 514, 932, 756, 0, 0.14, concretoMat),
    crearCajaPlanta(712, 294, 896, 560, 0, 0.03, gravillaMat),
    crearCajaPlanta(684, 274, 892, 294, 0, 0.05, concretoMat),
    crearCajaPlanta(712, 292.5, 890, 294.2, 0.01, 0.05, caicoMat),
  );

  for (let x = 720; x <= 884; x += 26) {
    grupo.add(crearCajaPlanta(x, 276, x + 1.4, 293.5, 0.01, 0.05, caicoMat));
  }

  if (cruceTex) {
    const [cx1, cz1] = aMundo(888, 264);
    const [cx2, cz2] = aMundo(980, 516);
    const decal = new THREE.Mesh(
      new THREE.PlaneGeometry(cx2 - cx1, cz2 - cz1),
      new THREE.MeshStandardMaterial({
        map: cruceTex,
        transparent: true,
        roughness: 0.8,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }),
    );
    decal.rotation.x = -Math.PI / 2;
    decal.position.set((cx1 + cx2) / 2, 0.045, (cz1 + cz2) / 2);
    decal.receiveShadow = true;
    grupo.add(decal);
  }

  const azulPuestoMat = new THREE.MeshStandardMaterial({ color: '#2F7FE0', roughness: 0.7 });
  const rojoEncuentroMat = new THREE.MeshStandardMaterial({ color: COLOR_PUNTO_ENCUENTRO, roughness: 0.72 });
  const blancoMarcaMat = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.7 });
  grupo.add(
    crearCajaPlanta(716, 356, 742, 376, 0.04, 0.03, azulPuestoMat),
    crearCajaPlanta(716, 392, 742, 412, 0.04, 0.03, azulPuestoMat),
    crearCajaPlanta(704, 378, 744, 390, 0.04, 0.035, concretoMat),
    crearCajaPlanta(852, 298, 876, 320, 0.04, 0.03, rojoEncuentroMat),
    crearCajaPlanta(862, 303, 866, 315, 0.05, 0.035, blancoMarcaMat),
    crearCajaPlanta(858, 307, 870, 311, 0.05, 0.035, blancoMarcaMat),
  );
  for (const y of [348, 384, 420, 456, 492, 528]) {
    grupo.add(crearCajaPlanta(750, y - 0.5, 866, y + 0.5, 0.038, 0.02, blancoMarcaMat));
  }
  grupo.add(crearCajaPlanta(807.5, 344, 808.5, 536, 0.038, 0.02, blancoMarcaMat));

  // Isleta redondeada amarilla 3D con el árbol de la entrada
  const islaPts: readonly [number, number][] = [
    [932, 398],
    [942, 398],
    [946, 404],
    [946, 416],
    [942, 422],
    [932, 422],
    [928, 416],
    [928, 404],
  ];
  const tierraIslaMat = new THREE.MeshStandardMaterial({ color: '#8A6748', roughness: 0.9 });
  grupo.add(
    crearExtrusionPoligono(islaPts, 0, 0.42, amarilloVialMat),
    crearCajaPlanta(931, 401, 943, 419, 0.36, 0.12, tierraIslaMat),
  );

  // ── 2. Portal Monumental de Entrada Principal + Portón Negro Abierto ──
  const pilaresPortal: readonly [number, number][] = [
    [884, 350],
    [884, 400],
    [917, 350],
    [917, 400],
  ];
  for (const [px, py] of pilaresPortal) {
    grupo.add(
      crearCajaPlanta(px, py, px + 4.5, py + 4.5, 0, 0.95, mat.zocalo),
      crearCajaPlanta(px + 0.5, py + 0.5, px + 4.0, py + 4.0, 0.95, 3.65, mat.madera),
    );
  }
  const techoPortal = crearTechoDosAguasMesh(883, 349, 922, 405, 4.55, {
    eje: 'x',
    altura: 3.35,
    alero: { n: 1.8, s: 1.8, e: 1.8, o: 1.8 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: true,
  });
  grupo.add(techoPortal);

  // Dos hojas del portón principal abiertas hacia adentro
  grupo.add(
    crearPortonHierro(917, 354, 16, 2.55, Math.PI * 0.62, mat.hierro),
    crearPortonHierro(917, 400, 16, 2.55, -Math.PI * 0.62, mat.hierro),
  );

  const rojoTalanqueraMat = new THREE.MeshStandardMaterial({ color: '#E0433E', roughness: 0.55 });
  grupo.add(
    crearCajaPlanta(888, 375, 920, 379, 0, 0.38, amarilloVialMat),
    crearCajaPlanta(902, 376, 905, 378, 0.38, 1.25, amarilloVialMat),
    crearCajaPlanta(903, 355, 904.5, 376, 0.95, 0.16, blancoMarcaMat),
    crearCajaPlanta(903, 361, 904.6, 366, 0.95, 0.17, rojoTalanqueraMat),
    crearCajaPlanta(903, 378, 904.5, 399, 0.95, 0.16, blancoMarcaMat),
    crearCajaPlanta(903, 386, 904.6, 391, 0.95, 0.17, rojoTalanqueraMat),
  );

  const pilaresSur: readonly [number, number][] = [
    [892, 421],
    [915, 421],
  ];
  for (const [px, py] of pilaresSur) {
    grupo.add(
      crearCajaPlanta(px, py, px + 3, py + 3, 0, 0.9, mat.zocalo),
      crearCajaPlanta(px + 0.4, py + 0.4, px + 2.6, py + 2.6, 0.9, 2.25, mat.madera),
    );
  }
  grupo.add(
    crearCajaPlanta(894, 412, 916, 416, 0, 1.0, mat.zocalo),
    crearCajaPlanta(894, 412, 916, 416, 1.0, 2.15, mat.estuco),
    crearTechoUnAguaMesh(891, 405, 920, 426, 3.1, 'S', {
      altura: 1.2,
      alero: { n: 0, s: 1.2, e: 1.2, o: 1.2 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
      cerrado: false,
    }),
    crearCajaPlanta(892, 334, 916, 350, 0, 1.05, mat.zocalo),
    crearCajaPlanta(892, 334, 916, 350, 1.05, 1.9, mat.estuco),
    crearCajaPlanta(896, 333.2, 910, 334.4, 1.35, 1.1, mat.vidrio),
    crearTechoUnAguaMesh(892, 334, 916, 350, 2.95, 'N', {
      altura: 1.05,
      alero: { n: 0.2, s: 0, e: 1.0, o: 1.0 },
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    }),
  );

  // ── 3. Muro Perimetral Completo ──────────────────────────────────────
  grupo.add(
    crearMuroRejaEnX(
      [
        [918, 348],
        [922, 332],
        [924, 306],
        [922, 268],
        [921, 200],
        [920, 52],
      ],
      {
        materialZocalo: mat.zocalo,
        materialMuro: mat.estuco,
        materialReja: mat.hierro,
      },
    ),
    crearCajaPlanta(906, 186, 920, 200, 0, 0.55, mat.zocalo),
    crearCajaPlanta(906, 186, 920, 200, 0.55, 2.1, mat.estuco),
    crearTechoCuatroAguasMesh(906, 186, 920, 200, 2.65, {
      altura: 1.25,
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialMadera: mat.madera,
    }),
    crearMuroConTeja(919.5, 426, 919.5, 464, {
      materialZocalo: mat.zocalo,
      materialMuro: mat.estuco,
      materialTeja: mat.tejaHito,
      materialMadera: mat.madera,
      alturaMuro: 2.35,
      voladizoCalle: 1.5,
      banca: true,
    }),
    crearMuroConTeja(919.5, 464, 919.5, 512, {
      materialZocalo: mat.zocalo,
      materialMuro: letreroTex
        ? new THREE.MeshStandardMaterial({ map: letreroTex, roughness: 0.8 })
        : mat.estuco,
      materialTeja: mat.tejaHito,
      materialMadera: mat.madera,
      alturaMuro: 2.35,
      voladizoCalle: 1.5,
      banca: true,
    }),
  );

  // Portón secundario alineado recto al ras de la fachada este de CEU
  {
    const [wx1, wz1] = aMundo(919.5, 512);
    const [wx2, wz2] = aMundo(919.5, 534);
    const len = Math.hypot(wx2 - wx1, wz2 - wz1);
    const portonSecMat = escudoTex
      ? new THREE.MeshStandardMaterial({ map: escudoTex, roughness: 0.6 })
      : mat.hierro;
    const portonSec = new THREE.Mesh(new THREE.BoxGeometry(len, 2.55, 0.45), portonSecMat);
    portonSec.position.set((wx1 + wx2) / 2, 1.275, (wz1 + wz2) / 2);
    portonSec.rotation.y = -Math.atan2(wz2 - wz1, wx2 - wx1);
    portonSec.castShadow = true;
    portonSec.receiveShadow = true;
    grupo.add(portonSec);
  }

  // ── 4. Minibús Blanco en zona BUS + Sedán Gris ───────────────────────
  grupo.add(
    crearVehiculo(950, 282, 0, '#FFFFFF', 'bus', {
      vidrio: mat.vidrio,
      llanta: mat.llanta,
      zocaloAzul: mat.zocalo,
    }),
    crearVehiculo(931, 486, Math.PI / 2, '#9BA6B2', 'auto', {
      vidrio: mat.vidrio,
      llanta: mat.llanta,
      zocaloAzul: mat.zocalo,
    }),
  );

  // ── 5. Cubiertas low-poly y detalles de los edificios del Sector 1 ───
  const h1 = METROS_POR_PISO;

  const techoPostgrado = crearTechoDosAguasMesh(703, 50, 888, 102, h1, {
    eje: 'x',
    altura: 2.2,
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoPostgrado);
  grupo.add(
    techoPostgrado,
    crearCajaPlanta(887.8, 62, 889.0, 90, 1.3, 1.5, mat.vidrio),
    crearCajaPlanta(722, 101.8, 774, 103.0, 1.3, 1.5, mat.vidrio),
    crearCajaPlanta(814, 101.8, 868, 103.0, 1.3, 1.5, mat.vidrio),
  );

  const techoContabilidad = crearTechoDosAguasMesh(703, 106, 805, 186, h1, {
    eje: 'x',
    altura: 2.2,
    alero: { n: 1.2, s: 1.4, e: 0, o: 1.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoContabilidad);
  grupo.add(
    techoContabilidad,
    crearCajaPlanta(724, 185.8, 782, 187.0, 1.3, 1.5, mat.vidrio),
  );

  // Administración: losa gris norte + losa roja en L + ala frontal de teja y galerías abiertas
  const techoAdminGris = crearTechoPlanoMesh(805, 106, 888, 186, h1, {
    materialLosa: losaOscuraMat,
    materialParapeto: parapetoMat,
    materialEquipo: equipoACMat,
    materialRejilla: mat.vidrio,
    equiposAC: [
      [828, 128, 8, 7, 0.85],
      [860, 128, 6, 6, 0.75],
      [834, 160, 7, 6, 0.75],
      [866, 162, 5, 5, 0.7],
    ],
  });
  registrarTechoColonial(techoAdminGris);

  const losaRojaAdmin = new THREE.Group();
  const losaRojaMesh = crearExtrusionPoligono(
    [
      [834.4, 186],
      [887.6, 186],
      [887.6, 223.6],
      [851.6, 223.6],
      [851.6, 271.6],
      [834.4, 271.6],
    ],
    h1 - 0.05,
    0.22,
    losaRojaMat,
  );
  losaRojaMesh.name = 'techo-losa-roja-admin';
  losaRojaAdmin.add(
    losaRojaMesh,
    crearCajaPlanta(886, 186, 888, 224, h1 - 0.05, 0.72, parapetoMat),
    crearCajaPlanta(852, 222, 886, 224, h1 - 0.05, 0.72, parapetoMat),
    crearCajaPlanta(850, 224, 852, 272, h1 - 0.05, 0.72, parapetoMat),
    crearCajaPlanta(834, 270, 850, 272, h1 - 0.05, 0.72, parapetoMat),
    crearCajaPlanta(834, 186, 836, 270, h1 - 0.05, 0.72, parapetoMat),
  );
  for (const [cx, cy, w, d, h] of [
    [843, 210, 5, 5, 0.75],
    [843, 244, 5, 5, 0.75],
    [870, 205, 6, 5, 0.8],
  ] as const) {
    losaRojaAdmin.add(
      crearCajaPlanta(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2, h1 + 0.16, h, equipoACMat),
      crearCajaPlanta(
        cx - w * 0.34,
        cy - d * 0.34,
        cx + w * 0.34,
        cy + d * 0.34,
        h1 + 0.16 + h,
        0.08,
        mat.vidrio,
      ),
    );
  }
  registrarTechoColonial(losaRojaAdmin);

  const techoAdminFrente = crearTechoDosAguasMesh(852, 224, 888, 272, h1, {
    eje: 'y',
    altura: 2.0,
    alero: { n: 0, s: 1.4, e: 0.8, o: 0 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: true,
  });
  registrarTechoColonial(techoAdminFrente);

  grupo.add(
    techoAdminGris,
    losaRojaAdmin,
    techoAdminFrente,
    // Piso transitable del corredor este de Administración y galería sur unificada con Caja
    crearCajaPlanta(881, 106, 888, 252, 0, 0.12, concretoMat),
    crearCajaPlanta(768, 251, 888, 275, 0, 0.12, caicoMat),
    // Murete azul UNIMAR tramo sur Administración + vigas dintel continuas
    crearCajaPlanta(834, 271.5, 850, 273.5, 0, 0.85, mat.zocalo),
    crearCajaPlanta(834, 270.8, 888, 272.8, 3.85, 0.3, mat.madera),
    crearCajaPlanta(885.5, 107, 887.5, 271, 3.85, 0.3, mat.madera),
    // Puertas y ventanales retranqueados de Administración (muro este x = 882 y muro sur y = 252)
    crearCajaPlanta(881.5, 116, 882.6, 140, 1.35, 1.85, mat.vidrio),
    crearCajaPlanta(881.5, 146, 882.6, 166, 1.35, 1.85, mat.vidrio),
    crearCajaPlanta(881.5, 194, 882.6, 216, 1.35, 1.85, mat.vidrio),
    crearCajaPlanta(881.5, 228, 882.6, 244, 1.35, 1.85, mat.vidrio),
    crearCajaPlanta(836, 251.6, 848, 252.6, 1.3, 1.8, mat.vidrio),
    crearCajaPlanta(860, 251.6, 868, 252.6, 0.12, 2.75, mat.vidrio),
    crearCajaPlanta(871, 251.6, 880, 252.6, 1.3, 1.8, mat.vidrio),
  );
  for (const cx of [846, 855, 871, 886]) {
    grupo.add(
      crearCajaPlanta(cx - 1.2, 270.6, cx + 1.2, 273.0, 0, 0.9, mat.zocalo),
      crearCajaPlanta(cx - 0.85, 270.9, cx + 0.85, 272.7, 0.9, 3.0, mat.madera),
    );
  }
  for (const cy of [112, 136, 160, 184, 208, 232, 252]) {
    grupo.add(
      crearCajaPlanta(885.3, cy - 1.2, 887.7, cy + 1.2, 0, 0.9, mat.zocalo),
      crearCajaPlanta(885.6, cy - 0.85, 887.4, cy + 0.85, 0.9, 3.0, mat.madera),
    );
  }

  // Caja: galería abierta bajo techo colonial con piso de caico, acceso peatonal oeste y muro retranqueado
  const techoCaja = crearTechoDosAguasMesh(768, 191, 834, 272, h1, {
    eje: 'x',
    altura: 2.35,
    alero: { n: 1.2, s: 3.2, e: 0, o: 1.2 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoCaja);
  grupo.add(
    techoCaja,
    // Murete azul UNIMAR en borde sur (con acceso abierto al oeste x = 770..788)
    crearCajaPlanta(788, 271.5, 834, 273.5, 0, 0.85, mat.zocalo),
    // Viga dintel superior de la galería de Caja
    crearCajaPlanta(771, 271, 834, 273, 3.85, 0.3, mat.madera),
    // Puerta, cartelera y ventanilla en el muro retranqueado (y = 256)
    crearCajaPlanta(776, 255.6, 784, 256.6, 0.12, 2.75, mat.vidrio),
    crearCajaPlanta(794, 255.8, 804, 256.6, 1.5, 1.1, amarilloVialMat),
    crearCajaPlanta(812, 255.6, 824, 256.6, 1.3, 1.8, mat.vidrio),
  );
  for (const cx of [774, 792, 810, 828]) {
    grupo.add(
      crearCajaPlanta(cx - 1.3, 270.8, cx + 1.3, 273.4, 0, 0.95, mat.zocalo),
      crearCajaPlanta(cx - 0.9, 271.1, cx + 0.9, 273.0, 0.95, 2.95, mat.madera),
    );
  }
  // Arbustos low-poly bordeando la jardinera frontal de Caja y el jardín este
  for (const [ax, ay] of [
    [779, 276],
    [801, 276],
    [821, 276],
    [900, 246],
    [906, 224],
    [904, 208],
  ] as const) {
    grupo.add(crearArbustoLowPoly(ax, ay, 2.4, mat.copaBrillante));
  }

  // Seguridad: pabellón en la franja sureste frente al acceso con galería abierta al oeste
  const techoSeguridad = crearTechoDosAguasMesh(892, 260, 918, 334, h1, {
    eje: 'y',
    altura: 1.95,
    alero: { n: 1.2, s: 0.8, e: 0.8, o: 1.4 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
    abierto: true,
  });
  registrarTechoColonial(techoSeguridad);
  grupo.add(
    techoSeguridad,
    crearCajaPlanta(890, 260, 903, 334, 0, 0.12, caicoMat),
    crearCajaPlanta(892.3, 300, 893.8, 332, 0, 0.85, mat.zocalo),
    crearCajaPlanta(892.2, 261, 894.0, 333, 3.85, 0.3, mat.madera),
    crearCajaPlanta(901.5, 274, 902.5, 284, 0.12, 2.7, mat.vidrio),
    crearCajaPlanta(901.5, 290, 902.5, 306, 1.3, 1.7, mat.vidrio),
    crearCajaPlanta(901.5, 312, 902.5, 326, 1.3, 1.7, mat.vidrio),
  );
  for (const cy of [264, 282, 300, 318, 332]) {
    grupo.add(
      crearCajaPlanta(891.9, cy - 1.2, 894.3, cy + 1.2, 0, 0.9, mat.zocalo),
      crearCajaPlanta(892.2, cy - 0.85, 894.0, cy + 0.85, 0.9, 3.0, mat.madera),
    );
  }

  // CEU + Servicios Generales: cubierta continua en L con inglete hermético a 45°
  {
    const techoL = new THREE.Group();
    const yBase = h1 + 0.02;
    const yTop = yBase + 1.45;
    const [wxIn, wzIn] = aMundo(869, 635);
    const [wxOut, wzOut] = aMundo(921, 685);
    const [wxWest] = aMundo(781, 635);
    const [, wzNorth] = aMundo(869, 531);

    techoL.add(
      // Brazo norte-sur (CEU)
      crearQuad3D(
        [wxIn, yBase, wzNorth],
        [wxIn, yBase, wzIn],
        [wxOut, yTop, wzOut],
        [wxOut, yTop, wzNorth],
        2.8,
        2.2,
        mat.tejaHito,
      ),
      // Brazo este-oeste (Servicios Generales) compartiendo arista de inglete
      crearQuad3D(
        [wxWest, yBase, wzIn],
        [wxIn, yBase, wzIn],
        [wxOut, yTop, wzOut],
        [wxWest, yTop, wzOut],
        2.8,
        2.2,
        mat.tejaHito,
      ),
      // Cumbreras exteriores y lima de inglete
      crearBarraEntre([wxOut, yTop + 0.04, wzNorth], [wxOut, yTop + 0.04, wzOut], 0.24, mat.tejaCumbrera),
      crearBarraEntre([wxWest, yTop + 0.04, wzOut], [wxOut, yTop + 0.04, wzOut], 0.24, mat.tejaCumbrera),
      crearBarraEntre([wxIn, yBase + 0.04, wzIn], [wxOut, yTop + 0.04, wzOut], 0.2, mat.tejaCumbrera),
      // Fascias interiores en madera
      crearBarraEntre([wxIn, yBase - 0.05, wzNorth], [wxIn, yBase - 0.05, wzIn], 0.16, mat.madera),
      crearBarraEntre([wxWest, yBase - 0.05, wzIn], [wxIn, yBase - 0.05, wzIn], 0.16, mat.madera),
      // Tímpanos cerrando extremo norte de CEU y extremo oeste de Servicios Generales
      crearTriangulo3D(
        [wxIn + 0.3, yBase, wzNorth + 0.25],
        [wxOut - 0.25, yBase, wzNorth + 0.25],
        [wxOut - 0.25, yTop, wzNorth + 0.25],
        [0, 0, -1],
        mat.estuco,
      ),
      crearTriangulo3D(
        [wxWest + 0.25, yBase, wzIn + 0.3],
        [wxWest + 0.25, yBase, wzOut - 0.25],
        [wxWest + 0.25, yTop, wzOut - 0.25],
        [-1, 0, 0],
        mat.estuco,
      ),
    );
    registrarTechoColonial(techoL);
    grupo.add(techoL);
  }
  for (const cy of [540, 562, 584, 606, 628]) {
    grupo.add(
      crearCajaPlanta(870.0, cy - 1.2, 872.2, cy + 1.2, 0, 0.9, mat.zocalo),
      crearCajaPlanta(870.3, cy - 0.8, 871.9, cy + 0.8, 0.9, 3.0, mat.madera),
    );
  }
  for (const wy of [546, 574, 604]) {
    grupo.add(crearCajaPlanta(871.4, wy, 872.4, wy + 12, 1.2, 1.7, mat.vidrio));
  }
  for (const dx of [798, 834, 872]) {
    grupo.add(crearCajaPlanta(dx, 636.0, dx + 14, 637.2, 0.1, 2.7, mat.vidrio));
  }

  // ── 6. 4 Astas con Banderines + Torre de Iluminación ─────────────────
  const astaMat = new THREE.MeshStandardMaterial({ color: '#F1F5F9', metalness: 0.4, roughness: 0.3 });
  const banderas: readonly [number, string][] = [
    [836, '#1856B0'],
    [848, '#FFFFFF'],
    [860, '#F5C846'],
    [872, '#1856B0'],
  ];
  for (const [ax, colorBandera] of banderas) {
    grupo.add(crearBandera(ax, 278, 6.9, colorBandera, astaMat, mat.zocalo));
  }

  {
    const [tx, tz] = aMundo(786, 558);
    const torreMat = new THREE.MeshStandardMaterial({ color: '#586A80', metalness: 0.35, roughness: 0.45 });
    grupo.add(
      crearCajaPlanta(783.5, 555.5, 788.5, 560.5, 0, 0.6, concretoMat),
      crearBarraEntre([tx, 0.6, tz], [tx, 8.6, tz], 0.24, torreMat, true),
      crearBarraEntre([tx - 1.3, 8.5, tz], [tx + 1.3, 8.5, tz], 0.22, astaMat),
    );
  }

  // ── 7. Carros alegres y Árboles low-poly del Sector 1 ────────────────
  const carrosProf: readonly [number, number, string][] = [
    [762, 344, '#3B82F6'],
    [762, 376, '#F2B84B'],
    [762, 412, '#5B6E87'],
    [762, 444, '#49B0A4'],
    [762, 478, '#E86A58'],
    [826, 360, '#FFFDF7'],
    [826, 400, '#5B6E87'],
    [826, 444, '#FFFDF7'],
    [826, 488, '#3B82F6'],
  ];
  for (const [cx, cy, color] of carrosProf) {
    grupo.add(
      crearVehiculo(cx, cy, 0, color, 'auto', {
        vidrio: mat.vidrio,
        llanta: mat.llanta,
        zocaloAzul: mat.zocalo,
      }),
    );
  }

  const arbolesSector1: readonly [number, number, number, 'frondoso' | 'palmera' | 'flamboyan'][] = [
    [937, 410, 12.5, 'frondoso'],
    [894, 442, 9.5, 'frondoso'],
    [904, 234, 8.5, 'frondoso'],
    [754, 286, 11, 'flamboyan'],
    [822, 282, 8.5, 'frondoso'],
    [864, 280, 6.5, 'palmera'],
    [862, 524, 8.5, 'frondoso'],
    [898, 694, 13, 'frondoso'],
    [688, 332, 11, 'palmera'],
    [696, 356, 10, 'palmera'],
    [686, 412, 11, 'palmera'],
    [696, 448, 11, 'palmera'],
    [688, 492, 12, 'frondoso'],
    [696, 536, 11, 'palmera'],
  ];
  arbolesSector1.forEach(([ax, ay, rad, tipo], idx) => {
    grupo.add(
      crearArbolRealista(ax, ay, rad, tipo, idx + 1, {
        tronco: mat.tronco,
        copaOscura: mat.copaOscura,
        copaClara: mat.copaClara,
        copaBrillante: mat.copaBrillante,
        copaFlor: mat.copaFlor,
        palma: mat.palma,
      }),
    );
  });

  return grupo;
}
