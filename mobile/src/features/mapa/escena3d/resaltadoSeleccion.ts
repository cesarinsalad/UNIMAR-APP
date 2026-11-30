import * as THREE from 'three';

import { centroDe } from '../geometria';
import type { Lugar } from '../types';
import { aMundo, alturaMetros3D } from './constantes';
import { crearExtrusionPoligono } from './primitivas';

interface PuntoXZ {
  x: number;
  z: number;
}

export interface ResaltadoSeleccion {
  grupo: THREE.Group;
  alturaAnclaPin: number;
  actualizarPulso: (ahoraMs: number, reducido: boolean) => void;
  disponer: () => void;
}

function normalizarPoligonoMundo(lugar: Lugar): PuntoXZ[] {
  const pts: PuntoXZ[] = [];
  for (const [x, y] of lugar.poligono) {
    const [wx, wz] = aMundo(x, y);
    const prev = pts[pts.length - 1];
    if (prev && Math.hypot(wx - prev.x, wz - prev.z) < 1e-5) continue;
    pts.push({ x: wx, z: wz });
  }
  if (pts.length >= 2) {
    const primero = pts[0]!;
    const ultimo = pts[pts.length - 1]!;
    if (Math.hypot(ultimo.x - primero.x, ultimo.z - primero.z) < 1e-5) {
      pts.pop();
    }
  }
  return pts;
}

function normalAristaExterior(a: PuntoXZ, b: PuntoXZ, signoArea: number): PuntoXZ {
  const ex = b.x - a.x;
  const ez = b.z - a.z;
  const len = Math.max(1e-5, Math.hypot(ex, ez));
  return {
    x: (signoArea * ez) / len,
    z: (-signoArea * ex) / len,
  };
}

function expandirPoligonoMundo(pts: readonly PuntoXZ[], offset: number): PuntoXZ[] {
  const n = pts.length;
  if (n < 3) return [...pts];

  let signedArea2 = 0;
  for (let i = 0; i < n; i++) {
    const p = pts[i]!;
    const q = pts[(i + 1) % n]!;
    signedArea2 += p.x * q.z - q.x * p.z;
  }
  const signo = signedArea2 >= 0 ? 1 : -1;

  return pts.map((actual, i) => {
    const prev = pts[(i - 1 + n) % n]!;
    const next = pts[(i + 1) % n]!;
    const nPrev = normalAristaExterior(prev, actual, signo);
    const nNext = normalAristaExterior(actual, next, signo);
    const mx = nPrev.x + nNext.x;
    const mz = nPrev.z + nNext.z;
    const mLen = Math.hypot(mx, mz);
    if (mLen < 1e-5) {
      return { x: actual.x + nNext.x * offset, z: actual.z + nNext.z * offset };
    }
    const bx = mx / mLen;
    const bz = mz / mLen;
    const dot = Math.max(0.5, bx * nNext.x + bz * nNext.z);
    const escala = offset / dot;
    return { x: actual.x + bx * escala, z: actual.z + bz * escala };
  });
}

function crearCintaHorizontal(
  internos: readonly PuntoXZ[],
  externos: readonly PuntoXZ[],
  y: number,
  material: THREE.Material,
  renderOrder: number,
): THREE.Mesh {
  const n = internos.length;
  const positions: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const i0 = internos[i]!;
    const i1 = internos[j]!;
    const o0 = externos[i]!;
    const o1 = externos[j]!;
    positions.push(
      i0.x, y, i0.z,
      i1.x, y, i1.z,
      o1.x, y, o1.z,
      i0.x, y, i0.z,
      o1.x, y, o1.z,
      o0.x, y, o0.z,
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = renderOrder;
  return mesh;
}

function crearCortinaVertical(
  contorno: readonly PuntoXZ[],
  yBase: number,
  yTope: number,
  material: THREE.Material,
  renderOrder: number,
): THREE.Mesh {
  const n = contorno.length;
  const positions: number[] = [];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const p0 = contorno[i]!;
    const p1 = contorno[j]!;
    positions.push(
      p0.x, yBase, p0.z,
      p1.x, yBase, p1.z,
      p1.x, yTope, p1.z,
      p0.x, yBase, p0.z,
      p1.x, yTope, p1.z,
      p0.x, yTope, p0.z,
    );
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, material);
  mesh.renderOrder = renderOrder;
  return mesh;
}

/**
 * Construye el resaltado multicapa de un lugar seleccionado sin alterar los
 * colores reales de las fachadas del campus: huella luminosa en el suelo,
 * velo y marco superior translúcidos para volúmenes, y ancla visual para el pin.
 */
