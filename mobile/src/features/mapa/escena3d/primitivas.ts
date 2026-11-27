import * as THREE from 'three';

import type { Punto } from '../types';
import { ESCALA, aMundo } from './constantes';

export interface Aleros {
  n?: number;
  s?: number;
  e?: number;
  o?: number;
}

/**
 * Extruye un polígono en coordenadas de planta (x, y) a una malla 3D vertical
 * entre `yBase` y `yBase + altura` con tapas superior/inferior garantizadas y
 * normales hacia afuera (evita el bug de tapas vacías de ExtrudeGeometry r175 con bevelEnabled: false).
 */
export function crearExtrusionPoligono(
  poligono: readonly Punto[],
  yBase: number,
  altura: number,
  material: THREE.Material,
): THREE.Mesh {
  const puntosCrudos: { x: number; z: number }[] = [];
  for (const [x, y] of poligono) {
    const [wx, wz] = aMundo(x, y);
    const prev = puntosCrudos[puntosCrudos.length - 1];
    if (prev && Math.hypot(wx - prev.x, wz - prev.z) < 1e-6) continue;
    puntosCrudos.push({ x: wx, z: wz });
  }
  if (puntosCrudos.length >= 2) {
    const primero = puntosCrudos[0]!;
    const ultimo = puntosCrudos[puntosCrudos.length - 1]!;
    if (Math.hypot(ultimo.x - primero.x, ultimo.z - primero.z) < 1e-6) {
      puntosCrudos.pop();
    }
  }
  if (puntosCrudos.length < 3) {
    const vacio = new THREE.Mesh(new THREE.BufferGeometry(), material);
    vacio.position.y = yBase;
    return vacio;
  }

  let pts = puntosCrudos;
  let contour = pts.map((p) => new THREE.Vector2(p.x, -p.z));
  if (THREE.ShapeUtils.isClockWise(contour)) {
    pts = [...pts].reverse();
    contour = pts.map((p) => new THREE.Vector2(p.x, -p.z));
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of pts) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const spanX = Math.max(0.001, maxX - minX);
  const spanZ = Math.max(0.001, maxZ - minZ);

  const caras = THREE.ShapeUtils.triangulateShape(contour, []);
  const positions: number[] = [];
  const uvs: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    uva: [number, number],
    uvb: [number, number],
    uvc: [number, number],
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    uvs.push(uva[0], uva[1], uvb[0], uvb[1], uvc[0], uvc[1]);
  };

  for (const tri of caras) {
    const ia = tri[0];
    const ib = tri[1];
    const ic = tri[2];
    if (ia === undefined || ib === undefined || ic === undefined) continue;
    const p0 = pts[ia];
    let p1 = pts[ib];
    let p2 = pts[ic];
    if (!p0 || !p1 || !p2) continue;
    const crossY = (p1.z - p0.z) * (p2.x - p0.x) - (p1.x - p0.x) * (p2.z - p0.z);
    if (crossY < 0) {
      const tmp = p1;
      p1 = p2;
      p2 = tmp;
    }

    const uv0: [number, number] = [(p0.x - minX) / spanX, 1 - (p0.z - minZ) / spanZ];
    const uv1: [number, number] = [(p1.x - minX) / spanX, 1 - (p1.z - minZ) / spanZ];
    const uv2: [number, number] = [(p2.x - minX) / spanX, 1 - (p2.z - minZ) / spanZ];

    // Tapa superior (+Y)
    pushTri([p0.x, altura, p0.z], [p1.x, altura, p1.z], [p2.x, altura, p2.z], uv0, uv1, uv2);
    // Tapa inferior (-Y)
    pushTri([p0.x, 0, p0.z], [p2.x, 0, p2.z], [p1.x, 0, p1.z], uv0, uv2, uv1);
  }

  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[i]!;
    const p1 = pts[(i + 1) % pts.length]!;
    const edgeLen = Math.hypot(p1.x - p0.x, p1.z - p0.z);
    if (edgeLen < 1e-6) continue;
    const b0: [number, number, number] = [p0.x, 0, p0.z];
    const b1: [number, number, number] = [p1.x, 0, p1.z];
    const t1: [number, number, number] = [p1.x, altura, p1.z];
    const t0: [number, number, number] = [p0.x, altura, p0.z];

    pushTri(b0, b1, t1, [0, 0], [edgeLen, 0], [edgeLen, altura]);
    pushTri(b0, t1, t0, [0, 0], [edgeLen, altura], [0, altura]);
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.position.y = yBase;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Construye un quad 3D triangulado con normal orientada hacia arriba (+Y). */
export function crearQuad3D(
  p00: [number, number, number],
  p10: [number, number, number],
  p11: [number, number, number],
  p01: [number, number, number],
  uEscala: number,
  vEscala: number,
  material: THREE.Material,
): THREE.Mesh {
  const a = new THREE.Vector3(...p00);
  const b = new THREE.Vector3(...p10);
  const c = new THREE.Vector3(...p11);
  const d = new THREE.Vector3(...p01);

  const longU = a.distanceTo(b) / uEscala;
  const longV = a.distanceTo(d) / vEscala;

  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a));
  const invertir = n.y < 0;

  const pos = invertir
    ? new Float32Array([
        a.x, a.y, a.z,
        d.x, d.y, d.z,
        c.x, c.y, c.z,
        a.x, a.y, a.z,
        c.x, c.y, c.z,
        b.x, b.y, b.z,
      ])
    : new Float32Array([
        a.x, a.y, a.z,
        b.x, b.y, b.z,
        c.x, c.y, c.z,
        a.x, a.y, a.z,
        c.x, c.y, c.z,
        d.x, d.y, d.z,
      ]);

  const uvs = invertir
    ? new Float32Array([0, 0, 0, longV, longU, longV, 0, 0, longU, longV, longU, 0])
    : new Float32Array([0, 0, longU, 0, longU, longV, 0, 0, longU, longV, 0, longV]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Triángulo 3D con normal apuntando hacia `objetivoNormal`. */
export function crearTriangulo3D(
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  objetivoNormal: [number, number, number],
  material: THREE.Material,
  uEscala = 2.6,
  vEscala = 2.2,
): THREE.Mesh {
  const a = new THREE.Vector3(...p0);
  const b = new THREE.Vector3(...p1);
  const c = new THREE.Vector3(...p2);
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a));
  const ref = new THREE.Vector3(...objetivoNormal);
  const invertir = n.dot(ref) < 0;

  const pos = invertir
    ? new Float32Array([a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z])
    : new Float32Array([a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z]);

  const baseLen = a.distanceTo(b) / uEscala;
  const altLen = a.distanceTo(c) / vEscala;
  const uvs = invertir
    ? new Float32Array([0, 0, baseLen * 0.5, altLen, baseLen, 0])
    : new Float32Array([0, 0, baseLen, 0, baseLen * 0.5, altLen]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.computeVertexNormals();

  const mesh = new THREE.Mesh(geom, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Barra 3D orientada entre dos puntos en espacio de mundo. */
export function crearBarraEntre(
  p1: [number, number, number],
  p2: [number, number, number],
  grosor: number,
  material: THREE.Material,
  cilindro = false,
): THREE.Mesh {
  const v1 = new THREE.Vector3(...p1);
  const v2 = new THREE.Vector3(...p2);
  const dir = new THREE.Vector3().subVectors(v2, v1);
  const len = Math.max(0.01, dir.length());

  const geom = cilindro
    ? new THREE.CylinderGeometry(grosor * 0.5, grosor * 0.5, len, 6)
    : new THREE.BoxGeometry(grosor, len, grosor);

  const mesh = new THREE.Mesh(geom, material);
  mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

/** Caja alineada en coordenadas de planta (x1..x2, y1..y2) entre yBase y yBase+alto. */
export function crearCajaPlanta(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  yBase: number,
  alto: number,
  material: THREE.Material,
): THREE.Mesh {
  const [wx1, wz1] = aMundo(x1, y1);
  const [wx2, wz2] = aMundo(x2, y2);
  const w = Math.max(0.05, Math.abs(wx2 - wx1));
  const d = Math.max(0.05, Math.abs(wz2 - wz1));
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, alto, d), material);
  mesh.position.set((wx1 + wx2) / 2, yBase + alto / 2, (wz1 + wz2) / 2);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function agregarFarolColgante(
  grupo: THREE.Group,
  x: number,
  yTop: number,
  z: number,
  materialMetal: THREE.Material,
) {
  const luzMat = new THREE.MeshStandardMaterial({
    color: '#FFE08A',
    emissive: '#FFBE42',
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });
  const cadena = crearBarraEntre([x, yTop, z], [x, yTop - 1.15, z], 0.06, materialMetal);
  const farol = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), luzMat);
  farol.position.set(x, yTop - 1.32, z);
  const tapa = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.2, 6), materialMetal);
  tapa.position.set(x, yTop - 1.12, z);
  grupo.add(cadena, farol, tapa);
}

