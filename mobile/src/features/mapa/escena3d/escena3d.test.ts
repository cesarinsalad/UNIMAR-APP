import * as THREE from 'three';

import { LUGARES } from '../datos/campus';
import { cajaDe } from '../geometria';
import { construirAulaAbierta } from './aulaAbierta';
import { construirAulaMagna } from './aulaMagna';
import { construirAulasCentroSur } from './aulasCentroSur';
import { construirBibliotecaRectorado } from './bibliotecaRectorado';
import { construirBloqueA01 } from './bloqueA01';
import { construirBloqueA24 } from './bloqueA24';
import { construirBloqueA30 } from './bloqueA30';
import { construirBloqueEmblematico } from './bloqueEmblematico';
import { construirBloqueLabs356 } from './bloqueLabs356';
import { construirBloqueSalaConf1 } from './bloqueSalaConf1';
import { construirBloqueVicerrectorado } from './bloqueVicerrectorado';
import { construirCafetinComedor } from './cafetinComedor';
import { construirCafetinEste } from './cafetinEste';
import { crearMaterialesPeatonales, unirCaminerias } from './caminerias';
import { construirCopiadoBanos } from './copiadoBanos';
import {
  ANCLA_ENTRADA,
  COLOR_ESTUCO,
  COLOR_HIERRO_NEGRO,
  COLOR_MADERA_OSCURA,
  COLOR_TEJA_CUMBRERA,
  COLOR_TEJA_HITO,
  COLOR_TEJA_SEC,
  COLOR_ZOCALO_UNIMAR,
  METROS_POR_PISO,
  aMundo,
  alturaMetros3D,
  calcularDeltaPanMundo,
  etiqueta3DDe,
  tier3DDe,
} from './constantes';
import { construirBaseCampus } from './edificiosBase';
import { construirEstacionamientoEstudiantes } from './estacionamientoEstudiantes';
import { construirExtensionHumanidades } from './extensionHumanidades';
import { construirInnovarPev } from './innovarPev';
import { construirJardinCentral } from './jardinCentral';
import { construirPlazaBiblioteca } from './plazaBiblioteca';
import { construirPuenteCanchas } from './puenteCanchas';
import { crearResaltadoSeleccion } from './resaltadoSeleccion';
import { construirSalaConferencias2 } from './salaConferencias2';
import {
  crearArbustoLowPoly,
  crearBancaParque,
  crearBandera,
  crearCajaPlanta,
  crearExtrusionPoligono,
  crearMuroConTeja,
  crearMuroRejaEnX,
  crearPiedraLowPoly,
  crearPortonHierro,
  crearTechoDosAguasMesh,
  crearTechoPlanoMesh,
} from './primitivas';
import { construirSector1, type MaterialesSector1 } from './sector1';
import { VISOR_MAPA_3D_HTML } from './visor.generated';

function materialesDummy(): MaterialesSector1 {
  return {
    ...crearMaterialesPeatonales(),
    estuco: new THREE.MeshStandardMaterial({ color: COLOR_ESTUCO }),
    zocalo: new THREE.MeshStandardMaterial({ color: COLOR_ZOCALO_UNIMAR }),
    tejaHito: new THREE.MeshStandardMaterial({ color: COLOR_TEJA_HITO, flatShading: true }),
    tejaCumbrera: new THREE.MeshStandardMaterial({ color: COLOR_TEJA_CUMBRERA, flatShading: true }),
    tejaSec: new THREE.MeshStandardMaterial({ color: COLOR_TEJA_SEC, flatShading: true }),
    madera: new THREE.MeshStandardMaterial({ color: COLOR_MADERA_OSCURA }),
    hierro: new THREE.MeshStandardMaterial({ color: COLOR_HIERRO_NEGRO }),
    vidrio: new THREE.MeshStandardMaterial({ color: '#2C4968' }),
    tronco: new THREE.MeshStandardMaterial({ color: '#8F6444', flatShading: true }),
    copaOscura: new THREE.MeshStandardMaterial({ color: '#3E8E46', flatShading: true }),
    copaClara: new THREE.MeshStandardMaterial({ color: '#62B551', flatShading: true }),
    copaBrillante: new THREE.MeshStandardMaterial({ color: '#78C759', flatShading: true }),
    copaFlor: new THREE.MeshStandardMaterial({ color: '#F27649', flatShading: true }),
    palma: new THREE.MeshStandardMaterial({ color: '#5DC24E', flatShading: true }),
    llanta: new THREE.MeshStandardMaterial({ color: '#242C36' }),
  };
}

function verificarGeometriaFinita(obj: THREE.Object3D): number {
  let mallas = 0;
  obj.traverse((hijo) => {
    if (hijo instanceof THREE.Mesh) {
      mallas++;
      const pos = hijo.geometry.getAttribute('position');
      expect(pos).toBeDefined();
      expect(pos.count).toBeGreaterThan(0);
      for (let i = 0; i < pos.count; i++) {
        expect(Number.isFinite(pos.getX(i))).toBe(true);
        expect(Number.isFinite(pos.getY(i))).toBe(true);
        expect(Number.isFinite(pos.getZ(i))).toBe(true);
      }
    }
  });
  return mallas;
}

