import * as THREE from 'three';

import type { Punto } from '../types';
import { aMundo } from './constantes';
import {
  crearArbolRealista,
  crearArbustoLowPoly,
  crearBarraEntre,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearPiedraLowPoly,
} from './primitivas';
import type { MaterialesSector1 } from './sector1';

function cintaMuro(pts: readonly Punto[], halfWidth: number): Punto[] {
  const izq: Punto[] = [];
  const der: Punto[] = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)]!;
    const next = pts[Math.min(pts.length - 1, i + 1)]!;
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.max(0.001, Math.hypot(dx, dy));
    const nx = (-dy / len) * halfWidth;
    const ny = (dx / len) * halfWidth;
    const actual = pts[i]!;
    izq.push([actual[0] + nx, actual[1] + ny]);
    der.push([actual[0] - nx, actual[1] - ny]);
  }
  return [...izq, ...der.reverse()];
}

/**
 * Esculpe el jardín detrás de la Biblioteca entre la quebrada y la caminería
 * (`x = 170..250, y = 121..315`, Fotos 2–4): pradera abierta de césped, la
 * tarima elevada verde-turquesa del Aula Magna con escalón frontal de concreto,
 * muro perimetral blanco paralelo al río, torre azul de reflectores, cajetín de
 * servicios, seto recortado con palmera joven y árboles frondosos con alcorques.
 */
export function construirAulaMagna(mat: MaterialesSector1): THREE.Group {
  const grupo = new THREE.Group();
  grupo.name = 'JardinAulaMagna';

  const cespedMat = new THREE.MeshStandardMaterial({ color: '#78BE55', roughness: 0.9 });
  const concretoClaroMat = new THREE.MeshStandardMaterial({ color: '#E8E3D8', roughness: 0.84 });
  const remateMuroMat = new THREE.MeshStandardMaterial({ color: '#F3EFE6', roughness: 0.82 });
  const cajetinBaseMat = new THREE.MeshStandardMaterial({ color: '#8C97A2', roughness: 0.78 });
  const cajetinTapaMat = new THREE.MeshStandardMaterial({ color: '#5D8AA8', roughness: 0.7 });
  const focoMat = new THREE.MeshStandardMaterial({
    color: '#FFF6CF',
    emissive: '#FFE79A',
    emissiveIntensity: 0.55,
    roughness: 0.3,
  });
  const piedraMats = [
    new THREE.MeshStandardMaterial({ color: '#7D766B', roughness: 0.88, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#948C7F', roughness: 0.86, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: '#696257', roughness: 0.9, flatShading: true }),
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
  // 1. PRADERA DE CÉSPED DEL JARDÍN DETRÁS DE BIBLIOTECA (`cesped-aula-magna`)
  // =========================================================================
  const cespedGrupo = new THREE.Group();
  cespedGrupo.name = 'cesped-aula-magna';
  cespedGrupo.add(
    crearExtrusionPoligono(
      [
        [173, 121],
        [250, 121],
        [250, 315],
        [176, 315],
        [188, 225],
        [170.5, 145],
      ],
      0.015,
      0.025,
      cespedMat,
    ),
  );
  grupo.add(cespedGrupo);

  // =========================================================================
  // 2. TARIMA DEL AULA MAGNA Y ESCALÓN FRONTAL (`tarima-aula-magna`)
  // =========================================================================
  const tarimaGrupo = new THREE.Group();
  tarimaGrupo.name = 'tarima-aula-magna';
  tarimaGrupo.add(
    crearExtrusionPoligono(
      [
        [186.6, 194.8],
        [217.2, 191.6],
        [221.4, 236.2],
        [190.8, 239.4],
      ],
      0.02,
      0.34,
      concretoClaroMat,
    ),
    crearExtrusionPoligono(
      [
        [216.9, 192.6],
        [219.3, 192.4],
        [223.4, 235.2],
        [221.0, 235.4],
      ],
      0.02,
      0.18,
      concretoClaroMat,
    ),
  );
  grupo.add(tarimaGrupo);

  // =========================================================================
  // 3. MURO BLANCO PERIMETRAL PARALELO A LA QUEBRADA (`muro-perimetral-aula-magna`)
  // =========================================================================
  const muroGrupo = new THREE.Group();
  muroGrupo.name = 'muro-perimetral-aula-magna';
  const trazaMuro: readonly Punto[] = [
    [173, 120],
    [170, 145],
    [188, 225],
    [176, 315],
  ];
  muroGrupo.add(
    crearExtrusionPoligono(cintaMuro(trazaMuro, 0.65), 0.02, 0.95, mat.estuco),
    crearExtrusionPoligono(cintaMuro(trazaMuro, 0.78), 0.97, 0.07, remateMuroMat),
  );
  grupo.add(muroGrupo);

  // =========================================================================
  // 4. TORRE AZUL DE REFLECTORES (`torre-iluminacion-aula-magna`)
  // =========================================================================
  const torreGrupo = new THREE.Group();
  torreGrupo.name = 'torre-iluminacion-aula-magna';
  const [tx, tz] = aMundo(182, 186);
  const canastilla = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.68, 0.9), mat.hierro);
  canastilla.position.set(tx, 6.65, tz);
  canastilla.castShadow = true;
  torreGrupo.add(crearBarraEntre([tx, 0.04, tz], [tx, 6.8, tz], 0.16, mat.zocalo, true), canastilla);
  for (const [dxF, dzF] of [
    [-0.34, -0.34],
    [0.34, -0.34],
    [-0.34, 0.34],
    [0.34, 0.34],
  ] as const) {
    const reflector = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.16), focoMat);
    reflector.position.set(tx + dxF, 6.8, tz + dzF);
    torreGrupo.add(reflector);
  }
  grupo.add(torreGrupo);

  // =========================================================================
  // 5. VEGETACIÓN, ALCORQUES DE PIEDRAS Y CAJETÍN (`vegetacion-aula-magna`)
  // =========================================================================
  const vegetacionGrupo = new THREE.Group();
  vegetacionGrupo.name = 'vegetacion-aula-magna';

  const arbolesAlcorque: readonly [number, number, number, number][] = [
    [234, 162, 13.5, 340],
    [226, 136, 13.0, 341],
  ];
  for (const [ax, ay, esc, sem] of arbolesAlcorque) {
    vegetacionGrupo.add(crearArbolRealista(ax, ay, esc, 'frondoso', sem, matArbol));
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      vegetacionGrupo.add(
        crearPiedraLowPoly(
          ax + Math.cos(ang) * 5.2,
          ay + Math.sin(ang) * 5.2,
          1.15,
          0.03,
          sem + i * 3,
          piedraMats[i % piedraMats.length]!,
        ),
      );
    }
    vegetacionGrupo.add(
      crearArbustoLowPoly(ax - 2.6, ay + 2.4, 1.3, mat.copaBrillante),
      crearArbustoLowPoly(ax + 2.5, ay - 2.2, 1.25, mat.copaClara),
    );
  }

  // Cajetín gris-azulado de servicios sobre el césped
  vegetacionGrupo.add(
    crearCajaPlanta(220.8, 156.8, 223.2, 159.2, 0.04, 0.3, cajetinBaseMat),
    crearCajaPlanta(220.8, 156.8, 223.2, 159.2, 0.34, 0.06, cajetinTapaMat),
    crearArbolRealista(198, 244, 6.2, 'palmera', 345, matArbol),
  );

  grupo.add(vegetacionGrupo);

  return grupo;
}