/**
 * Techo low-poly a dos aguas con faldones limpios, cumbrera cálida destacada,
 * aleros en madera cedro y hastiales (o cerchas abiertas con farol colgante).
 */
export function crearTechoDosAguasMesh(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  yBase: number,
  opciones: {
    eje?: 'x' | 'y';
    altura?: number;
    alero?: Aleros;
    materialTecho: THREE.Material;
    materialCumbrera?: THREE.Material;
    materialHastial: THREE.Material;
    materialMadera: THREE.Material;
    abierto?: boolean;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const eje = opciones.eje ?? (x2 - x1 >= y2 - y1 ? 'x' : 'y');
  const altura = opciones.altura ?? 2.2;
  const alero = {
    n: opciones.alero?.n ?? 1.2,
    s: opciones.alero?.s ?? 1.2,
    e: opciones.alero?.e ?? 1.2,
    o: opciones.alero?.o ?? 1.2,
  };
  const matCumbrera = opciones.materialCumbrera ?? opciones.materialTecho;

  const [wx1, wz1] = aMundo(x1, y1);
  const [wx2, wz2] = aMundo(x2, y2);
  const [rx1, rz1] = aMundo(x1 - alero.o, y1 - alero.n);
  const [rx2, rz2] = aMundo(x2 + alero.e, y2 + alero.s);
  const yTop = yBase + altura;

  if (eje === 'x') {
    const zMid = (rz1 + rz2) / 2;
    grupo.add(
      crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [rx2, yTop, zMid], [rx1, yTop, zMid], 2.8, 2.2, opciones.materialTecho),
      crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [rx1, yTop, zMid], [rx2, yTop, zMid], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([rx1, yTop + 0.06, zMid], [rx2, yTop + 0.06, zMid], 0.28, matCumbrera),
      crearBarraEntre([rx1, yBase - 0.06, rz1], [rx2, yBase - 0.06, rz1], 0.18, opciones.materialMadera),
      crearBarraEntre([rx1, yBase - 0.06, rz2], [rx2, yBase - 0.06, rz2], 0.18, opciones.materialMadera),
    );

    if (opciones.abierto) {
      for (const tx of [wx1 + 0.3, (wx1 + wx2) / 2, wx2 - 0.3]) {
        grupo.add(
          crearBarraEntre([tx, yBase, rz1 + 0.2], [tx, yBase, rz2 - 0.2], 0.18, opciones.materialMadera),
          crearBarraEntre([tx, yBase, zMid], [tx, yTop - 0.05, zMid], 0.16, opciones.materialMadera),
          crearBarraEntre([tx, yBase, zMid], [tx, (yBase + yTop) / 2, (zMid + rz1) / 2], 0.12, opciones.materialMadera),
          crearBarraEntre([tx, yBase, zMid], [tx, (yBase + yTop) / 2, (zMid + rz2) / 2], 0.12, opciones.materialMadera),
        );
      }
      agregarFarolColgante(grupo, (wx1 + wx2) / 2, yBase, zMid, opciones.materialMadera);
    } else {
      if (alero.o > 0) {
        grupo.add(
          crearTriangulo3D([wx1, yBase, rz1 + 0.12], [wx1, yBase, rz2 - 0.12], [wx1, yTop - 0.04, zMid], [-1, 0, 0], opciones.materialHastial),
        );
      }
      if (alero.e > 0) {
        grupo.add(
          crearTriangulo3D([wx2, yBase, rz1 + 0.12], [wx2, yBase, rz2 - 0.12], [wx2, yTop - 0.04, zMid], [1, 0, 0], opciones.materialHastial),
        );
      }
    }
  } else {
    const xMid = (rx1 + rx2) / 2;
    grupo.add(
      crearQuad3D([rx1, yBase, rz2], [rx1, yBase, rz1], [xMid, yTop, rz1], [xMid, yTop, rz2], 2.8, 2.2, opciones.materialTecho),
      crearQuad3D([rx2, yBase, rz1], [rx2, yBase, rz2], [xMid, yTop, rz2], [xMid, yTop, rz1], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([xMid, yTop + 0.06, rz1], [xMid, yTop + 0.06, rz2], 0.28, matCumbrera),
      crearBarraEntre([rx1, yBase - 0.06, rz1], [rx1, yBase - 0.06, rz2], 0.18, opciones.materialMadera),
      crearBarraEntre([rx2, yBase - 0.06, rz1], [rx2, yBase - 0.06, rz2], 0.18, opciones.materialMadera),
    );
    if (opciones.abierto) {
      for (const tz of [wz1 + 0.3, (wz1 + wz2) / 2, wz2 - 0.3]) {
        grupo.add(
          crearBarraEntre([rx1 + 0.2, yBase, tz], [rx2 - 0.2, yBase, tz], 0.18, opciones.materialMadera),
          crearBarraEntre([xMid, yBase, tz], [xMid, yTop - 0.05, tz], 0.16, opciones.materialMadera),
          crearBarraEntre([xMid, yBase, tz], [(xMid + rx1) / 2, (yBase + yTop) / 2, tz], 0.12, opciones.materialMadera),
          crearBarraEntre([xMid, yBase, tz], [(xMid + rx2) / 2, (yBase + yTop) / 2, tz], 0.12, opciones.materialMadera),
        );
      }
      agregarFarolColgante(grupo, xMid, yBase, (wz1 + wz2) / 2, opciones.materialMadera);
    } else {
      if (alero.n > 0) {
        grupo.add(
          crearTriangulo3D([rx1 + 0.12, yBase, wz1], [rx2 - 0.12, yBase, wz1], [xMid, yTop - 0.04, wz1], [0, 0, -1], opciones.materialHastial),
        );
      }
      if (alero.s > 0) {
        grupo.add(
          crearTriangulo3D([rx1 + 0.12, yBase, wz2], [rx2 - 0.12, yBase, wz2], [xMid, yTop - 0.04, wz2], [0, 0, 1], opciones.materialHastial),
        );
      }
    }
  }

  return grupo;
}

/** Techo low-poly a cuatro aguas con cumbrera cálida y fascia en madera. */
export function crearTechoCuatroAguasMesh(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  yBase: number,
  opciones: {
    altura?: number;
    alero?: Aleros;
    materialTecho: THREE.Material;
    materialCumbrera?: THREE.Material;
    materialMadera: THREE.Material;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const altura = opciones.altura ?? 2.1;
  const alero = {
    n: opciones.alero?.n ?? 1.2,
    s: opciones.alero?.s ?? 1.2,
    e: opciones.alero?.e ?? 1.2,
    o: opciones.alero?.o ?? 1.2,
  };
  const matCumbrera = opciones.materialCumbrera ?? opciones.materialTecho;
  const [rx1, rz1] = aMundo(x1 - alero.o, y1 - alero.n);
  const [rx2, rz2] = aMundo(x2 + alero.e, y2 + alero.s);
  const w = rx2 - rx1;
  const d = rz2 - rz1;
  const yTop = yBase + altura;

  if (w >= d) {
    const zMid = (rz1 + rz2) / 2;
    const inset = Math.min(d * 0.48, w * 0.36);
    const cx1 = rx1 + inset;
    const cx2 = rx2 - inset;
    grupo.add(
      crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [cx2, yTop, zMid], [cx1, yTop, zMid], 2.8, 2.2, opciones.materialTecho),
      crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [cx1, yTop, zMid], [cx2, yTop, zMid], 2.8, 2.2, opciones.materialTecho),
      crearTriangulo3D([rx1, yBase, rz2], [rx1, yBase, rz1], [cx1, yTop, zMid], [-0.7, 0.7, 0], opciones.materialTecho),
      crearTriangulo3D([rx2, yBase, rz1], [rx2, yBase, rz2], [cx2, yTop, zMid], [0.7, 0.7, 0], opciones.materialTecho),
      crearBarraEntre([cx1, yTop + 0.05, zMid], [cx2, yTop + 0.05, zMid], 0.24, matCumbrera),
    );
  } else {
    const xMid = (rx1 + rx2) / 2;
    const inset = Math.min(w * 0.48, d * 0.36);
    const cz1 = rz1 + inset;
    const cz2 = rz2 - inset;
    grupo.add(
      crearQuad3D([rx1, yBase, rz2], [rx1, yBase, rz1], [xMid, yTop, cz1], [xMid, yTop, cz2], 2.8, 2.2, opciones.materialTecho),
      crearQuad3D([rx2, yBase, rz1], [rx2, yBase, rz2], [xMid, yTop, cz2], [xMid, yTop, cz1], 2.8, 2.2, opciones.materialTecho),
      crearTriangulo3D([rx1, yBase, rz1], [rx2, yBase, rz1], [xMid, yTop, cz1], [0, 0.7, -0.7], opciones.materialTecho),
      crearTriangulo3D([rx2, yBase, rz2], [rx1, yBase, rz2], [xMid, yTop, cz2], [0, 0.7, 0.7], opciones.materialTecho),
      crearBarraEntre([xMid, yTop + 0.05, cz1], [xMid, yTop + 0.05, cz2], 0.24, matCumbrera),
    );
  }

  grupo.add(
    crearBarraEntre([rx1, yBase - 0.05, rz1], [rx2, yBase - 0.05, rz1], 0.16, opciones.materialMadera),
    crearBarraEntre([rx1, yBase - 0.05, rz2], [rx2, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
    crearBarraEntre([rx1, yBase - 0.05, rz1], [rx1, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
    crearBarraEntre([rx2, yBase - 0.05, rz1], [rx2, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
  );
  return grupo;
}

/** Techo low-poly inclinado a un agua hacia `'N' | 'S' | 'E' | 'O'`. */
export function crearTechoUnAguaMesh(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  yBase: number,
  hacia: 'N' | 'S' | 'E' | 'O',
  opciones: {
    altura?: number;
    alero?: Aleros;
    materialTecho: THREE.Material;
    materialCumbrera?: THREE.Material;
    materialHastial: THREE.Material;
    materialMadera: THREE.Material;
    cerrado?: boolean;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const altura = opciones.altura ?? 1.4;
  const alero = {
    n: opciones.alero?.n ?? 1.0,
    s: opciones.alero?.s ?? 1.0,
    e: opciones.alero?.e ?? 1.0,
    o: opciones.alero?.o ?? 1.0,
  };
  const matCumbrera = opciones.materialCumbrera ?? opciones.materialTecho;
  const [rx1, rz1] = aMundo(x1 - alero.o, y1 - alero.n);
  const [rx2, rz2] = aMundo(x2 + alero.e, y2 + alero.s);
  const [wx1, wz1] = aMundo(x1, y1);
  const [wx2, wz2] = aMundo(x2, y2);
  const yTop = yBase + altura;

  if (hacia === 'O') {
    grupo.add(
      crearQuad3D([rx1, yBase, rz2], [rx1, yBase, rz1], [rx2, yTop, rz1], [rx2, yTop, rz2], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([rx1, yBase - 0.05, rz1], [rx1, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
      crearBarraEntre([rx2, yTop + 0.03, rz1], [rx2, yTop + 0.03, rz2], 0.2, matCumbrera),
    );
    if (opciones.cerrado !== false) {
      grupo.add(
        crearTriangulo3D([wx1, yBase, wz1], [wx2, yBase, wz1], [wx2, yTop, wz1], [0, 0, -1], opciones.materialHastial),
        crearTriangulo3D([wx1, yBase, wz2], [wx2, yBase, wz2], [wx2, yTop, wz2], [0, 0, 1], opciones.materialHastial),
      );
    }
  } else if (hacia === 'E') {
    grupo.add(
      crearQuad3D([rx2, yBase, rz1], [rx2, yBase, rz2], [rx1, yTop, rz2], [rx1, yTop, rz1], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([rx2, yBase - 0.05, rz1], [rx2, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
      crearBarraEntre([rx1, yTop + 0.03, rz1], [rx1, yTop + 0.03, rz2], 0.2, matCumbrera),
    );
    if (opciones.cerrado !== false) {
      grupo.add(
        crearTriangulo3D([wx2, yBase, wz1], [wx1, yBase, wz1], [wx1, yTop, wz1], [0, 0, -1], opciones.materialHastial),
        crearTriangulo3D([wx2, yBase, wz2], [wx1, yBase, wz2], [wx1, yTop, wz2], [0, 0, 1], opciones.materialHastial),
      );
    }
  } else if (hacia === 'N') {
    grupo.add(
      crearQuad3D([rx1, yBase, rz1], [rx2, yBase, rz1], [rx2, yTop, rz2], [rx1, yTop, rz2], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([rx1, yBase - 0.05, rz1], [rx2, yBase - 0.05, rz1], 0.16, opciones.materialMadera),
      crearBarraEntre([rx1, yTop + 0.03, rz2], [rx2, yTop + 0.03, rz2], 0.2, matCumbrera),
    );
    if (opciones.cerrado !== false) {
      grupo.add(
        crearTriangulo3D([wx1, yBase, wz1], [wx1, yBase, wz2], [wx1, yTop, wz2], [-1, 0, 0], opciones.materialHastial),
        crearTriangulo3D([wx2, yBase, wz1], [wx2, yBase, wz2], [wx2, yTop, wz2], [1, 0, 0], opciones.materialHastial),
      );
    }
  } else {
    grupo.add(
      crearQuad3D([rx2, yBase, rz2], [rx1, yBase, rz2], [rx1, yTop, rz1], [rx2, yTop, rz1], 2.8, 2.2, opciones.materialTecho),
      crearBarraEntre([rx1, yBase - 0.05, rz2], [rx2, yBase - 0.05, rz2], 0.16, opciones.materialMadera),
      crearBarraEntre([rx1, yTop + 0.03, rz1], [rx2, yTop + 0.03, rz1], 0.2, matCumbrera),
    );
    if (opciones.cerrado !== false) {
      grupo.add(
        crearTriangulo3D([wx1, yBase, wz2], [wx1, yBase, wz1], [wx1, yTop, wz1], [-1, 0, 0], opciones.materialHastial),
        crearTriangulo3D([wx2, yBase, wz2], [wx2, yBase, wz1], [wx2, yTop, wz1], [1, 0, 0], opciones.materialHastial),
      );
    }
  }
  return grupo;
}

/** Losa plana limpia con parapetos marfil y condensadores de A/C detallados. */
export function crearTechoPlanoMesh(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  yBase: number,
  opciones: {
    materialLosa: THREE.Material;
    materialParapeto: THREE.Material;
    materialEquipo: THREE.Material;
    materialRejilla: THREE.Material;
    equiposAC?: readonly [number, number, number, number, number][];
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const g = 2.0;
  grupo.add(
    crearCajaPlanta(x1 + 0.4, y1 + 0.4, x2 - 0.4, y2 - 0.4, yBase - 0.05, 0.22, opciones.materialLosa),
    crearCajaPlanta(x1, y1, x2, y1 + g, yBase - 0.05, 0.72, opciones.materialParapeto),
    crearCajaPlanta(x1, y2 - g, x2, y2, yBase - 0.05, 0.72, opciones.materialParapeto),
    crearCajaPlanta(x1, y1 + g, x1 + g, y2 - g, yBase - 0.05, 0.72, opciones.materialParapeto),
    crearCajaPlanta(x2 - g, y1 + g, x2, y2 - g, yBase - 0.05, 0.72, opciones.materialParapeto),
  );
  for (const [cx, cy, w, d, h] of opciones.equiposAC ?? []) {
    grupo.add(
      crearCajaPlanta(cx - w / 2, cy - d / 2, cx + w / 2, cy + d / 2, yBase + 0.16, h, opciones.materialEquipo),
      crearCajaPlanta(cx - w * 0.34, cy - d * 0.34, cx + w * 0.34, cy + d * 0.34, yBase + 0.16 + h, 0.08, opciones.materialRejilla),
    );
  }
  return grupo;
}

/** Muro perimetral continuo con zócalo azul, estuco y reja pizarra en X. */
export function crearMuroRejaEnX(
  puntos: readonly [number, number][],
  opciones: {
    materialZocalo: THREE.Material;
    materialMuro: THREE.Material;
    materialReja: THREE.Material;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const yZoc = 0.48;
  const yMuro = 1.65;
  const yRem = 1.8;
  const yTop = 2.72;

  for (let i = 0; i < puntos.length - 1; i++) {
    const [x1, y1] = puntos[i]!;
    const [x2, y2] = puntos[i + 1]!;
    const [wx1, wz1] = aMundo(x1, y1);
    const [wx2, wz2] = aMundo(x2, y2);
    const dx = wx2 - wx1;
    const dz = wz2 - wz1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) continue;
    const ang = -Math.atan2(dz, dx);
    const mx = (wx1 + wx2) / 2;
    const mz = (wz1 + wz2) / 2;

    const addSeg = (h0: number, h1: number, grosor: number, mat: THREE.Material) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(len + 0.12, h1 - h0, grosor), mat);
      m.position.set(mx, (h0 + h1) / 2, mz);
      m.rotation.y = ang;
      m.castShadow = true;
      m.receiveShadow = true;
      grupo.add(m);
    };

    addSeg(0, yZoc, 0.42, opciones.materialZocalo);
    addSeg(yZoc, yMuro, 0.36, opciones.materialMuro);
    addSeg(yMuro, yRem, 0.42, opciones.materialZocalo);
    addSeg(yTop - 0.08, yTop, 0.09, opciones.materialReja);

    const paneles = Math.max(1, Math.round(len / 2.2));
    for (let p = 0; p < paneles; p++) {
      const t0 = p / paneles;
      const t1 = (p + 1) / paneles;
      const px0 = wx1 + dx * t0;
      const pz0 = wz1 + dz * t0;
      const px1 = wx1 + dx * t1;
      const pz1 = wz1 + dz * t1;

      grupo.add(
        crearBarraEntre([px0, yRem, pz0], [px0, yTop, pz0], 0.08, opciones.materialReja),
        crearBarraEntre([px0, yRem + 0.04, pz0], [px1, yTop - 0.04, pz1], 0.06, opciones.materialReja, true),
        crearBarraEntre([px0, yTop - 0.04, pz0], [px1, yRem + 0.04, pz1], 0.06, opciones.materialReja, true),
      );
      if (p === paneles - 1) {
        grupo.add(crearBarraEntre([px1, yRem, pz1], [px1, yTop, pz1], 0.08, opciones.materialReja));
      }
    }
  }
  return grupo;
}

/** Muro perimetral sólido con zócalo azul, fachada, banca opcional y tejado en voladizo hacia la calle. */
export function crearMuroConTeja(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  opciones: {
    materialZocalo: THREE.Material;
    materialMuro: THREE.Material;
    materialTeja: THREE.Material;
    materialMadera?: THREE.Material;
    alturaMuro?: number;
    voladizoCalle?: number;
    banca?: boolean;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx1, wz1] = aMundo(x1, y1);
  const [wx2, wz2] = aMundo(x2, y2);
  const dx = wx2 - wx1;
  const dz = wz2 - wz1;
  const len = Math.hypot(dx, dz);
  if (len < 0.05) return grupo;
  const ang = -Math.atan2(dz, dx);
  const mx = (wx1 + wx2) / 2;
  const mz = (wz1 + wz2) / 2;
  const hMuro = opciones.alturaMuro ?? 2.35;
  const voladizo = opciones.voladizoCalle ?? 1.45;

  // Grupo local orientado a lo largo del muro (eje local X = largo, -Z = lado calle)
  const local = new THREE.Group();
  local.position.set(mx, 0, mz);
  local.rotation.y = ang;

  const base = new THREE.Mesh(new THREE.BoxGeometry(len, 0.55, 0.48), opciones.materialZocalo);
  base.position.set(0, 0.275, 0);
  base.castShadow = true;
  base.receiveShadow = true;

  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(len, hMuro - 0.55, 0.42), opciones.materialMuro);
  cuerpo.position.set(0, 0.55 + (hMuro - 0.55) / 2, 0);
  cuerpo.castShadow = true;
  cuerpo.receiveShadow = true;

  const anchoTeja = 0.55 + voladizo;
  const teja = new THREE.Mesh(
    new THREE.BoxGeometry(len + 0.16, 0.16, anchoTeja),
    opciones.materialTeja,
  );
  teja.position.set(0, hMuro + 0.06, -(voladizo * 0.42));
  teja.rotation.x = -0.32;
  teja.castShadow = true;
  teja.receiveShadow = true;

  local.add(base, cuerpo, teja);

  if (opciones.materialMadera) {
    const fascia = new THREE.Mesh(
      new THREE.BoxGeometry(len + 0.16, 0.14, 0.12),
      opciones.materialMadera,
    );
    fascia.position.set(0, hMuro - 0.14, -(voladizo * 0.9));
    fascia.castShadow = true;
    local.add(fascia);

    const cantidadMensulas = Math.max(2, Math.round(len / 3.5));
    for (let i = 0; i < cantidadMensulas; i++) {
      const lx = -len * 0.44 + (i / Math.max(1, cantidadMensulas - 1)) * (len * 0.88);
      const mensula = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, voladizo * 0.85),
        opciones.materialMadera,
      );
      mensula.position.set(lx, hMuro - 0.22, -(voladizo * 0.45));
      mensula.castShadow = true;
      local.add(mensula);
    }
  }

  if (opciones.banca) {
    const bancaMat = opciones.materialMadera ?? opciones.materialZocalo;
    const asiento = new THREE.Mesh(new THREE.BoxGeometry(len * 0.86, 0.14, 0.44), bancaMat);
    asiento.position.set(0, 0.46, -0.48);
    asiento.castShadow = true;
    asiento.receiveShadow = true;
    local.add(asiento);
  }

  grupo.add(local);
  return grupo;
}

/** Hoja de portón metálico con marco y barrotes verticales reales. */
export function crearPortonHierro(
  xAncla: number,
  yAncla: number,
  anchoPlanta: number,
  alto: number,
  anguloRad: number,
  material: THREE.Material,
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(xAncla, yAncla);
  const ancho = anchoPlanta * ESCALA;
  grupo.position.set(wx, 0, wz);
  grupo.rotation.y = anguloRad;

  const marcoVert = 0.08;
  const addPieza = (x: number, y: number, w: number, h: number, d: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, 0);
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
  };

  addPieza(marcoVert / 2, alto / 2, marcoVert, alto, 0.09);
  addPieza(ancho - marcoVert / 2, alto / 2, marcoVert, alto, 0.09);
  addPieza(ancho / 2, alto - 0.05, ancho, 0.08, 0.09);
  addPieza(ancho / 2, 0.28, ancho, 0.08, 0.09);
  addPieza(ancho / 2, alto * 0.52, ancho, 0.07, 0.07);

  const barrotes = 7;
  for (let i = 1; i < barrotes; i++) {
    const bx = (i / barrotes) * ancho;
    addPieza(bx, alto / 2 + 0.1, 0.045, alto - 0.35, 0.05);
  }
  return grupo;
}

/** Árbol low-poly facetado (frondoso, palmera caribeña o flamboyán con copa coral). */
export function crearArbolRealista(
  x: number,
  y: number,
  radioPlanta: number,
  tipo: 'frondoso' | 'palmera' | 'flamboyan',
  seed: number,
  materiales: {
    tronco: THREE.Material;
    copaOscura: THREE.Material;
    copaClara: THREE.Material;
    copaBrillante?: THREE.Material;
    copaFlor?: THREE.Material;
    palma: THREE.Material;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  grupo.position.set(wx, 0, wz);
  const r = radioPlanta * ESCALA;

  if (tipo === 'palmera') {
    const alturaTronco = 4.3 + (seed % 3) * 0.45;
    const tronco = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.25, alturaTronco, 6),
      materiales.tronco,
    );
    tronco.position.y = alturaTronco / 2;
    tronco.rotation.z = ((seed % 5) - 2) * 0.025;
    tronco.castShadow = true;
    grupo.add(tronco);

    const frondas = 8;
    const largoFronda = Math.max(1.55, r * 0.96);
    for (let i = 0; i < frondas; i++) {
      const ang = (i / frondas) * Math.PI * 2 + seed * 0.6;
      const fronda = new THREE.Group();
      fronda.position.y = alturaTronco - 0.08;
      fronda.rotation.y = ang;

      const hoja1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, largoFronda * 0.56), materiales.palma);
      hoja1.position.set(0, 0.24, largoFronda * 0.28);
      hoja1.rotation.x = -0.34;
      hoja1.castShadow = true;

      const hoja2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, largoFronda * 0.52), materiales.palma);
      hoja2.position.set(0, 0.03, largoFronda * 0.74);
      hoja2.rotation.x = 0.44;
      hoja2.castShadow = true;

      fronda.add(hoja1, hoja2);
      grupo.add(fronda);
    }
    return grupo;
  }

  const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 2.3, 6), materiales.tronco);
  tronco.position.y = 1.15;
  tronco.castShadow = true;
  grupo.add(tronco);

  const brillante = materiales.copaBrillante ?? materiales.copaClara;
  const flor = materiales.copaFlor ?? brillante;

  const offsets: readonly [number, number, number, number, THREE.Material][] = [
    [0, 3.6, 0, r * 0.78, tipo === 'flamboyan' ? flor : brillante],
    [r * 0.42, 3.0, r * 0.25, r * 0.56, materiales.copaOscura],
    [-r * 0.4, 3.1, -r * 0.22, r * 0.54, materiales.copaClara],
    [r * 0.2, 3.2, -r * 0.38, r * 0.52, tipo === 'flamboyan' ? flor : brillante],
    [-r * 0.22, 2.95, r * 0.36, r * 0.5, materiales.copaOscura],
    [0, 4.3, 0, r * 0.52, tipo === 'flamboyan' ? flor : materiales.copaClara],
  ];
  for (let i = 0; i < offsets.length; i++) {
    const [ox, oy, oz, rad, matCopa] = offsets[i]!;
    const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(Math.max(0.75, rad), 0), matCopa);
    blob.position.set(ox, oy, oz);
    blob.scale.set(1.06, 0.84, 1.02);
    blob.rotation.y = seed + i * 0.7;
    blob.castShadow = true;
    blob.receiveShadow = true;
    grupo.add(blob);
  }

  return grupo;
}

/** Pequeño arbusto low-poly facetado para bordes de jardineras y plazas. */
export function crearArbustoLowPoly(
  x: number,
  y: number,
  radioPlanta: number,
  material: THREE.Material,
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  grupo.position.set(wx, 0, wz);
  const r = Math.max(0.32, radioPlanta * ESCALA);

  const lobs: readonly [number, number, number, number][] = [
    [0, r * 0.58, 0, r * 0.76],
    [r * 0.5, r * 0.42, r * 0.18, r * 0.56],
    [-r * 0.45, r * 0.42, -r * 0.2, r * 0.54],
  ];
  for (let i = 0; i < lobs.length; i++) {
    const [ox, oy, oz, rad] = lobs[i]!;
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rad, 0), material);
    m.position.set(ox, oy, oz);
    m.rotation.y = i * 1.1;
    m.castShadow = true;
    m.receiveShadow = true;
    grupo.add(m);
  }
  return grupo;
}

