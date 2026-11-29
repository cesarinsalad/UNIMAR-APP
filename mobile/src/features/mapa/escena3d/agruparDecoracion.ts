import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Agrupar dentro de cada sector conserva el descarte por encuadre y la visibilidad de los techos. */
export function agruparDecoracionEstatica(sectores: THREE.Object3D[], independientes: Set<THREE.Object3D>) {
  const unidad = new THREE.BoxGeometry();
  const escala = new THREE.Vector3();
  const matriz = new THREE.Matrix4();
  for (const sector of sectores) {
    sector.updateWorldMatrix(true, true);
    const inversa = sector.matrixWorld.clone().invert();
    const lotes = new Map<string, THREE.Mesh<THREE.BufferGeometry, THREE.Material>[]>();
    const visitar = (obj: THREE.Object3D) => {
      if (!obj.visible || independientes.has(obj)) return;
      if (obj instanceof THREE.Mesh && !(obj instanceof THREE.InstancedMesh) &&
          obj.material instanceof THREE.Material && !obj.material.transparent && !obj.children.length &&
          obj.renderOrder === 0 && obj.matrixWorld.determinant() > 0) {
        const geometria = obj.geometry as THREE.BufferGeometry;
        const tipo = geometria instanceof THREE.BoxGeometry ? 'caja' :
          `${Object.keys(geometria.attributes).sort().join(',')}/${Boolean(geometria.index)}`;
        const clave = `${tipo}/${obj.material.id}/${obj.castShadow}/${obj.receiveShadow}`;
        const lote = lotes.get(clave) ?? [];
        lote.push(obj as THREE.Mesh<THREE.BufferGeometry, THREE.Material>);
        lotes.set(clave, lote);
      } else {
        obj.children.forEach(visitar);
      }
    };
    visitar(sector);
    for (const piezas of lotes.values()) {
      const primera = piezas[0];
      if (!primera || piezas.length < 3) continue;
      let lote: THREE.Mesh;
      if (primera.geometry instanceof THREE.BoxGeometry) {
        const instancias = new THREE.InstancedMesh(unidad, primera.material, piezas.length);
        piezas.forEach((pieza, i) => {
          const { width, height, depth } = (pieza.geometry as THREE.BoxGeometry).parameters;
          matriz.multiplyMatrices(inversa, pieza.matrixWorld).scale(escala.set(width, height, depth));
          instancias.setMatrixAt(i, matriz);
        });
        lote = instancias;
      } else {
        const geometrias = piezas.map((pieza) =>
          pieza.geometry.clone().applyMatrix4(matriz.multiplyMatrices(inversa, pieza.matrixWorld)));
        const geometria = mergeGeometries(geometrias);
        if (!geometria) continue;
        lote = new THREE.Mesh(geometria, primera.material);
      }
      lote.castShadow = primera.castShadow;
      lote.receiveShadow = primera.receiveShadow;
      for (const pieza of piezas) pieza.removeFromParent();
      sector.add(lote);
    }
  }
}
