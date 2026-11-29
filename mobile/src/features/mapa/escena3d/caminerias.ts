import recorte, { type Polygon } from 'polygon-clipping';
import * as THREE from 'three';

import { COLOR_CAICO, aMundo } from './constantes';

function tramaDeLosas() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = COLOR_CAICO;
  ctx.fillRect(0, 0, 2, 128);
  ctx.fillRect(0, 0, 128, 1);
  const textura = new THREE.CanvasTexture(canvas);
  textura.colorSpace = THREE.SRGBColorSpace;
  textura.wrapS = textura.wrapT = THREE.RepeatWrapping;
  // UV en metros: el patrón mantiene su escala y se suaviza al alejarse.
  textura.repeat.set(1 / 4, 1 / 3);
  return textura;
}

export function crearMaterialesPeatonales() {
  return {
    pavimento: new THREE.MeshStandardMaterial({ color: '#EDE5D5', roughness: 0.92 }),
    junta: new THREE.MeshStandardMaterial({ color: COLOR_CAICO, roughness: 0.92 }),
  };
}

/** Los caminos a ras de suelo comparten cota. Terrazas, escaleras y plazas conservan su relieve. */
export function unirCaminerias(escena: THREE.Scene, pavimento: THREE.MeshStandardMaterial) {
  const tramos: Polygon[] = [];
  const cajas: THREE.Mesh[] = [];
  escena.updateMatrixWorld(true);
  escena.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || obj.material !== pavimento) return;
    if (!(obj.geometry instanceof THREE.BoxGeometry)) return;
    const { width, height, depth } = obj.geometry.parameters;
    const centro = new THREE.Vector3().setFromMatrixPosition(obj.matrixWorld);
    if (Math.abs(centro.y - height / 2) > 0.001 || height < 0.04 || height > 0.055) return;

    const anillo: [number, number][] = [];
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const p = new THREE.Vector3(sx * width / 2, 0, sz * depth / 2).applyMatrix4(obj.matrixWorld);
      anillo.push([Number(p.x.toFixed(6)), Number(p.z.toFixed(6))]);
    }
    tramos.push([anillo]);
    cajas.push(obj);
  });

  // Los dos caminos de Biblioteca atraviesan la gravilla y empalman con la red.
  const desdePlano = (puntos: [number, number][]): Polygon => [puntos.map(([x, y]) => {
    const [wx, wz] = aMundo(x, y);
    return [Number(wx.toFixed(6)), Number(wz.toFixed(6))];
  })];
  const sur = desdePlano([[264, 456], [264, 448], [302, 441], [392, 444], [392, 452], [302, 449]]);
  const diagonal = desdePlano([
    [264, 450], [264, 441], [312, 415], [356, 389], [392, 378], [392, 387], [360, 397], [316, 423],
  ]);
  const red = recorte.union(sur, diagonal, ...tramos);
  const formas = red.map(([exterior, ...huecos]) => {
    // ShapeGeometry se construye en XY y después gira al suelo XZ.
    const puntos = (anillo: [number, number][]) => anillo.map(([x, z]) => new THREE.Vector2(x, -z));
    const forma = new THREE.Shape(puntos(exterior!));
    forma.holes = huecos.map((anillo) => new THREE.Path(puntos(anillo)));
    return forma;
  });
  const acabado = pavimento.clone();
  acabado.map = tramaDeLosas();
  const malla = new THREE.Mesh(new THREE.ShapeGeometry(formas).rotateX(-Math.PI / 2), acabado);
  malla.name = 'red-peatonal';
  malla.position.y = 0.05;
  malla.receiveShadow = true;
  escena.add(malla);
  for (const caja of cajas) caja.removeFromParent();
  return malla;
}