/** Pedestal azul UNIMAR, mástil plateado y banderín estilizado low-poly. */
export function crearBandera(
  x: number,
  y: number,
  alturaAsta: number,
  colorBandera: string,
  materialAsta: THREE.Material,
  materialBase: THREE.Material,
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(x, y);

  const pedestal = crearCajaPlanta(x - 1.5, y - 1.5, x + 1.5, y + 1.5, 0, 0.75, materialBase);
  const mastil = crearBarraEntre([wx, 0.75, wz], [wx, alturaAsta, wz], 0.14, materialAsta, true);

  const banderolaMat = new THREE.MeshStandardMaterial({
    color: colorBandera,
    roughness: 0.6,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const bandera = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.78, 0.06), banderolaMat);
  bandera.position.set(wx + 0.72, alturaAsta - 0.48, wz);
  bandera.rotation.y = 0.22;
  bandera.castShadow = true;

  grupo.add(pedestal, mastil, bandera);
  return grupo;
}

/** Banca de parque low-poly con asiento de listones, espaldar inclinado y patas tipo caballete. */
export function crearBancaParque(
  x: number,
  y: number,
  rotY: number,
  materialMadera: THREE.Material,
  materialPata?: THREE.Material,
  ancho = 2.6,
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  grupo.position.set(wx, 0, wz);
  grupo.rotation.y = rotY;

  const patMat = materialPata ?? materialMadera;

  // Asiento con 2 listones horizontales
  for (const sz of [-0.14, 0.14]) {
    const liston = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.08, 0.22), materialMadera);
    liston.position.set(0, 0.48, sz);
    liston.castShadow = true;
    liston.receiveShadow = true;
    grupo.add(liston);
  }

  // Espaldar inclinado con 2 listones
  const espaldar = new THREE.Group();
  espaldar.position.set(0, 0.5, -0.24);
  espaldar.rotation.x = -0.2;
  for (const ey of [0.24, 0.48]) {
    const tabla = new THREE.Mesh(new THREE.BoxGeometry(ancho, 0.17, 0.07), materialMadera);
    tabla.position.set(0, ey, 0);
    tabla.castShadow = true;
    tabla.receiveShadow = true;
    espaldar.add(tabla);
  }
  grupo.add(espaldar);

  // Patas tipo caballete en A + travesaño inferior
  const extX = ancho >= 3.2 ? ancho * 0.4 : ancho * 0.38;
  const patasX = ancho >= 3.2 ? [-extX, 0, extX] : [-extX, extX];
  for (const px of patasX) {
    grupo.add(
      crearBarraEntre([px, 0, -0.28], [px, 0.48, -0.14], 0.09, patMat),
      crearBarraEntre([px, 0, 0.26], [px, 0.48, 0.12], 0.09, patMat),
      crearBarraEntre([px, 0.46, -0.22], [px, 1.02, -0.34], 0.08, patMat),
    );
  }
  grupo.add(crearBarraEntre([-extX, 0.18, 0], [extX, 0.18, 0], 0.07, patMat));

  return grupo;
}

