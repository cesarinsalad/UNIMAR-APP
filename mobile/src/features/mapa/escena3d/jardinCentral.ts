import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearTechoDosAguasMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

/**
 * Esculpe el Jardín Central entre Aula Abierta y Biblioteca/Centro de Idiomas
 * (`x = 468..526, y = 312..382`): senderos bifurcados con juntas de caico y tapa
 * de registro, cantero SE bordeado de piedras, farol colonial curvo al SW,
 * vegetación tropical (palmeras altas, arecas y árbol frondoso central) y el
 * monumento blanco conmemorativo de placas frente a Aula Abierta.
 */
export function construirJardinCentral(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'JardinCentral';

  const cespedMat = new THREE.MeshStandardMaterial({ color: '#6F9E50', roughness: 0.9 });
  const concretoMat = new THREE.MeshStandardMaterial({ color: '#F5EFE2', roughness: 0.84 });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.82 });
  const registroConcretoMat = new THREE.MeshStandardMaterial({ color: '#D3CFC6', roughness: 0.82 });
  const rejillaOscuraMat = new THREE.MeshStandardMaterial({ color: '#2F3D4C', roughness: 0.72 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7A5B40', roughness: 0.92 });
  const placaDoradaMat = new THREE.MeshStandardMaterial({ color: '#E2BA4A', roughness: 0.55 });
  const placaAzulMat = new THREE.MeshStandardMaterial({ color: '#1E73BE', roughness: 0.65 });
  const crotonAmarilloMat = new THREE.MeshStandardMaterial({
    color: '#8CB53A',
    roughness: 0.78,
    flatShading: true,
  });
  const crotonVerdeMat = new THREE.MeshStandardMaterial({
    color: '#5C8A2F',
    roughness: 0.8,
    flatShading: true,
  });
  const luzFarolMat = new THREE.MeshStandardMaterial({
    color: '#FFE294',
    emissive: '#FFE294',
    emissiveIntensity: 0.65,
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
  // 1. SENDEROS BIFURCADOS Y PAVIMENTO SW (`senderos-jardin-central`)
  // =========================================================================
  const senderos = new THREE.Group();
  senderos.name = 'senderos-jardin-central';

  senderos.add(
    // Losa continua de concreto base (`468..526, 312..378`)
    crearCajaPlanta(468, 312, 526, 378, 0, 0.05, concretoMat),
    // Isla Oeste de césped (`469..491, 313..365`)
    crearExtrusionPoligono(
      [
        [469, 313],
        [491, 313],
        [491, 342],
        [486, 353],
        [478, 363],
        [469, 365],
      ],
      0.05,
      0.025,
      cespedMat,
    ),
    // Isla Centro-Este de césped (`488..519, 315..365`)
    crearExtrusionPoligono(
      [
        [502, 315],
        [518, 315],
        [519, 338],
        [519, 356],
        [517, 362],
        [508, 364],
        [496, 365],
        [488, 365],
        [496, 346],
        [501, 331],
      ],
      0.05,
      0.025,
      cespedMat,
    ),
    // Franjas de caico terracota, tapa de registro SW y tapas oscuras en bordes del césped
    crearCajaPlanta(471, 375.5, 493, 377.1, 0.052, 0.01, caicoMat),
    crearCajaPlanta(474, 364.5, 486, 365.8, 0.052, 0.01, caicoMat),
    crearCajaPlanta(480, 369.5, 484, 373.5, 0.05, 0.03, registroConcretoMat),
    crearCajaPlanta(480.5, 355, 482.5, 357, 0.055, 0.03, rejillaOscuraMat),
    crearCajaPlanta(502, 340, 504, 342, 0.055, 0.03, rejillaOscuraMat),
  );
  grupo.add(senderos);

  // =========================================================================
  // 2. MONUMENTO BLANCO DE PLACAS EN BORDE OESTE DE AULA ABIERTA (`monumento-aula-abierta`)
  // =========================================================================
  const monumento = new THREE.Group();
  monumento.name = 'monumento-aula-abierta';

  const techoMonumento = crearTechoDosAguasMesh(526.4, 343.1, 529.6, 350.9, 2.62, {
    eje: 'y',
    altura: 0.38,
    alero: { n: 0.4, s: 0.4, e: 0.4, o: 0.4 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialHastial: mat.estuco,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoMonumento);

  monumento.add(
    // Pilar conmemorativo sobre la plataforma de Aula Abierta (`z = 0.70`, `y = 343.5..350.5`)
    crearCajaPlanta(526.8, 343.5, 529.2, 350.5, 0.7, 0.2, mat.zocalo),
    crearCajaPlanta(526.8, 343.5, 529.2, 350.5, 0.9, 1.72, mat.estuco),
    techoMonumento,
    // Emblema superior centrado sobre la cara oeste
    crearCajaPlanta(526.55, 346.55, 526.9, 347.45, 2.16, 0.24, placaDoradaMat),
  );
  for (const pyPlaca of [344.5, 345.75, 347.0, 348.25, 349.5]) {
    monumento.add(
      crearCajaPlanta(526.55, pyPlaca - 0.375, 526.9, pyPlaca + 0.375, 1.6, 0.34, placaDoradaMat),
    );
  }
  grupo.add(monumento);

  // =========================================================================
  // 4. FAROL COLONIAL CURVO SW (`farol-jardin-central`)
  // =========================================================================
  const farolGrupo = new THREE.Group();
  farolGrupo.name = 'farol-jardin-central';

  const [fxBase, fzBase] = aMundo(471, 364);
  const [fxMid, fzMid] = aMundo(475.8, 361.2);
  const [fxTip, fzTip] = aMundo(478.6, 358.8);
  const [fxTorn, fzTorn] = aMundo(475.2, 361.6);

  const pantalla = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.22, 10), mat.hierro);
  pantalla.position.set(fxTip, 3.82, fzTip);
  pantalla.castShadow = true;

  const bombillo = new THREE.Mesh(new THREE.SphereGeometry(0.13, 8, 6), luzFarolMat);
  bombillo.position.set(fxTip, 3.7, fzTip);

  farolGrupo.add(
    crearBarraEntre([fxBase, 0, fzBase], [fxBase, 4.15, fzBase], 0.11, mat.hierro, true),
    crearBarraEntre([fxBase, 4.12, fzBase], [fxMid, 4.35, fzMid], 0.05, mat.hierro),
    crearBarraEntre([fxMid, 4.35, fzMid], [fxTip, 3.88, fzTip], 0.045, mat.hierro),
    crearBarraEntre([fxBase, 3.55, fzBase], [fxTorn, 4.22, fzTorn], 0.03, mat.hierro),
    pantalla,
    bombillo,
  );
  grupo.add(farolGrupo);

  // =========================================================================
  // 5. VEGETACIÓN TROPICAL (`vegetacion-jardin-central`)
  // =========================================================================
  const vegetacion = new THREE.Group();
  vegetacion.name = 'vegetacion-jardin-central';

  vegetacion.add(
    // Palmera alta en primer plano (Isla Oeste con placa azul)
    crearCajaPlanta(477, 346, 481, 350, 0.075, 0.02, tierraMat),
    crearArbolRealista(479, 348, 11.5, 'palmera', 240, matArbol),
    crearCajaPlanta(478.1, 348.2, 478.9, 349.0, 1.35, 0.45, placaAzulMat),
    // Macizo tropical dentro de la Isla Oeste (palmeras areca + arbustos)
    crearArbolRealista(485, 340, 6.2, 'palmera', 243, matArbol),
    crearArbolRealista(483, 331, 5.4, 'palmera', 244, matArbol),
    crearArbustoLowPoly(486, 342, 2.5, mat.copaOscura),
    crearArbustoLowPoly(482, 336, 2.8, mat.copaBrillante),
    crearArbustoLowPoly(476, 336, 2.2, mat.copaClara),
    crearArbustoLowPoly(478, 324, 2.1, mat.copaOscura),
    // Vegetación dentro de la Isla Centro-Este
    crearArbustoLowPoly(507, 341, 2.1, mat.copaOscura),
    crearArbustoLowPoly(512, 322, 1.9, mat.copaClara),
    // Croton variegado verde-amarillo en la esquina SW
    crearArbustoLowPoly(468, 369, 1.6, crotonVerdeMat),
    crearArbustoLowPoly(468.6, 369.5, 1.15, crotonAmarilloMat),
  );
  grupo.add(vegetacion);

  return grupo;
}
