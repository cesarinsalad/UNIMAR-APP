import * as THREE from 'three';

import { COLOR_CAICO, COLOR_GRAVILLA, aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearTechoCuatroAguasMesh,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function crearMesaConBancas(
  x: number,
  y: number,
  rotY: number,
  maderaMat: THREE.Material,
  hierroMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  g.position.set(wx, 0.045, wz);
  g.rotation.y = rotY;

  const tablero = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.08, 1.45), maderaMat);
  tablero.position.y = 0.76;
  tablero.castShadow = true;
  tablero.receiveShadow = true;
  g.add(tablero);

  for (const px of [-0.58, 0.58]) {
    for (const pz of [-0.58, 0.58]) {
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), hierroMat);
      pata.position.set(px, 0.36, pz);
      pata.castShadow = true;
      g.add(pata);
    }
  }

  for (const sz of [-1.1, 1.1]) {
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.36), maderaMat);
    asiento.position.set(0, 0.45, sz);
    asiento.castShadow = true;
    asiento.receiveShadow = true;
    g.add(asiento);

    for (const sx of [-0.55, 0.55]) {
      const soporte = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.32), hierroMat);
      soporte.position.set(sx, 0.21, sz);
      soporte.castShadow = true;
      g.add(soporte);
    }
  }
  return g;
}

function crearMonolitoBlanco(
  x: number,
  y: number,
  rotY: number,
  tiltZ: number,
  zocaloMat: THREE.Material,
  estucoMat: THREE.Material,
  placaMat: THREE.Material,
): THREE.Group {
  const monolito = new THREE.Group();
  const [mx, mz] = aMundo(x, y);
  monolito.position.set(mx, 0.04, mz);
  monolito.rotation.set(0, rotY, tiltZ);

  const zocalo = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 2.0), zocaloMat);
  zocalo.position.y = 0.275;
  zocalo.castShadow = true;
  zocalo.receiveShadow = true;

  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.75, 1.92), estucoMat);
  cuerpo.position.y = 1.4;
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;

  const placa = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.85, 0.72), placaMat);
  placa.position.set(0.45, 1.48, 0);
  monolito.add(zocalo, cuerpo, placa);
  return monolito;
}

/**
 * Esculpe el Cafetín Este en el claro entre Contabilidad, Caja y el pasillo oeste
 * (`x = 702..768, y = 186..274`, Foto 2): patio de gravilla con juntas de caico en el
 * pasillo, kiosco colonial blanco con barra oeste, escalones y 3 taburetes, muros bajos
 * del patio trasero, bancas de madera, monolito blanco inclinado y árboles sombreados.
 */