/** Piedra natural low-poly facetada con variación determinista por semilla. */
export function crearPiedraLowPoly(
  x: number,
  y: number,
  radioPlanta: number,
  yBase: number,
  seed: number,
  material: THREE.Material,
): THREE.Mesh {
  const [wx, wz] = aMundo(x, y);
  const r = Math.max(0.18, radioPlanta * ESCALA);
  const piedra = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), material);
  const sx = 1.0 + ((seed % 5) - 2) * 0.1;
  const sy = 0.62 + (seed % 3) * 0.1;
  const sz = 0.9 + ((seed + 2) % 4) * 0.09;
  piedra.scale.set(sx, sy, sz);
  piedra.position.set(wx, yBase + r * sy * 0.55, wz);
  piedra.rotation.set((seed % 7) * 0.35, (seed % 11) * 0.55, (seed % 5) * 0.25);
  piedra.castShadow = true;
  piedra.receiveShadow = true;
  return piedra;
}

/** Vehículo low-poly detallado (faros cálidos + luces traseras coral). */
export function crearVehiculo(
  x: number,
  y: number,
  rotY: number,
  colorHex: string,
  tipo: 'auto' | 'bus',
  materiales: {
    vidrio: THREE.Material;
    llanta: THREE.Material;
    zocaloAzul: THREE.Material;
  },
): THREE.Group {
  const grupo = new THREE.Group();
  const [wx, wz] = aMundo(x, y);
  grupo.position.set(wx, 0, wz);
  grupo.rotation.y = rotY;

  const carroceriaMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    roughness: 0.52,
    metalness: 0.08,
    flatShading: true,
  });
  const faroMat = new THREE.MeshStandardMaterial({
    color: '#FFF3B0',
    emissive: '#FFE082',
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const stopMat = new THREE.MeshStandardMaterial({ color: '#EF5350', roughness: 0.4 });

  if (tipo === 'bus') {
    const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.75, 6.2), carroceriaMat);
    cuerpo.position.y = 1.12;
    cuerpo.castShadow = true;
    cuerpo.receiveShadow = true;

    const franja = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.28, 6.22), materiales.zocaloAzul);
    franja.position.y = 0.88;

    const ventanas = new THREE.Mesh(new THREE.BoxGeometry(2.33, 0.62, 5.7), materiales.vidrio);
    ventanas.position.y = 1.48;

    const acTecho = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.22, 1.8), carroceriaMat);
    acTecho.position.set(0, 2.1, -0.4);
    acTecho.castShadow = true;

    const faros = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.18, 0.08), faroMat);
    faros.position.set(0, 0.58, 3.11);

    grupo.add(cuerpo, franja, ventanas, acTecho, faros);
    const ruedasBus: readonly [number, number][] = [
      [-1.02, -1.9],
      [1.02, -1.9],
      [-1.02, 1.9],
      [1.02, 1.9],
    ];
    for (const [rx, rz] of ruedasBus) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.28, 10), materiales.llanta);
      r.rotation.z = Math.PI / 2;
      r.position.set(rx, 0.4, rz);
      r.castShadow = true;
      grupo.add(r);
    }
    return grupo;
  }

  const chasis = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.68, 1.9), carroceriaMat);
  chasis.position.y = 0.56;
  chasis.castShadow = true;
  chasis.receiveShadow = true;

  const cabina = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.62, 1.62), materiales.vidrio);
  cabina.position.set(-0.2, 1.15, 0);
  cabina.castShadow = true;

  const techoAuto = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 1.58), carroceriaMat);
  techoAuto.position.set(-0.2, 1.48, 0);

  const faroDel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 1.45), faroMat);
  faroDel.position.set(2.11, 0.58, 0);

  const luzTras = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.18, 1.45), stopMat);
  luzTras.position.set(-2.11, 0.58, 0);

  grupo.add(chasis, cabina, techoAuto, faroDel, luzTras);
  const ruedasAuto: readonly [number, number][] = [
    [-1.25, -0.92],
    [1.25, -0.92],
    [-1.25, 0.92],
    [1.25, 0.92],
  ];
  for (const [rx, rz] of ruedasAuto) {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 8), materiales.llanta);
    r.rotation.x = Math.PI / 2;
    r.position.set(rx, 0.3, rz);
    r.castShadow = true;
    grupo.add(r);
  }
  return grupo;
}