describe('motor 3D Three.js offline', () => {
  it('une los caminos en sus coordenadas finales y conserva el relieve del acceso', () => {
    const escena = new THREE.Scene();
    const { pavimento } = crearMaterialesPeatonales();
    const sector = new THREE.Group();
    sector.position.x = 3;
    escena.add(sector);
    sector.add(crearCajaPlanta(567, 298, 702, 314, 0, 0.05, pavimento));
    escena.add(crearCajaPlanta(567, 102, 587, 312, 0, 0.05, pavimento));
    const escalon = crearCajaPlanta(605, 315, 620, 319, 0, 0.18, pavimento);
    sector.add(escalon);
    const red = unirCaminerias(escena, pavimento);
    escena.updateMatrixWorld(true);
    const cruces = (x: number, y: number) => {
      const [wx, wz] = aMundo(x, y);
      const rayo = new THREE.Raycaster(new THREE.Vector3(wx, 2, wz), new THREE.Vector3(0, -1, 0));
      return rayo.intersectObject(red).length;
    };
    expect(cruces(581, 305)).toBe(1); // cruce compartido
    expect(cruces(710, 305)).toBe(1); // extremo desplazado
    expect(cruces(669, 319)).toBe(0); // jardín contiguo
    expect(cruces(356, 393)).toBe(1); // diagonal de Biblioteca
    expect(sector.children).toEqual([escalon]);
  });

  it('aMundo centra en [0, 0] y orienta +X Este y +Z Sur', () => {
    const [cx, cz] = aMundo(512, 368.5);
    expect(cx).toBeCloseTo(0);
    expect(cz).toBeCloseTo(0);

    const [ex, nz] = aMundo(800, 100);
    expect(ex).toBeGreaterThan(0);
    expect(nz).toBeLessThan(0);

    const [ox, sz] = aMundo(200, 600);
    expect(ox).toBeLessThan(0);
    expect(sz).toBeGreaterThan(0);
  });

  it('calcularDeltaPanMundo arrastra el mapa en el mismo sentido del dedo', () => {
    const pitch = (50 * Math.PI) / 180;
    // Con yaw = 0: arrastrar a la derecha (+dx) disminuye tx; arrastrar arriba (-dy) aumenta tz
    const [dxDer, dzDer] = calcularDeltaPanMundo(20, 0, 0, 200, pitch);
    expect(dxDer).toBeLessThan(0);
    expect(dzDer).toBeCloseTo(0);

    const [dxArr, dzArr] = calcularDeltaPanMundo(0, -20, 0, 200, pitch);
    expect(dxArr).toBeCloseTo(0);
    expect(dzArr).toBeGreaterThan(0);

    const [, dzAbajo] = calcularDeltaPanMundo(0, 20, 0, 200, pitch);
    expect(dzAbajo).toBeLessThan(0);

    // Con yaw = -28° conserva signo consistente sin NaN
    const [dxDiag, dzDiag] = calcularDeltaPanMundo(12, -16, (-28 * Math.PI) / 180, 200, pitch);
    expect(Number.isFinite(dxDiag)).toBe(true);
    expect(Number.isFinite(dzDiag)).toBe(true);
    expect(dzDiag).toBeGreaterThan(0);
  });

  it('cubre los 79 lugares con etiquetas y tiers válidos y prioriza Entrada principal', () => {
    expect(ANCLA_ENTRADA.prioridad).toBe(0);
    expect(ANCLA_ENTRADA.tier).toBe(1);

    const tier1 = LUGARES.filter((l) => tier3DDe(l) === 1);
    expect(tier1.length).toBeLessThanOrEqual(9);

    for (const lugar of LUGARES) {
      expect(etiqueta3DDe(lugar).length).toBeGreaterThan(0);
      expect([1, 2, 3]).toContain(tier3DDe(lugar));
    }
  });

  it('primitivas 3D low-poly generan mallas válidas para techos, reja, portón, arbustos y banderas', () => {
    const mat = materialesDummy();
    const techo = crearTechoDosAguasMesh(883, 349, 922, 405, 4.55, {
      abierto: true,
      materialTecho: mat.tejaHito,
      materialCumbrera: mat.tejaCumbrera,
      materialHastial: mat.estuco,
      materialMadera: mat.madera,
    });
    expect(verificarGeometriaFinita(techo)).toBeGreaterThanOrEqual(10);

    const reja = crearMuroRejaEnX(
      [
        [918, 348],
        [924, 306],
        [920, 200],
      ],
      { materialZocalo: mat.zocalo, materialMuro: mat.estuco, materialReja: mat.hierro },
    );
    expect(verificarGeometriaFinita(reja)).toBeGreaterThan(10);

    const porton = crearPortonHierro(917, 354, 16, 2.55, 1.8, mat.hierro);
    expect(verificarGeometriaFinita(porton)).toBeGreaterThanOrEqual(10);

    const losa = crearTechoPlanoMesh(805, 106, 888, 186, 4.2, {
      materialLosa: mat.hierro,
      materialParapeto: mat.estuco,
      materialEquipo: mat.madera,
      materialRejilla: mat.vidrio,
      equiposAC: [[828, 128, 8, 7, 0.85]],
    });
    expect(verificarGeometriaFinita(losa)).toBeGreaterThanOrEqual(7);

    const arbusto = crearArbustoLowPoly(779, 276, 2.4, mat.copaBrillante);
    expect(verificarGeometriaFinita(arbusto)).toBe(3);

    const bandera = crearBandera(836, 275, 6.9, '#1856B0', mat.hierro, mat.zocalo);
    expect(verificarGeometriaFinita(bandera)).toBe(3);

    const bancaParque = crearBancaParque(607, 275, 0.1, mat.madera, mat.hierro);
    expect(verificarGeometriaFinita(bancaParque)).toBeGreaterThanOrEqual(9);

    const piedra = crearPiedraLowPoly(540, 385, 2.2, 0.2, 5, mat.madera);
    expect(verificarGeometriaFinita(piedra)).toBe(1);

    const muroTeja = crearMuroConTeja(917, 426, 917, 512, {
      materialZocalo: mat.zocalo,
      materialMuro: mat.estuco,
      materialTeja: mat.tejaHito,
      materialMadera: mat.madera,
      alturaMuro: 2.35,
      voladizoCalle: 1.5,
      banca: true,
    });
    expect(verificarGeometriaFinita(muroTeja)).toBeGreaterThanOrEqual(6);
    muroTeja.updateMatrixWorld(true);
    const local = muroTeja.children[0]!;
    const tejaMesh = local.children[2] as THREE.Mesh;
    const cajaTeja = new THREE.Box3().setFromObject(tejaMesh);
    expect(cajaTeja.min.y).toBeGreaterThan(1.5);
    const [xMuro] = aMundo(917, 469);
    expect(cajaTeja.max.x).toBeGreaterThan(xMuro + 0.8);

    const extrRect = crearExtrusionPoligono(
      [
        [805, 106],
        [888, 106],
        [888, 186],
        [805, 186],
      ],
      4.2,
      0.5,
      mat.estuco,
    );
    const extrL = crearExtrusionPoligono(
      [
        [834.4, 186],
        [887.6, 186],
        [887.6, 223.6],
        [851.6, 223.6],
        [851.6, 271.6],
        [834.4, 271.6],
      ],
      4.15,
      0.22,
      mat.tejaHito,
    );
    for (const mesh of [extrRect, extrL]) {
      const pos = mesh.geometry.getAttribute('position');
      let arriba = 0;
      let abajo = 0;
      let lados = 0;
      for (let i = 0; i < pos.count; i += 3) {
        const a = new THREE.Vector3().fromBufferAttribute(pos, i);
        const b = new THREE.Vector3().fromBufferAttribute(pos, i + 1);
        const c = new THREE.Vector3().fromBufferAttribute(pos, i + 2);
        const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
        if (n.y > 0.9) arriba++;
        else if (n.y < -0.9) abajo++;
        else lados++;
      }
      expect(arriba).toBeGreaterThanOrEqual(2);
      expect(abajo).toBe(arriba);
      expect(lados).toBeGreaterThanOrEqual(8);
    }
  });

  it('construye Sector 1 y los 79 lugares interactivos con vértices finitos', () => {
    const mat = materialesDummy();
    const techos: THREE.Object3D[] = [];
    const base = construirBaseCampus(mat, (o) => techos.push(o));
    const sector1 = construirSector1(mat, (o) => techos.push(o));
    const aulaAbierta = construirAulaAbierta(mat, (o) => techos.push(o));
    const copiadoBanos = construirCopiadoBanos(mat, (o) => techos.push(o));
    const bibliotecaRectorado = construirBibliotecaRectorado(mat, (o) => techos.push(o));
    const innovarPev = construirInnovarPev(mat, (o) => techos.push(o));
    const bloqueA01 = construirBloqueA01(mat, (o) => techos.push(o));
    const extensionHumanidades = construirExtensionHumanidades(mat, (o) => techos.push(o));
    const puenteCanchas = construirPuenteCanchas(mat, (o) => techos.push(o));
    const cafetinComedor = construirCafetinComedor(mat, (o) => techos.push(o));
    const aulasCentroSur = construirAulasCentroSur(mat, (o) => techos.push(o));
    const salaConf2 = construirSalaConferencias2(mat, (o) => techos.push(o));
    const bloqueA30 = construirBloqueA30(mat, (o) => techos.push(o));
    const bloqueA24 = construirBloqueA24(mat, (o) => techos.push(o));
    const bloqueLabs356 = construirBloqueLabs356(mat, (o) => techos.push(o));
    const bloqueSalaConf1 = construirBloqueSalaConf1(mat, (o) => techos.push(o));
    const bloqueVicerrectorado = construirBloqueVicerrectorado(mat, (o) => techos.push(o));
    const bloqueEmblematico = construirBloqueEmblematico(mat, (o) => techos.push(o));
    const jardinCentral = construirJardinCentral(mat, (o) => techos.push(o));
    const cafetinEste = construirCafetinEste(mat, (o) => techos.push(o));
    const estacionamientoEst = construirEstacionamientoEstudiantes(mat, (o) => techos.push(o));
    const plazaBiblioteca = construirPlazaBiblioteca(mat);
    const aulaMagna = construirAulaMagna(mat);

    expect(base.registros).toHaveLength(LUGARES.length);
    expect(base.mallasInteractivas).toHaveLength(LUGARES.length);
    expect(techos.length).toBeGreaterThan(20);

    expect(verificarGeometriaFinita(base.grupo)).toBeGreaterThan(100);
    expect(verificarGeometriaFinita(sector1)).toBeGreaterThan(80);
    expect(verificarGeometriaFinita(aulaAbierta)).toBeGreaterThan(40);
    expect(verificarGeometriaFinita(copiadoBanos)).toBeGreaterThan(45);
    expect(verificarGeometriaFinita(bibliotecaRectorado)).toBeGreaterThan(60);
    expect(verificarGeometriaFinita(innovarPev)).toBeGreaterThan(45);
    expect(verificarGeometriaFinita(bloqueA01)).toBeGreaterThan(65);
    expect(verificarGeometriaFinita(extensionHumanidades)).toBeGreaterThan(70);
    expect(verificarGeometriaFinita(puenteCanchas)).toBeGreaterThan(80);
    expect(verificarGeometriaFinita(cafetinComedor)).toBeGreaterThan(90);
    expect(verificarGeometriaFinita(aulasCentroSur)).toBeGreaterThan(90);
    expect(verificarGeometriaFinita(salaConf2)).toBeGreaterThan(90);
    expect(verificarGeometriaFinita(bloqueA30)).toBeGreaterThan(100);
    expect(verificarGeometriaFinita(bloqueA24)).toBeGreaterThan(80);
    expect(verificarGeometriaFinita(bloqueLabs356)).toBeGreaterThan(100);
    expect(verificarGeometriaFinita(bloqueSalaConf1)).toBeGreaterThan(100);
    expect(verificarGeometriaFinita(bloqueVicerrectorado)).toBeGreaterThan(150);
    expect(verificarGeometriaFinita(bloqueEmblematico)).toBeGreaterThan(120);
    expect(verificarGeometriaFinita(jardinCentral)).toBeGreaterThan(40);
    expect(verificarGeometriaFinita(cafetinEste)).toBeGreaterThan(40);
    expect(verificarGeometriaFinita(estacionamientoEst)).toBeGreaterThan(60);
    expect(verificarGeometriaFinita(plazaBiblioteca)).toBeGreaterThan(60);
    expect(verificarGeometriaFinita(aulaMagna)).toBeGreaterThan(30);

    // Aula Magna y jardín detrás de Biblioteca
    expect(aulaMagna.getObjectByName('cesped-aula-magna')).toBeDefined();
    expect(aulaMagna.getObjectByName('tarima-aula-magna')).toBeDefined();
    expect(aulaMagna.getObjectByName('muro-perimetral-aula-magna')).toBeDefined();
    expect(aulaMagna.getObjectByName('torre-iluminacion-aula-magna')).toBeDefined();
    expect(aulaMagna.getObjectByName('vegetacion-aula-magna')).toBeDefined();
    const regAulaMagna = base.registros.find((r) => r.lugar.id === 'aula-magna');
    expect(regAulaMagna).toBeDefined();
    const maxYAulaMagna = new THREE.Box3().setFromObject(regAulaMagna!.mallaBase).max.y;
    expect(maxYAulaMagna).toBeGreaterThan(0.35);
    expect(maxYAulaMagna).toBeLessThan(0.6);

    // Plaza de la Escultura Amarilla al sur de Biblioteca / Servicio Comunitario
    expect(plazaBiblioteca.getObjectByName('caminos-plaza-biblioteca')).toBeDefined();
    expect(plazaBiblioteca.getObjectByName('escultura-amarilla-plaza')).toBeDefined();
    expect(plazaBiblioteca.getObjectByName('islotes-plaza-biblioteca')).toBeDefined();
    expect(plazaBiblioteca.getObjectByName('luminarias-plaza-biblioteca')).toBeDefined();
    expect(plazaBiblioteca.getObjectByName('mesas-plaza-biblioteca')).toBeDefined();
    expect(plazaBiblioteca.getObjectByName('vegetacion-plaza-biblioteca')).toBeDefined();

    // Estacionamiento de Estudiantes al oeste de Canchas y sendero desde el puente
    expect(estacionamientoEst.getObjectByName('sendero-acceso-estacionamiento')).toBeDefined();
    expect(estacionamientoEst.getObjectByName('cerca-estacionamiento-estudiantes')).toBeDefined();
    expect(estacionamientoEst.getObjectByName('garita-estacionamiento-estudiantes')).toBeDefined();
    expect(estacionamientoEst.getObjectByName('lote-estacionamiento-estudiantes')).toBeDefined();
    expect(estacionamientoEst.getObjectByName('portal-estacionamiento-estudiantes')).toBeDefined();
    expect(estacionamientoEst.getObjectByName('vegetacion-estacionamiento-estudiantes')).toBeDefined();

    // Cafetín Este entre Contabilidad, Caja y el pasillo oeste
    expect(cafetinEste.getObjectByName('patio-cafetin-este')).toBeDefined();
    expect(cafetinEste.getObjectByName('kiosco-cafetin-este')).toBeDefined();
    expect(cafetinEste.getObjectByName('muros-patio-cafetin')).toBeDefined();
    expect(cafetinEste.getObjectByName('mobiliario-monolito-cafetin')).toBeDefined();
    expect(cafetinEste.getObjectByName('vegetacion-cafetin-este')).toBeDefined();
    expect(base.registros.find((r) => r.lugar.id === 'cafetin-este')).toBeDefined();

    // Jardín Central entre Aula Abierta y Biblioteca/Centro de Idiomas
    expect(jardinCentral.getObjectByName('senderos-jardin-central')).toBeDefined();
    expect(jardinCentral.getObjectByName('monumento-aula-abierta')).toBeDefined();
    expect(jardinCentral.getObjectByName('farol-jardin-central')).toBeDefined();
    expect(jardinCentral.getObjectByName('vegetacion-jardin-central')).toBeDefined();

    // Pabellón Emblemático (Sala de Juicios, A-15..17, Labs 1-2): vitral icónico y ramada sur
    bloqueEmblematico.updateMatrixWorld(true);
    const techoEmb = bloqueEmblematico.getObjectByName('techo-emblematico');
    const vitralEmb = bloqueEmblematico.getObjectByName('vitral-sala-juicios');
    const fachadaEmb = bloqueEmblematico.getObjectByName('fachada-emblematico');
    const porticoEmb = bloqueEmblematico.getObjectByName('portico-oeste-emblematico');
    const ramadaEmb = bloqueEmblematico.getObjectByName('ramada-a17-a18');
    const entornoEmb = bloqueEmblematico.getObjectByName('entorno-emblematico');
    expect(techoEmb).toBeDefined();
    expect(techos).toContain(techoEmb);
    expect(vitralEmb).toBeDefined();
    expect(fachadaEmb).toBeDefined();
    expect(porticoEmb).toBeDefined();
    expect(ramadaEmb).toBeDefined();
    expect(entornoEmb).toBeDefined();
    expect(new THREE.Box3().setFromObject(techoEmb!).max.y).toBeGreaterThan(7.8);
    const regLab1 = base.registros.find((r) => r.lugar.id === 'lab-1')!;
    expect(new THREE.Box3().setFromObject(regLab1.mallaBase).max.y).toBeGreaterThan(6.5);

    // Bloque Vicerrectorado Académico: núcleo de 2 pisos y anexos coloniales de 1 piso
    bloqueVicerrectorado.updateMatrixWorld(true);
    const techoViceAcad = bloqueVicerrectorado.getObjectByName('techo-vicerrectorado');
    const galeriaVice = bloqueVicerrectorado.getObjectByName('galeria-escalera-vicerrectorado');
    const anexosVice = bloqueVicerrectorado.getObjectByName('anexos-vicerrectorado');
    const entornoVice = bloqueVicerrectorado.getObjectByName('entorno-vicerrectorado');
    expect(techoViceAcad).toBeDefined();
    expect(techos).toContain(techoViceAcad);
    expect(galeriaVice).toBeDefined();
    expect(anexosVice).toBeDefined();
    expect(entornoVice).toBeDefined();
    for (const id2Pisos of ['vicerrectorado-academico', 'a-20', 'a-21'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id2Pisos)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(6.8);
    }
    for (const id1Piso of ['a-18', 'a-19', 'decanato-estudios-generales', 'decanato-ingenieria'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id1Piso)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeLessThan(4.5);
    }
    const boxA21 = new THREE.Box3().setFromObject(base.registros.find((r) => r.lugar.id === 'a-21')!.mallaBase);
    const boxDecEG = new THREE.Box3().setFromObject(
      base.registros.find((r) => r.lugar.id === 'decanato-estudios-generales')!.mallaBase,
    );
    expect(boxDecEG.min.x).toBeGreaterThan(boxA21.max.x + 10.0);

    // Bloque Sala de Conferencias 1, A-22, A-23 y Salón de Dibujo: pasillo central entre alas
    bloqueSalaConf1.updateMatrixWorld(true);
    const techoSC1 = bloqueSalaConf1.getObjectByName('techo-sala-conf-1');
    const fachadaSC1 = bloqueSalaConf1.getObjectByName('fachada-sala-conf-1');
    const jardinSC1 = bloqueSalaConf1.getObjectByName('jardin-sala-conf-1');
    expect(techoSC1).toBeDefined();
    expect(techos).toContain(techoSC1);
    expect(fachadaSC1).toBeDefined();
    expect(jardinSC1).toBeDefined();
    const regSC1 = base.registros.find((r) => r.lugar.id === 'sala-conferencias-1')!;
    const regA22 = base.registros.find((r) => r.lugar.id === 'a-22')!;
    const boxSC1 = new THREE.Box3().setFromObject(regSC1.mallaBase);
    const boxA22 = new THREE.Box3().setFromObject(regA22.mallaBase);
    expect(boxSC1.max.x).toBeLessThan(boxA22.min.x - 3.0);

    // Bloque Labs 3, 5/6 y Aulas 27..29: cuerpo central Lab. 5/6 de 2 pisos y alas de 1 piso
    bloqueLabs356.updateMatrixWorld(true);
    const techoLabs356 = bloqueLabs356.getObjectByName('techo-labs-356');
    const fachadaLabs356 = bloqueLabs356.getObjectByName('fachada-labs-356');
    const entornoLabs356 = bloqueLabs356.getObjectByName('entorno-labs-356');
    expect(techoLabs356).toBeDefined();
    expect(techos).toContain(techoLabs356);
    expect(fachadaLabs356).toBeDefined();
    expect(entornoLabs356).toBeDefined();
    const regLab56 = base.registros.find((r) => r.lugar.id === 'lab-5-6')!;
    expect(new THREE.Box3().setFromObject(regLab56.mallaBase).max.y).toBeGreaterThan(6.5);
    for (const id1Piso of ['a-27', 'a-28', 'a-29', 'lab-3'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id1Piso)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeLessThan(4.5);
    }

    // Bloque A-24, A-25 y A-26: planta en U continua atrás y porche frontal
    bloqueA24.updateMatrixWorld(true);
    const techoA24 = bloqueA24.getObjectByName('techo-bloque-a24');
    const fachadaA24 = bloqueA24.getObjectByName('fachada-bloque-a24');
    const patioA24 = bloqueA24.getObjectByName('patio-a24-26');
    expect(techoA24).toBeDefined();
    expect(techos).toContain(techoA24);
    expect(fachadaA24).toBeDefined();
    expect(patioA24).toBeDefined();
    const regA24 = base.registros.find((r) => r.lugar.id === 'a-24')!;
    const regA25 = base.registros.find((r) => r.lugar.id === 'a-25')!;
    const regA26 = base.registros.find((r) => r.lugar.id === 'a-26')!;
    const boxA24 = new THREE.Box3().setFromObject(regA24.mallaBase);
    const boxA25 = new THREE.Box3().setFromObject(regA25.mallaBase);
    const boxA26 = new THREE.Box3().setFromObject(regA26.mallaBase);
    expect(boxA25.min.z).toBeCloseTo(boxA24.min.z, 1);
    expect(boxA25.max.z).toBeLessThan(boxA24.max.z - 10.0);
    expect(boxA26.min.z).toBeCloseTo(boxA24.min.z, 1);
    expect(boxA26.max.z).toBeCloseTo(boxA24.max.z, 1);

    // Bloque A-30 a 39, Control de Estudios, Bienestar Estudiantil y Baños Norte
    bloqueA30.updateMatrixWorld(true);
    const techoA30 = bloqueA30.getObjectByName('techo-bloque-a30');
    const techoBanosNorte = bloqueA30.getObjectByName('techo-banos-norte');
    const portalA30 = bloqueA30.getObjectByName('portal-a30-39');
    const banosNorteObj = bloqueA30.getObjectByName('banos-norte-bloque');
    const fachadaOesteA30 = bloqueA30.getObjectByName('fachada-oeste-control-bienestar');
    expect(techoA30).toBeDefined();
    expect(techoBanosNorte).toBeDefined();
    expect(techos).toContain(techoA30);
    expect(techos).toContain(techoBanosNorte);
    expect(portalA30).toBeDefined();
    expect(banosNorteObj).toBeDefined();
    expect(fachadaOesteA30).toBeDefined();
    for (const id of ['a-30-39', 'control-estudios', 'bienestar-estudiantil'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(11.5);
    }
    const regA30 = base.registros.find((r) => r.lugar.id === 'a-30-39')!;
    const regBanosNorte = base.registros.find((r) => r.lugar.id === 'banos-norte')!;
    const boxA30 = new THREE.Box3().setFromObject(regA30.mallaBase);
    const boxBanosNorte = new THREE.Box3().setFromObject(regBanosNorte.mallaBase);
    expect(boxBanosNorte.max.y).toBeLessThan(6.0);
    expect(boxA30.max.x).toBeLessThanOrEqual(boxBanosNorte.min.x + 0.5);

    // Sala de Conferencias II y A-40..42: 2 pisos, galería sur retranqueada, escalera este y plazoleta
    salaConf2.updateMatrixWorld(true);
    const techoSC2 = salaConf2.getObjectByName('techo-sala-conf-2');
    const galeriaSC2 = salaConf2.getObjectByName('galeria-sala-conf-2');
    const escSC2 = salaConf2.getObjectByName('escalera-sala-conf-2');
    const plazaSC2 = salaConf2.getObjectByName('plaza-sala-conf-2');
    const cafNorteObj = salaConf2.getObjectByName('cafetin-norte-bloque');
    const techoCafNorte = salaConf2.getObjectByName('techo-cafetin-norte');
    expect(techoSC2).toBeDefined();
    expect(techos).toContain(techoSC2);
    expect(techoCafNorte).toBeDefined();
    expect(techos).toContain(techoCafNorte);
    expect(cafNorteObj).toBeDefined();
    expect(galeriaSC2).toBeDefined();
    expect(escSC2).toBeDefined();
    expect(plazaSC2).toBeDefined();
    for (const id of ['sala-conferencias-2', 'a-40', 'a-41', 'a-42'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(7.5);
    }
    const regCafNorte = base.registros.find((r) => r.lugar.id === 'cafetin-norte')!;
    const regSC2 = base.registros.find((r) => r.lugar.id === 'sala-conferencias-2')!;
    const boxCafNorte = new THREE.Box3().setFromObject(regCafNorte.mallaBase);
    const boxSC2 = new THREE.Box3().setFromObject(regSC2.mallaBase);
    expect(boxCafNorte.max.y).toBeLessThan(4.0);
    expect(boxCafNorte.max.x).toBeLessThanOrEqual(boxSC2.min.x + 1);
    const regA41 = base.registros.find((r) => r.lugar.id === 'a-41')!;
    const regA42 = base.registros.find((r) => r.lugar.id === 'a-42')!;
    const [, maxZSurA41] = aMundo(328, 60);
    expect(new THREE.Box3().setFromObject(regA41.mallaBase).max.z).toBeLessThan(maxZSurA41 - 2.0);
    expect(new THREE.Box3().setFromObject(regA42.mallaBase).max.z).toBeGreaterThanOrEqual(maxZSurA41 - 0.5);
    expect(regSC2.lugar.piso).toBe(1);

    // Aulas centro-sur A-05..A-14 (ambos bloques en 1 piso), pasillo con pérgola y plaza de espera A-12/13
    aulasCentroSur.updateMatrixWorld(true);
    const techoA1014 = aulasCentroSur.getObjectByName('techo-aulas-10-14');
    const techoA0509 = aulasCentroSur.getObjectByName('techo-aulas-05-09');
    const fachadaA1014 = aulasCentroSur.getObjectByName('fachada-aulas-10-14');
    const fachadaA0509 = aulasCentroSur.getObjectByName('fachada-aulas-05-09');
    const pasilloAulas = aulasCentroSur.getObjectByName('pasillo-aulas-centro');
    const plazaEsperaA12 = aulasCentroSur.getObjectByName('plaza-espera-a12-13');
    expect(techoA1014).toBeDefined();
    expect(techoA0509).toBeDefined();
    expect(techos).toContain(techoA1014);
    expect(techos).toContain(techoA0509);
    expect(fachadaA1014).toBeDefined();
    expect(fachadaA0509).toBeDefined();
    expect(pasilloAulas).toBeDefined();
    expect(plazaEsperaA12).toBeDefined();
    for (const id of ['a-05', 'a-06'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeLessThan(4.2);
    }
    const regA12 = base.registros.find((r) => r.lugar.id === 'a-12')!;
    const boxA12 = new THREE.Box3().setFromObject(regA12.mallaBase);
    const boxPlazaEspera = new THREE.Box3().setFromObject(plazaEsperaA12!);
    const boxPasillo = new THREE.Box3().setFromObject(pasilloAulas!);
    expect(boxPlazaEspera.max.x).toBeLessThanOrEqual(boxA12.min.x + 1);
    expect(boxPasillo.max.x - boxPasillo.min.x).toBeGreaterThan(25);

    // Cafetín grande, Comedor, Baños con bebederos, Muro 25 Aniversario y Plaza de mesas
    cafetinComedor.updateMatrixWorld(true);
    const muro25Obj = cafetinComedor.getObjectByName('muro-25-aniversario');
    const comedorObj = cafetinComedor.getObjectByName('comedor-edificio');
    const techoComObj = cafetinComedor.getObjectByName('techo-comedor');
    const cafetinPabObj = cafetinComedor.getObjectByName('cafetin-pabellon');
    const techoCafObj = cafetinComedor.getObjectByName('techo-cafetin');
    const banosComObj = cafetinComedor.getObjectByName('banos-comedor-bloque');
    const techoBanObj = cafetinComedor.getObjectByName('techo-banos-comedor');
    const plazaMesasObj = cafetinComedor.getObjectByName('plaza-mesas-cafetin');
    const jardinDistObj = cafetinComedor.getObjectByName('jardin-distribuidor-cafetin');
    const churuatasObj = cafetinComedor.getObjectByName('churuatas-cafetin');
    expect(muro25Obj).toBeDefined();
    expect(comedorObj).toBeDefined();
    expect(techoComObj).toBeDefined();
    expect(cafetinPabObj).toBeDefined();
    expect(techoCafObj).toBeDefined();
    expect(banosComObj).toBeDefined();
    expect(techoBanObj).toBeDefined();
    expect(plazaMesasObj).toBeDefined();
    expect(jardinDistObj).toBeDefined();
    expect(churuatasObj).toBeDefined();
    expect(techos).toContain(techoComObj);
    expect(techos).toContain(techoCafObj);
    expect(techos).toContain(techoBanObj);
    const regCafetin = base.registros.find((r) => r.lugar.id === 'cafetin-sur')!;
    expect(new THREE.Box3().setFromObject(regCafetin.mallaBase).max.y).toBeLessThan(1.0);
    const boxMuro25 = new THREE.Box3().setFromObject(muro25Obj!);
    const boxComedor = new THREE.Box3().setFromObject(techoComObj!);
    const boxTechoCaf = new THREE.Box3().setFromObject(techoCafObj!);
    const boxBanosCom = new THREE.Box3().setFromObject(banosComObj!);
    const boxCafetinBase = new THREE.Box3().setFromObject(regCafetin.mallaBase);
    const boxJardinDist = new THREE.Box3().setFromObject(jardinDistObj!);
    const boxChuruatas = new THREE.Box3().setFromObject(churuatasObj!);
    expect(boxMuro25.max.z).toBeLessThan(boxComedor.min.z + 2);
    expect(boxBanosCom.min.x).toBeGreaterThan(boxComedor.max.x);
    expect(boxTechoCaf.min.z).toBeGreaterThanOrEqual(boxComedor.max.z - 2.0);
    expect(boxBanosCom.max.z).toBeLessThanOrEqual(boxCafetinBase.min.z + 2.0);
    expect(boxJardinDist.min.x).toBeGreaterThanOrEqual(boxCafetinBase.max.x - 1);
    expect(boxChuruatas.min.x).toBeGreaterThan(boxCafetinBase.max.x);

    // Puente sobre la quebrada + complejo de Canchas (exterior, calistenia, techada, gradas, oficina/duchas)
    puenteCanchas.updateMatrixWorld(true);
    const puenteObj = puenteCanchas.getObjectByName('puente-quebrada');
    const muroObj = puenteCanchas.getObjectByName('muro-piedra-quebrada');
    const canchaExtObj = puenteCanchas.getObjectByName('cancha-basquet-exterior');
    const calisteniaObj = puenteCanchas.getObjectByName('gimnasio-calistenia');
    const techoGranObj = puenteCanchas.getObjectByName('techo-gran-cancha');
    const gradasObj = puenteCanchas.getObjectByName('gradas-canchas');
    const ofiObj = puenteCanchas.getObjectByName('oficina-duchas-canchas');
    const techoOfiObj = puenteCanchas.getObjectByName('techo-oficina-duchas');
    expect(puenteObj).toBeDefined();
    expect(muroObj).toBeUndefined();
    expect(canchaExtObj).toBeDefined();
    expect(calisteniaObj).toBeDefined();
    expect(techoGranObj).toBeDefined();
    expect(gradasObj).toBeDefined();
    expect(ofiObj).toBeDefined();
    expect(techoOfiObj).toBeDefined();
    expect(techos).toContain(techoOfiObj);
    expect(new THREE.Box3().setFromObject(puenteObj!).max.y).toBeGreaterThan(2.0);
    const boxTechoGran = new THREE.Box3().setFromObject(techoGranObj!);
    const boxCanchaExt = new THREE.Box3().setFromObject(canchaExtObj!);
    const boxCalistenia = new THREE.Box3().setFromObject(calisteniaObj!);
    const boxGradas = new THREE.Box3().setFromObject(gradasObj!);
    const boxOfi = new THREE.Box3().setFromObject(ofiObj!);
    expect(boxTechoGran.max.y).toBeGreaterThan(11.0);
    expect(boxCanchaExt.max.z).toBeLessThan(boxTechoGran.min.z + 1);
    expect(boxCanchaExt.max.z - boxCanchaExt.min.z).toBeGreaterThan(
      (boxCanchaExt.max.x - boxCanchaExt.min.x) * 1.4,
    );
    expect(boxCalistenia.max.z - boxCalistenia.min.z).toBeGreaterThan(boxCalistenia.max.x - boxCalistenia.min.x);
    expect(boxCalistenia.max.x).toBeLessThan(boxCanchaExt.min.x + 1);
    expect(boxOfi.min.x).toBeGreaterThan(boxGradas.max.x - 1);
    expect(boxOfi.min.z).toBeGreaterThanOrEqual(boxTechoGran.min.z);

    // Vicerrectorado Extensión / Decanato Humanidades (2 pisos) + patio en U + Secretaría / RR. HH. / Aula Extensión (1 piso)
    extensionHumanidades.updateMatrixWorld(true);
    const techoVice = extensionHumanidades.getObjectByName('techo-vice-extension');
    const techoSec = extensionHumanidades.getObjectByName('techo-secretaria-rrhh');
    const techoAulaExt = extensionHumanidades.getObjectByName('techo-aula-extension');
    expect(techoVice).toBeDefined();
    expect(techoSec).toBeDefined();
    expect(techoAulaExt).toBeDefined();
    expect(techos).toContain(techoVice);
    expect(techos).toContain(techoSec);
    expect(techos).toContain(techoAulaExt);
    expect(extensionHumanidades.getObjectByName('escalera-vice-extension')).toBeDefined();
    expect(extensionHumanidades.getObjectByName('patio-extension')).toBeDefined();
    expect(extensionHumanidades.getObjectByName('puertas-secretaria-rrhh')).toBeDefined();
    const boxVice = new THREE.Box3().setFromObject(techoVice!);
    const boxAulaExt = new THREE.Box3().setFromObject(techoAulaExt!);
    expect(boxVice.max.y).toBeGreaterThan(boxAulaExt.max.y + 3.0);
    for (const id of ['vicerrectorado-extension', 'decanato-humanidades'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(7.5);
    }
    for (const id of ['secretaria-general', 'recursos-humanos', 'aula-extension'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeLessThan(4.2);
    }
    const regVice = base.registros.find((r) => r.lugar.id === 'vicerrectorado-extension')!;
    const boxViceBase = new THREE.Box3().setFromObject(regVice.mallaBase);
    const maxZCafetin = new THREE.Box3().setFromObject(regCafetin.mallaBase).max.z;
    expect(boxViceBase.min.z).toBeGreaterThan(maxZCafetin + 14.0);
    const boxPlazaMesas = new THREE.Box3().setFromObject(plazaMesasObj!);
    expect(boxPlazaMesas.max.z).toBeGreaterThan(maxZCafetin + 8.0);
    expect(boxPlazaMesas.min.x).toBeLessThan(boxViceBase.min.x);
    expect(boxChuruatas.min.z).toBeGreaterThan(maxZCafetin);
    expect(boxChuruatas.max.z).toBeLessThan(boxViceBase.min.z);
    const regInnovar = base.registros.find((r) => r.lugar.id === 'innovar')!;
    const boxInnovar = new THREE.Box3().setFromObject(regInnovar.mallaBase);
    const regAulaExt = base.registros.find((r) => r.lugar.id === 'aula-extension')!;
    const boxAulaExtBase = new THREE.Box3().setFromObject(regAulaExt.mallaBase);
    expect(boxInnovar.min.z).toBeGreaterThan(boxAulaExtBase.max.z + 8.0);
    expect(boxInnovar.min.x).toBeLessThan(boxAulaExtBase.max.x);
    let usaTejaSec = false;
    techoSec!.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material === mat.tejaSec) {
        usaTejaSec = true;
      }
    });
    expect(usaTejaSec).toBe(false);

    // Bloque A-01 a 04 / Lab. 4 / Decanatos: techo curvo continuo, esquina SW retranqueada y Lab. 4 al sur
    bloqueA01.updateMatrixWorld(true);
    bloqueA01.updateMatrixWorld(true);
    const techoBloqueA01 = bloqueA01.getObjectByName('techo-bloque-a01');
    expect(techoBloqueA01).toBeDefined();
    expect(techos).toContain(techoBloqueA01);
    const boxTechoA01 = new THREE.Box3().setFromObject(techoBloqueA01!);
    expect(boxTechoA01.max.y).toBeGreaterThan(13.5);
    expect(boxTechoA01.max.y).toBeLessThan(14.5);
    expect(bloqueA01.getObjectByName('corredor-norte-a01-04')).toBeDefined();
    const escA01 = bloqueA01.getObjectByName('escalera-a01-04');
    const entLab4 = bloqueA01.getObjectByName('entrada-lab-4');
    const jaulaLab4 = bloqueA01.getObjectByName('jaula-ac-lab4');
    expect(escA01).toBeDefined();
    expect(entLab4).toBeDefined();
    expect(jaulaLab4).toBeDefined();
    const [xCentroA01, zCentroA01] = aMundo(564, 618);
    const [xRetorno, zRetranqueoLab4] = aMundo(548, 630);
    expect(new THREE.Box3().setFromObject(escA01!).min.x).toBeLessThan(xCentroA01);
    expect(new THREE.Box3().setFromObject(entLab4!).max.z).toBeGreaterThan(zCentroA01);
    expect(new THREE.Box3().setFromObject(entLab4!).min.x).toBeLessThanOrEqual(xRetorno + 1);
    expect(new THREE.Box3().setFromObject(jaulaLab4!).max.z).toBeGreaterThan(zRetranqueoLab4);
    for (const id of ['cst', 'decanato-derecho'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      const [, minZNorte] = aMundo(cajaDe(reg.lugar.poligono).minX, cajaDe(reg.lugar.poligono).minY);
      expect(new THREE.Box3().setFromObject(reg.mallaBase).min.z).toBeGreaterThan(minZNorte + 2.0);
    }
    const regCst = base.registros.find((r) => r.lugar.id === 'cst')!;
    const regDecEGSep = base.registros.find((r) => r.lugar.id === 'decanato-estudios-generales')!;
    expect(new THREE.Box3().setFromObject(regCst.mallaBase).min.z).toBeGreaterThan(
      new THREE.Box3().setFromObject(regDecEGSep.mallaBase).max.z + 6.5,
    );
    const regLab4 = base.registros.find((r) => r.lugar.id === 'lab-4')!;
    const regA01 = base.registros.find((r) => r.lugar.id === 'a-01-04')!;
    expect(new THREE.Box3().setFromObject(regA01.mallaBase).max.z).toBeGreaterThan(
      new THREE.Box3().setFromObject(regLab4.mallaBase).max.z + 3.5,
    );

    // INNOVAR/PEV/Consejo Superior: 2 pisos en piedra arenisca, loggia abierta y techo > 9 m
    innovarPev.updateMatrixWorld(true);
    const techoInnovar = innovarPev.getObjectByName('techo-innovar-pev');
    expect(techoInnovar).toBeDefined();
    expect(techos).toContain(techoInnovar);
    expect(new THREE.Box3().setFromObject(techoInnovar!).max.y).toBeGreaterThan(9.0);
    expect(innovarPev.getObjectByName('loggia-innovar-pev')).toBeDefined();
    expect(innovarPev.getObjectByName('fachada-piedra-innovar')).toBeDefined();
    for (const id of ['innovar', 'pev', 'consejo-superior'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(reg.colorNormal).toBe('#B39872');
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(7.5);
    }

    // Biblioteca/Idiomas/Serv. Comunitario (1 piso) vs Rectorado/Uniradio (2 pisos + escalera este)
    bibliotecaRectorado.updateMatrixWorld(true);
    const techoBib = bibliotecaRectorado.getObjectByName('techo-biblioteca');
    const techoIdiom = bibliotecaRectorado.getObjectByName('techo-centro-idiomas');
    const techoRect = bibliotecaRectorado.getObjectByName('techo-rectorado-uniradio');
    expect(techoBib).toBeDefined();
    expect(techoIdiom).toBeDefined();
    expect(techoRect).toBeDefined();
    expect(techos).toContain(techoBib);
    expect(techos).toContain(techoIdiom);
    expect(techos).toContain(techoRect);
    const boxBib = new THREE.Box3().setFromObject(techoBib!);
    const boxIdiom = new THREE.Box3().setFromObject(techoIdiom!);
    const boxRect = new THREE.Box3().setFromObject(techoRect!);
    expect(boxRect.max.y).toBeGreaterThan(boxBib.max.y + 3.0);
    expect(boxRect.max.y).toBeGreaterThan(boxIdiom.max.y + 3.0);

    expect(bibliotecaRectorado.getObjectByName('ventanal-biblioteca')).toBeDefined();
    expect(bibliotecaRectorado.getObjectByName('galeria-servicio-comunitario')).toBeDefined();
    expect(bibliotecaRectorado.getObjectByName('patio-biblioteca')).toBeDefined();
    const escRect = bibliotecaRectorado.getObjectByName('escalera-rectorado');
    const ventRadio = bibliotecaRectorado.getObjectByName('ventana-uniradio');
    expect(escRect).toBeDefined();
    expect(ventRadio).toBeDefined();
    const [xEsteRect, zNorteRect] = aMundo(452, 232);
    expect(new THREE.Box3().setFromObject(escRect!).min.x).toBeGreaterThanOrEqual(xEsteRect - 0.5);
    expect(new THREE.Box3().setFromObject(ventRadio!).min.z).toBeLessThan(zNorteRect);

    base.grupo.updateMatrixWorld(true);
    for (const id of ['biblioteca', 'centro-idiomas', 'servicio-comunitario'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeLessThan(4.5);
    }
    for (const id of ['rectorado', 'uniradio'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id)!;
      expect(new THREE.Box3().setFromObject(reg.mallaBase).max.y).toBeGreaterThan(7.5);
    }
    const regServ = base.registros.find((r) => r.lugar.id === 'servicio-comunitario')!;
    const [minXServ] = aMundo(cajaDe(regServ.lugar.poligono).minX, cajaDe(regServ.lugar.poligono).minY);
    expect(Math.abs(new THREE.Box3().setFromObject(regServ.mallaBase).min.x - minXServ)).toBeLessThan(0.2);

    // Copiado y Baños: techos escalonados (Baños más alto detrás), escalera en L, mampara y cantero al oeste
    copiadoBanos.updateMatrixWorld(true);
    const techoCopiado = copiadoBanos.getObjectByName('techo-centro-copiado');
    const techoBanos = copiadoBanos.getObjectByName('techo-banos-copiado');
    expect(techoCopiado).toBeDefined();
    expect(techoBanos).toBeDefined();
    expect(techos).toContain(techoCopiado);
    expect(techos).toContain(techoBanos);
    const boxCopiado = new THREE.Box3().setFromObject(techoCopiado!);
    const boxBanos = new THREE.Box3().setFromObject(techoBanos!);
    expect(boxBanos.max.y).toBeGreaterThan(boxCopiado.max.y + 0.8);
    expect(copiadoBanos.getObjectByName('escaleras-copiado')).toBeDefined();

    const mampara = copiadoBanos.getObjectByName('mampara-banos');
    const cantero = copiadoBanos.getObjectByName('cantero-banos');
    expect(mampara).toBeDefined();
    expect(cantero).toBeDefined();
    const [xOesteBanos] = aMundo(477, 264);
    const boxMampara = new THREE.Box3().setFromObject(mampara!);
    const boxCantero = new THREE.Box3().setFromObject(cantero!);
    expect(boxMampara.min.x).toBeLessThan(xOesteBanos);
    expect(boxCantero.max.x).toBeLessThan(xOesteBanos + 0.2);

    const regCopiado = base.registros.find((r) => r.lugar.id === 'centro-copiado')!;
    const regBanos = base.registros.find((r) => r.lugar.id === 'banos-copiado')!;
    const boxMuroCop = new THREE.Box3().setFromObject(regCopiado.mallaBase);
    const boxMuroBan = new THREE.Box3().setFromObject(regBanos.mallaBase);
    expect(boxMuroCop.max.z - boxMuroCop.min.z).toBeLessThan((boxMuroBan.max.z - boxMuroBan.min.z) * 0.78);

    // Aula Abierta: plataforma abierta (no caja cerrada) + techo abierto + 3 bancos al norte
    aulaAbierta.updateMatrixWorld(true);
    const techoAula = aulaAbierta.getObjectByName('techo-aula-abierta');
    expect(techoAula).toBeDefined();
    expect(techos).toContain(techoAula);

    const [, zNorteAula] = aMundo(579, 314);
    const [, zSurSalaConf1] = aMundo(609, 248);
    for (const idBanca of ['banca-parque-aula-1', 'banca-parque-aula-2', 'banca-parque-aula-3'] as const) {
      const banca = aulaAbierta.getObjectByName(idBanca);
      expect(banca).toBeDefined();
      const boxBanca = new THREE.Box3().setFromObject(banca!);
      expect(boxBanca.max.z).toBeLessThan(zNorteAula);
      expect(boxBanca.min.z).toBeGreaterThan(zSurSalaConf1);
    }

    const regAula = base.registros.find((r) => r.lugar.id === 'aula-abierta')!;
    const boxAula = new THREE.Box3().setFromObject(regAula.mallaBase);
    expect(boxAula.max.y).toBeLessThan(1.2);
    const posAula = regAula.mallaBase.geometry.getAttribute('position');
    let tapasAula = 0;
    for (let i = 0; i < posAula.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(posAula, i);
      const b = new THREE.Vector3().fromBufferAttribute(posAula, i + 1);
      const c = new THREE.Vector3().fromBufferAttribute(posAula, i + 2);
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      if (n.y > 0.9) tapasAula++;
    }
    expect(tapasAula).toBeGreaterThanOrEqual(2);

    // Losa roja de Administración existe y tiene tapa superior sólida alrededor de METROS_POR_PISO + 0.17
    sector1.updateMatrixWorld(true);
    const losaRoja = sector1.getObjectByName('techo-losa-roja-admin') as THREE.Mesh | undefined;
    expect(losaRoja).toBeInstanceOf(THREE.Mesh);
    const boxLosa = new THREE.Box3().setFromObject(losaRoja!);
    expect(boxLosa.max.y).toBeCloseTo(METROS_POR_PISO + 0.17, 2);
    const posLosa = losaRoja!.geometry.getAttribute('position');
    let tapasArribaLosa = 0;
    for (let i = 0; i < posLosa.count; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(posLosa, i);
      const b = new THREE.Vector3().fromBufferAttribute(posLosa, i + 1);
      const c = new THREE.Vector3().fromBufferAttribute(posLosa, i + 2);
      const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
      if (n.y > 0.9) tapasArribaLosa++;
    }
    expect(tapasArribaLosa).toBeGreaterThanOrEqual(4);

    // Caja y Administración retranquean al sur; Seguridad retranquea al oeste y queda al este de Administración
    base.grupo.updateMatrixWorld(true);
    for (const id of ['caja', 'administracion'] as const) {
      const reg = base.registros.find((r) => r.lugar.id === id);
      expect(reg).toBeDefined();
      const cajaPoligono = cajaDe(reg!.lugar.poligono);
      const [, maxZTecho] = aMundo(cajaPoligono.maxX, cajaPoligono.maxY);
      const boxMuro = new THREE.Box3().setFromObject(reg!.mallaBase);
      expect(boxMuro.max.z).toBeLessThan(maxZTecho - 3.5);
    }

    const regAdmin = base.registros.find((r) => r.lugar.id === 'administracion')!;
    const regSeg = base.registros.find((r) => r.lugar.id === 'seguridad')!;
    const cajaAdmin = cajaDe(regAdmin.lugar.poligono);
    const cajaSeg = cajaDe(regSeg.lugar.poligono);
    expect(cajaSeg.minX).toBeGreaterThanOrEqual(cajaAdmin.maxX);
    expect(cajaSeg.maxX).toBeLessThanOrEqual(920);
    const [minXSeg] = aMundo(cajaSeg.minX, cajaSeg.minY);
    const boxMuroSeg = new THREE.Box3().setFromObject(regSeg.mallaBase);
    expect(boxMuroSeg.min.x).toBeGreaterThan(minXSeg + 2.0);
  });

  it('crearResaltadoSeleccion genera huella, volumen y ancla finitos para edificios, polígonos en L y zonas planas', () => {
    const a26 = LUGARES.find((l) => l.id === 'a-26')!;
    const resEdificio = crearResaltadoSeleccion(a26);
    expect(resEdificio.grupo.getObjectByName('huella-seleccion')).toBeDefined();
    expect(resEdificio.grupo.getObjectByName('volumen-seleccion')).toBeDefined();
    expect(resEdificio.grupo.getObjectByName('ancla-seleccion')).toBeDefined();
    expect(verificarGeometriaFinita(resEdificio.grupo)).toBeGreaterThanOrEqual(8);
    resEdificio.grupo.updateMatrixWorld(true);
    const boxEdificio = new THREE.Box3().setFromObject(resEdificio.grupo);
    expect(boxEdificio.max.y).toBeGreaterThan(alturaMetros3D(a26));
    expect(resEdificio.alturaAnclaPin).toBeGreaterThan(boxEdificio.max.y - 0.5);
    resEdificio.actualizarPulso(1000, false);
    resEdificio.actualizarPulso(1000, true);
    resEdificio.disponer();

    const biblioteca = LUGARES.find((l) => l.id === 'biblioteca')!;
    const resL = crearResaltadoSeleccion(biblioteca);
    expect(resL.grupo.getObjectByName('huella-seleccion')).toBeDefined();
    expect(resL.grupo.getObjectByName('volumen-seleccion')).toBeDefined();
    expect(verificarGeometriaFinita(resL.grupo)).toBeGreaterThanOrEqual(8);
    resL.disponer();

    const aulaMagna = LUGARES.find((l) => l.id === 'aula-magna')!;
    const resPlano = crearResaltadoSeleccion(aulaMagna);
    expect(resPlano.grupo.getObjectByName('huella-seleccion')).toBeDefined();
    expect(resPlano.grupo.getObjectByName('volumen-seleccion')).toBeUndefined();
    expect(resPlano.grupo.getObjectByName('ancla-seleccion')).toBeDefined();
    expect(verificarGeometriaFinita(resPlano.grupo)).toBeGreaterThanOrEqual(6);
    resPlano.disponer();
  });

  it('VISOR_MAPA_3D_HTML es 100 % offline, válido y sin </script> sin escapar', () => {
    expect(VISOR_MAPA_3D_HTML).toContain('<!DOCTYPE html>');
    // Los enlaces del aviso legal de esbuild son comentarios, no recursos remotos.
    const ejecutable = VISOR_MAPA_3D_HTML.replace(/\/\*! Bundled license information:[\s\S]*?\*\//g, '');
    const urls = ejecutable.match(/https?:\/\/[^\s"'`)\\]+/gi) ?? [];
    const urlsExternas = urls.filter((u) => !u.startsWith('http://www.w3.org/'));
    expect(urlsExternas).toEqual([]);
    const inicioScript = VISOR_MAPA_3D_HTML.indexOf('<script>');
    const finScript = VISOR_MAPA_3D_HTML.lastIndexOf('</script>');
    expect(inicioScript).toBeGreaterThan(0);
    expect(finScript).toBeGreaterThan(inicioScript);
    const cuerpoJs = VISOR_MAPA_3D_HTML.slice(inicioScript + 8, finScript);
    expect(cuerpoJs).not.toMatch(/<\/script/i);
    expect(cuerpoJs.length).toBeGreaterThan(50_000);
  });
});