export function construirCafetinEste(
  mat: MaterialesSector1,
  registrarTechoColonial: (obj: THREE.Object3D) => void,
): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'CafetinEste';

  const gravillaMat = new THREE.MeshStandardMaterial({ color: COLOR_GRAVILLA, roughness: 0.9 });
  const tierraMat = new THREE.MeshStandardMaterial({ color: '#7A5B40', roughness: 0.92 });
  const caicoMat = new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.82 });
  const concretoClaroMat = new THREE.MeshStandardMaterial({ color: '#E8DFCF', roughness: 0.84 });
  const interiorOscuroMat = new THREE.MeshStandardMaterial({ color: '#1E242B', roughness: 0.8 });
  const tinajaMat = new THREE.MeshStandardMaterial({ color: '#B5633F', roughness: 0.78 });
  const setoOscuroMat = new THREE.MeshStandardMaterial({ color: '#457636', roughness: 0.88 });
  const florRojaMat = new THREE.MeshStandardMaterial({
    color: '#D64545',
    roughness: 0.78,
    flatShading: true,
  });
  const carteleraGrisMat = new THREE.MeshStandardMaterial({ color: '#8F9AA4', roughness: 0.72 });
  const senalVerdeMat = new THREE.MeshStandardMaterial({ color: '#3F8E54', roughness: 0.68 });
  const placaAzulMat = new THREE.MeshStandardMaterial({ color: '#284468', roughness: 0.62 });

  const matArbol = {
    tronco: mat.tronco,
    copaOscura: mat.copaOscura,
    copaClara: mat.copaClara,
    copaBrillante: mat.copaBrillante,
    copaFlor: mat.copaFlor,
    palma: mat.palma,
  };

  // =========================================================================
  // 1. PATIO DE GRAVILLA, CAICO DEL PASILLO OESTE Y SETO (`patio-cafetin-este`)
  // =========================================================================
  const patio = new THREE.Group();
  patio.name = 'patio-cafetin-este';

  patio.add(
    crearCajaPlanta(702, 186, 768, 274, 0, 0.045, gravillaMat),
    crearCajaPlanta(750, 248, 768, 274, 0.045, 0.015, tierraMat),
    crearCajaPlanta(682.5, 248, 685.5, 272, 0, 0.72, setoOscuroMat),
  );
  for (let cy = 192; cy <= 264; cy += 12) {
    patio.add(crearCajaPlanta(684, cy - 0.35, 702, cy + 0.35, 0.05, 0.012, caicoMat));
  }
  for (const [idx, sy] of [251, 257, 263, 269].entries()) {
    const mota = crearArbustoLowPoly(684, sy, 1.35, idx % 2 === 0 ? mat.copaBrillante : florRojaMat);
    mota.position.y = 0.45;
    patio.add(mota);
  }
  grupo.add(patio);

  // =========================================================================
  // 2. KIOSCO COLONIAL CON BARRA OESTE Y TABURETES (`kiosco-cafetin-este`)
  // =========================================================================
  const kiosco = new THREE.Group();
  kiosco.name = 'kiosco-cafetin-este';

  const [wxKiosco, wzKiosco] = aMundo(727, 230);
  const kioscoPivot = new THREE.Group();
  kioscoPivot.position.set(wxKiosco, 0, wzKiosco);
  kioscoPivot.rotation.y = 1.08;

  const kioscoContenido = new THREE.Group();
  kioscoContenido.position.set(-wxKiosco, 0, -wzKiosco);

  const techoKiosco = crearTechoCuatroAguasMesh(716, 218, 738, 242, 3.15, {
    altura: 1.35,
    alero: { n: 2.2, s: 2.2, e: 2.2, o: 3.0 },
    materialTecho: mat.tejaHito,
    materialCumbrera: mat.tejaCumbrera,
    materialMadera: mat.madera,
  });
  registrarTechoColonial(techoKiosco);

  kioscoContenido.add(
    // Terraza escalonada frente al kiosco
    crearCajaPlanta(706, 218, 740, 248, 0, 0.18, concretoClaroMat),
    crearCajaPlanta(705.6, 218, 706.4, 248, 0.14, 0.05, caicoMat),
    crearCajaPlanta(710, 216, 740, 244, 0.18, 0.18, concretoClaroMat),
    // Cuerpo del kiosco (`716..738, 218..242`)
    crearCajaPlanta(716, 218, 738, 242, 0.36, 0.42, mat.zocalo),
    crearCajaPlanta(716, 218, 738, 242, 0.78, 2.37, mat.estuco),
    // Barra y ventana de atención en cara oeste (`x = 716`)
    crearCajaPlanta(715.5, 223, 717.2, 237, 1.45, 1.2, interiorOscuroMat),
    crearCajaPlanta(714.2, 222.5, 716.8, 237.5, 1.38, 0.1, concretoClaroMat),
    crearCajaPlanta(715.2, 222.4, 716.8, 237.6, 2.65, 0.12, mat.madera),
    techoKiosco,
  );

  for (const [px, py] of [
    [716, 218],
    [738, 218],
    [716, 242],
    [738, 242],
  ] as const) {
    kioscoContenido.add(crearCajaPlanta(px - 0.3, py - 0.3, px + 0.3, py + 0.3, 0.36, 2.79, mat.madera));
  }

  for (const sy of [225.5, 230, 234.5]) {
    const [sx, sz] = aMundo(712.5, sy);
    const asiento = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 8), mat.madera);
    asiento.position.set(sx, 1.02, sz);
    asiento.castShadow = true;
    const pata = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.16, 0.64, 6), mat.madera);
    pata.position.set(sx, 0.68, sz);
    pata.castShadow = true;
    kioscoContenido.add(asiento, pata);
  }

  for (const [mx, my, zBase] of [
    [708.5, 221, 0.18],
    [713.5, 246, 0.18],
  ] as const) {
    const [wx, wz] = aMundo(mx, my);
    const maceta = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.18, 0.42, 8), tinajaMat);
    maceta.position.set(wx, zBase + 0.21, wz);
    maceta.castShadow = true;
    const planta = crearArbustoLowPoly(mx, my, 1.25, mat.copaBrillante);
    planta.position.y = zBase + 0.36;
    kioscoContenido.add(maceta, planta);
  }

  const [rxO] = aMundo(713.2, 219);
  const [rxE] = aMundo(716, 219);
  for (let i = 0; i < 6; i++) {
    const py = 219 + (i / 5) * 22;
    const [, rz] = aMundo(713.2, py);
    kioscoContenido.add(crearBarraEntre([rxO, 3.08, rz], [rxE, 3.08, rz], 0.045, mat.madera));
  }
  kioscoPivot.add(kioscoContenido);
  kiosco.add(kioscoPivot);
  grupo.add(kiosco);

  // =========================================================================
  // 3. MUROS DEL PATIO TRASERO Y DETALLES DE CAJA (`muros-patio-cafetin`)
  // =========================================================================
  const muros = new THREE.Group();
  muros.name = 'muros-patio-cafetin';

  const [tx, tz] = aMundo(766.2, 263);
  const baseTinaja = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.22, 0.56, 8), tinajaMat);
  baseTinaja.position.set(tx, 0.33, tz);
  baseTinaja.castShadow = true;
  const panzaTinaja = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), tinajaMat);
  panzaTinaja.position.set(tx, 0.52, tz);
  panzaTinaja.castShadow = true;
  const bocaTinaja = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.18, 8), tinajaMat);
  bocaTinaja.position.set(tx, 0.82, tz);
  bocaTinaja.castShadow = true;

  muros.add(
    // Muro oeste-norte detrás de la barra (`703..711, 212..214`)
    crearCajaPlanta(703, 212, 711, 214, 0, 0.42, mat.zocalo),
    crearCajaPlanta(703, 212, 711, 214, 0.42, 1.53, mat.estuco),
    // Muro trasero este entre kiosco y Caja (`744..768, 202..204`)
    crearCajaPlanta(744, 202, 768, 204, 0, 0.42, mat.zocalo),
    crearCajaPlanta(744, 202, 768, 204, 0.42, 1.63, mat.estuco),
    // Cartelera, señal verde y tinaja en la pared oeste de Caja (`x = 768`)
    crearCajaPlanta(767.4, 253, 768.2, 258, 1.45, 0.8, carteleraGrisMat),
    crearCajaPlanta(767.5, 252.8, 768.1, 258.2, 2.24, 0.08, mat.madera),
    crearCajaPlanta(767.4, 249.5, 768.1, 251, 1.85, 0.33, senalVerdeMat),
    baseTinaja,
    panzaTinaja,
    bocaTinaja,
  );
  grupo.add(muros);

  // =========================================================================
  // 4. MESAS, BANCAS Y PILARES BLANCOS (`mobiliario-monolito-cafetin`)
  // =========================================================================
  const mobiliario = new THREE.Group();
  mobiliario.name = 'mobiliario-monolito-cafetin';

  mobiliario.add(
    crearMesaConBancas(730, 260, -0.49, mat.madera, mat.hierro),
    crearMesaConBancas(742, 249, -0.49, mat.madera, mat.hierro),
    crearMesaConBancas(746, 232, -0.49, mat.madera, mat.hierro),
    crearMonolitoBlanco(740, 266, 0.45, 0.14, mat.zocalo, mat.estuco, placaAzulMat),
    crearMonolitoBlanco(751, 258, -0.55, 0.14, mat.zocalo, mat.estuco, placaAzulMat),
  );
  grupo.add(mobiliario);

  // =========================================================================
  // 5. VEGETACIÓN SOMBREADA (`vegetacion-cafetin-este`)
  // =========================================================================
  const vegetacion = new THREE.Group();
  vegetacion.name = 'vegetacion-cafetin-este';

  vegetacion.add(
    crearArbolRealista(720, 200, 11.5, 'frondoso', 260, matArbol),
    crearArbustoLowPoly(708, 198, 2.2, mat.copaOscura),
    crearArbustoLowPoly(756, 196, 2.0, mat.copaClara),
  );
  grupo.add(vegetacion);

  return grupo;
}