export function crearResaltadoSeleccion(lugar: Lugar): ResaltadoSeleccion {
  const grupo = new THREE.Group();
  grupo.name = 'resaltado-seleccion';

  const pts = normalizarPoligonoMundo(lugar);
  if (pts.length < 3) {
    return {
      grupo,
      alturaAnclaPin: 2.2,
      actualizarPulso: () => undefined,
      disponer: () => undefined,
    };
  }

  const esPlano = lugar.pisos === 0;
  const yPiso = lugar.id === 'aula-magna' ? 0.45 : lugar.id === 'aula-abierta' ? 0.72 : 0.14;
  const yTope = esPlano
    ? yPiso
    : alturaMetros3D(lugar) + (lugar.id === 'aula-abierta' ? 1.2 : 2.35);
  const alturaAnclaPin = esPlano ? yPiso + 2.2 : yTope + 1.85;

  const haloMat = new THREE.MeshBasicMaterial({
    color: '#4DA3FF',
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  // 1. Huella luminosa en el suelo (visible en 3D y en vista 2D)
  const huellaGrupo = new THREE.Group();
  huellaGrupo.name = 'huella-seleccion';

  const anilloIn = expandirPoligonoMundo(pts, 0.22);
  const anilloOut = expandirPoligonoMundo(pts, 1.05);
  const filoOut = expandirPoligonoMundo(pts, 1.34);
  const haloOut = expandirPoligonoMundo(pts, 2.35);

  const anilloMat = new THREE.MeshBasicMaterial({
    color: '#1D6FE2',
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const filoMat = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.96,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  huellaGrupo.add(
    crearCintaHorizontal(anilloOut, haloOut, yPiso - 0.01, haloMat, 9),
    crearCintaHorizontal(anilloIn, anilloOut, yPiso, anilloMat, 10),
    crearCintaHorizontal(anilloOut, filoOut, yPiso + 0.015, filoMat, 11),
  );

  if (esPlano) {
    const rellenoPlanoMat = new THREE.MeshBasicMaterial({
      color: '#257AF5',
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    const relleno = crearExtrusionPoligono(lugar.poligono, yPiso - 0.01, 0.02, rellenoPlanoMat);
    relleno.renderOrder = 9;
    huellaGrupo.add(relleno);
  }
  grupo.add(huellaGrupo);

  // 2. Velo translúcido y marco superior sobre el volumen (edificios y aulas)
  if (!esPlano) {
    const volumenGrupo = new THREE.Group();
    volumenGrupo.name = 'volumen-seleccion';

    const veloMat = new THREE.MeshBasicMaterial({
      color: '#3B96FF',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const marcoAzulMat = new THREE.MeshBasicMaterial({
      color: '#2B84F6',
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const marcoBlancoMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const aristasMat = new THREE.LineBasicMaterial({
      color: '#7CC4FF',
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    const marcoOut = expandirPoligonoMundo(pts, 0.34);
    const marcoBlancoIn = expandirPoligonoMundo(pts, 0.08);
    const marcoBlancoOut = expandirPoligonoMundo(pts, 0.2);

    const aristaPos: number[] = [];
    for (const p of anilloIn) {
      aristaPos.push(p.x, yPiso, p.z, p.x, yTope, p.z);
    }
    const aristasGeo = new THREE.BufferGeometry();
    aristasGeo.setAttribute('position', new THREE.Float32BufferAttribute(aristaPos, 3));
    const aristas = new THREE.LineSegments(aristasGeo, aristasMat);
    aristas.renderOrder = 12;

    volumenGrupo.add(
      crearCortinaVertical(anilloIn, yPiso, yTope, veloMat, 11),
      crearCintaHorizontal(pts, marcoOut, yTope, marcoAzulMat, 12),
      crearCintaHorizontal(marcoBlancoIn, marcoBlancoOut, yTope + 0.015, marcoBlancoMat, 13),
      aristas,
    );
    grupo.add(volumenGrupo);
  }

  // 3. Ancla central conectando la huella/techo con el pin flotante
  const anclaGrupo = new THREE.Group();
  anclaGrupo.name = 'ancla-seleccion';

  const [cx, cy] = centroDe(lugar.poligono);
  const [wx, wz] = aMundo(cx, cy);

  const discoMat = new THREE.MeshBasicMaterial({ color: '#FFFFFF' });
  const centroMat = new THREE.MeshBasicMaterial({ color: '#0D4D98' });
  const talloMat = new THREE.MeshBasicMaterial({
    color: '#FFFFFF',
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });

  const disco = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16), discoMat);
  disco.position.set(wx, yTope + 0.04, wz);
  disco.renderOrder = 13;

  const centro = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 16), centroMat);
  centro.position.set(wx, yTope + 0.05, wz);
  centro.renderOrder = 14;

  const altoTallo = Math.max(0.2, alturaAnclaPin - yTope);
  const tallo = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, altoTallo, 8), talloMat);
  tallo.position.set(wx, yTope + altoTallo / 2, wz);
  tallo.renderOrder = 13;

  anclaGrupo.add(disco, centro, tallo);
  grupo.add(anclaGrupo);

  return {
    grupo,
    alturaAnclaPin,
    actualizarPulso: (ahoraMs: number, reducido: boolean) => {
      if (reducido) {
        haloMat.opacity = 0.24;
        return;
      }
      const onda = 0.5 + 0.5 * Math.sin(ahoraMs * 0.0036);
      haloMat.opacity = 0.12 + onda * 0.22;
    },
    disponer: () => {
      const materiales = new Set<THREE.Material>();
      grupo.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            for (const m of obj.material) materiales.add(m);
          } else if (obj.material) {
            materiales.add(obj.material);
          }
        }
      });
      for (const m of materiales) m.dispose();
    },
  };
}
