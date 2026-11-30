import * as THREE from 'three';

import { LUGARES } from '../datos/campus';
import { cajaDe, centroDe } from '../geometria';
import type { Lugar, TipoLugar } from '../types';
import {
  ANCLA_ENTRADA,
  COLOR_ATENUADO,
  COLOR_CATEGORIA,
  COLOR_ESTUCO,
  COLOR_FONDO_ESCENA,
  COLOR_HIERRO_NEGRO,
  COLOR_MADERA_OSCURA,
  COLOR_SELECCION,
  COLOR_TEJA_CUMBRERA,
  COLOR_TEJA_HITO,
  COLOR_TEJA_SEC,
  COLOR_VIDRIO_OSCURO,
  COLOR_ZOCALO_UNIMAR,
  ESCALA,
  aMundo,
  alturaMetros3D,
  calcularDeltaPanMundo,
  etiqueta3DDe,
  tier3DDe,
  type ComandoMapa3D,
  type EventoMapa3D,
} from './constantes';
import { construirAulaAbierta } from './aulaAbierta';
import { construirAulaMagna } from './aulaMagna';
import { construirAulasCentroSur } from './aulasCentroSur';
import { crearMaterialesPeatonales, unirCaminerias } from './caminerias';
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
import { construirCopiadoBanos } from './copiadoBanos';
import { construirBaseCampus, type RegistroLugarMesh } from './edificiosBase';
import { construirEstacionamientoEstudiantes } from './estacionamientoEstudiantes';
import { construirExtensionHumanidades } from './extensionHumanidades';
import { construirInnovarPev } from './innovarPev';
import { agruparDecoracionEstatica } from './agruparDecoracion';
import { construirJardinCentral } from './jardinCentral';
import { construirPlazaBiblioteca } from './plazaBiblioteca';
import { construirPuenteCanchas } from './puenteCanchas';
import { crearResaltadoSeleccion, type ResaltadoSeleccion } from './resaltadoSeleccion';
import { construirSalaConferencias2 } from './salaConferencias2';
import { construirSector1, type MaterialesSector1 } from './sector1';

export interface ControladorMapa3D {
  ejecutar: (comando: ComandoMapa3D) => void;
  destruir: () => void;
}

interface EtiquetaAncla {
  id: string;
  tipo: string;
  tier: 1 | 2 | 3;
  prioridad: number;
  etiqueta: string;
  posicion: THREE.Vector3;
  el: HTMLDivElement;
}

const YAW_INICIAL = (-28 * Math.PI) / 180;
const PITCH_3D = (50 * Math.PI) / 180;
const PITCH_2D = (2.5 * Math.PI) / 180;
const DIST_INICIAL = 242;
const DIST_MIN = 38;
const DIST_MAX = 330;
const LIMITE_PAN_X = 225;
const LIMITE_PAN_Z = 135;

export function montarMapa3D(
  contenedor: HTMLElement,
  callbacks: {
    onSelect?: (id: string | null) => void;
    onCamera?: (info: Extract<EventoMapa3D, { type: 'camera' }>) => void;
  } = {},
): ControladorMapa3D {
  const anchoInit = Math.max(1, contenedor.clientWidth || 360);
  const altoInit = Math.max(1, contenedor.clientHeight || 640);
  let movimientoReducido = false;

  const escena = new THREE.Scene();
  escena.background = new THREE.Color(COLOR_FONDO_ESCENA);
  escena.fog = new THREE.Fog(COLOR_FONDO_ESCENA, 340, 560);

  const camara = new THREE.PerspectiveCamera(38, anchoInit / altoInit, 1, 900);

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1));
  renderer.setSize(anchoInit, altoInit);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';

  contenedor.innerHTML = '';
  contenedor.style.position = 'relative';
  contenedor.style.overflow = 'hidden';
  contenedor.appendChild(renderer.domElement);

  // Capa DOM de etiquetas y pin de selección
  const capaEtiquetas = document.createElement('div');
  capaEtiquetas.style.position = 'absolute';
  capaEtiquetas.style.inset = '0';
  capaEtiquetas.style.pointerEvents = 'none';
  capaEtiquetas.style.overflow = 'hidden';
  capaEtiquetas.style.fontFamily =
    "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  contenedor.appendChild(capaEtiquetas);

  // Iluminación caribeña soleada y alegre (sombras luminosas para realzar low-poly)
  const hemi = new THREE.HemisphereLight('#FFFDF2', '#97CE80', 1.08);
  escena.add(hemi);

  const sol = new THREE.DirectionalLight('#FFF2D4', 1.55);
  sol.position.set(140, 210, 95);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.near = 40;
  sol.shadow.camera.far = 480;
  sol.shadow.camera.left = -180;
  sol.shadow.camera.right = 180;
  sol.shadow.camera.top = 150;
  sol.shadow.camera.bottom = -150;
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.06;
  escena.add(sol);

  const relleno = new THREE.DirectionalLight('#C4E2FF', 0.5);
  relleno.position.set(-120, 90, -100);
  escena.add(relleno);

  // Materiales low-poly limpios y cálidos (sin texturas fotográficas ruidosas)
  const materiales: MaterialesSector1 = {
    ...crearMaterialesPeatonales(),
    estuco: new THREE.MeshStandardMaterial({
      color: COLOR_ESTUCO,
      roughness: 0.84,
    }),
    zocalo: new THREE.MeshStandardMaterial({
      color: COLOR_ZOCALO_UNIMAR,
      roughness: 0.72,
    }),
    tejaHito: new THREE.MeshStandardMaterial({
      color: COLOR_TEJA_HITO,
      roughness: 0.72,
      flatShading: true,
    }),
    tejaCumbrera: new THREE.MeshStandardMaterial({
      color: COLOR_TEJA_CUMBRERA,
      roughness: 0.68,
      flatShading: true,
    }),
    tejaSec: new THREE.MeshStandardMaterial({
      color: COLOR_TEJA_SEC,
      roughness: 0.78,
      flatShading: true,
    }),
    madera: new THREE.MeshStandardMaterial({
      color: COLOR_MADERA_OSCURA,
      roughness: 0.8,
    }),
    hierro: new THREE.MeshStandardMaterial({
      color: COLOR_HIERRO_NEGRO,
      roughness: 0.5,
      metalness: 0.35,
    }),
    vidrio: new THREE.MeshStandardMaterial({
      color: COLOR_VIDRIO_OSCURO,
      roughness: 0.24,
      metalness: 0.25,
    }),
    tronco: new THREE.MeshStandardMaterial({ color: '#8F6444', roughness: 0.9, flatShading: true }),
    copaOscura: new THREE.MeshStandardMaterial({ color: '#3E8E46', roughness: 0.85, flatShading: true }),
    copaClara: new THREE.MeshStandardMaterial({ color: '#62B551', roughness: 0.82, flatShading: true }),
    copaBrillante: new THREE.MeshStandardMaterial({ color: '#78C759', roughness: 0.8, flatShading: true }),
    copaFlor: new THREE.MeshStandardMaterial({ color: '#F27649', roughness: 0.78, flatShading: true }),
    palma: new THREE.MeshStandardMaterial({ color: '#5DC24E', roughness: 0.8, flatShading: true }),
    llanta: new THREE.MeshStandardMaterial({ color: '#242C36', roughness: 0.88 }),
  };

  const techosColoniales: THREE.Object3D[] = [];
  const registrarTecho = (obj: THREE.Object3D) => {
    techosColoniales.push(obj);
  };

  const base = construirBaseCampus(materiales, registrarTecho);
  const sector1 = construirSector1(materiales, registrarTecho);
  const aulaAbierta = construirAulaAbierta(materiales, registrarTecho);
  const copiadoBanos = construirCopiadoBanos(materiales, registrarTecho);
  const bibliotecaRectorado = construirBibliotecaRectorado(materiales, registrarTecho);
  const innovarPev = construirInnovarPev(materiales, registrarTecho);
  const bloqueA01 = construirBloqueA01(materiales, registrarTecho);
  const extensionHumanidades = construirExtensionHumanidades(materiales, registrarTecho);
  const puenteCanchas = construirPuenteCanchas(materiales, registrarTecho);
  const cafetinComedor = construirCafetinComedor(materiales, registrarTecho);
  const aulasCentroSur = construirAulasCentroSur(materiales, registrarTecho);
  const salaConferencias2 = construirSalaConferencias2(materiales, registrarTecho);
  const bloqueA30 = construirBloqueA30(materiales, registrarTecho);
  const bloqueA24 = construirBloqueA24(materiales, registrarTecho);
  const bloqueLabs356 = construirBloqueLabs356(materiales, registrarTecho);
  const bloqueSalaConf1 = construirBloqueSalaConf1(materiales, registrarTecho);
  const bloqueVicerrectorado = construirBloqueVicerrectorado(materiales, registrarTecho);
  const bloqueEmblematico = construirBloqueEmblematico(materiales, registrarTecho);
  const jardinCentral = construirJardinCentral(materiales, registrarTecho);
  const cafetinEste = construirCafetinEste(materiales, registrarTecho);
  const estacionamientoEstudiantes = construirEstacionamientoEstudiantes(materiales, registrarTecho);
  const plazaBiblioteca = construirPlazaBiblioteca(materiales);
  const aulaMagna = construirAulaMagna(materiales);
  escena.add(
    base.grupo,
    sector1,
    aulaAbierta,
    copiadoBanos,
    bibliotecaRectorado,
    innovarPev,
    bloqueA01,
    extensionHumanidades,
    puenteCanchas,
    cafetinComedor,
    aulasCentroSur,
    salaConferencias2,
    bloqueA30,
    bloqueA24,
    bloqueLabs356,
    bloqueSalaConf1,
    bloqueVicerrectorado,
    bloqueEmblematico,
    jardinCentral,
    cafetinEste,
    estacionamientoEstudiantes,
    plazaBiblioteca,
    aulaMagna,
  );

  unirCaminerias(escena, materiales.pavimento);
  agruparDecoracionEstatica(
    escena.children.filter((obj) => obj instanceof THREE.Group),
    new Set([...techosColoniales, ...base.mallasInteractivas]),
  );

  const registrosPorId = new Map<string, RegistroLugarMesh>();
  for (const reg of base.registros) {
    registrosPorId.set(reg.lugar.id, reg);
  }

  // Etiquetas jerárquicas y pin de selección
  const anclas: EtiquetaAncla[] = [];
  const crearSpanEtiqueta = (texto: string, tier: 1 | 2 | 3): HTMLDivElement => {
    const div = document.createElement('div');
    div.textContent = texto;
    div.style.position = 'absolute';
    div.style.left = '0';
    div.style.top = '0';
    div.style.whiteSpace = 'pre-line';
    div.style.textAlign = 'center';
    div.style.lineHeight = '1.15';
    div.style.fontWeight = tier === 1 ? '700' : '600';
    div.style.fontSize = tier === 1 ? '12px' : tier === 2 ? '11px' : '10.5px';
    div.style.color = tier === 1 ? '#0F172A' : '#1E293B';
    div.style.textShadow =
      '0 0 4px rgba(255,255,255,0.96), 0 0 4px rgba(255,255,255,0.96), 0 1px 2px rgba(255,255,255,0.95)';
    div.style.display = 'none';
    capaEtiquetas.appendChild(div);
    return div;
  };

  {
    const [ex, ez] = aMundo(ANCLA_ENTRADA.x, ANCLA_ENTRADA.y);
    anclas.push({
      id: ANCLA_ENTRADA.id,
      tipo: 'ENTRADA',
      tier: ANCLA_ENTRADA.tier,
      prioridad: ANCLA_ENTRADA.prioridad,
      etiqueta: ANCLA_ENTRADA.etiqueta,
      posicion: new THREE.Vector3(ex, ANCLA_ENTRADA.yAltura, ez),
      el: crearSpanEtiqueta(ANCLA_ENTRADA.etiqueta, 1),
    });
  }

  for (const lugar of LUGARES) {
    const [cx, cy] = centroDe(lugar.poligono);
    const [wx, wz] = aMundo(cx, cy);
    const tier = tier3DDe(lugar);
    const etiqueta = etiqueta3DDe(lugar);
    const yAlt = alturaMetros3D(lugar) + (lugar.pisos === 0 ? 0.5 : 2.3);
    anclas.push({
      id: lugar.id,
      tipo: lugar.tipo,
      tier,
      prioridad: tier,
      etiqueta,
      posicion: new THREE.Vector3(wx, yAlt, wz),
      el: crearSpanEtiqueta(etiqueta, tier),
    });
  }

  const pinEl = document.createElement('div');
  pinEl.style.position = 'absolute';
  pinEl.style.left = '0';
  pinEl.style.top = '0';
  pinEl.style.display = 'none';
  pinEl.style.flexDirection = 'column';
  pinEl.style.alignItems = 'center';
  pinEl.style.transform = 'translate(-50%, -100%)';

  const pinInner = document.createElement('div');
  pinInner.style.display = 'flex';
  pinInner.style.flexDirection = 'column';
  pinInner.style.alignItems = 'center';
  pinInner.style.transformOrigin = '50% 100%';

  const pinPill = document.createElement('div');
  pinPill.style.display = 'flex';
  pinPill.style.alignItems = 'center';
  pinPill.style.gap = '5px';
  pinPill.style.padding = '5px 10px';
  pinPill.style.borderRadius = '999px';
  pinPill.style.background = COLOR_SELECCION;
  pinPill.style.border = '2px solid #FFFFFF';
  pinPill.style.boxShadow = '0 6px 16px rgba(13,77,152,0.34), 0 2px 6px rgba(0,0,0,0.18)';
  pinPill.style.color = '#FFFFFF';
  pinPill.style.fontSize = '12px';
  pinPill.style.fontWeight = '600';
  pinPill.style.whiteSpace = 'nowrap';
  const pinIcono = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  pinIcono.setAttribute('width', '13');
  pinIcono.setAttribute('height', '13');
  pinIcono.setAttribute('viewBox', '0 0 256 256');
  pinIcono.setAttribute('fill', '#FFFFFF');
  const pinPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  pinPath.setAttribute(
    'd',
    'M128,16a88.1,88.1,0,0,0-88,88c0,75.3,80,132.17,83.41,134.55a8,8,0,0,0,9.18,0C136,236.17,216,179.3,216,104A88.1,88.1,0,0,0,128,16Zm0,56a32,32,0,1,1-32,32A32,32,0,0,1,128,72Z',
  );
  pinIcono.appendChild(pinPath);

  const pinTexto = document.createElement('span');
  pinPill.append(pinIcono, pinTexto);

  const pinPunta = document.createElement('div');
  pinPunta.style.width = '0';
  pinPunta.style.height = '0';
  pinPunta.style.marginTop = '-1px';
  pinPunta.style.borderLeft = '6px solid transparent';
  pinPunta.style.borderRight = '6px solid transparent';
  pinPunta.style.borderTop = `7px solid ${COLOR_SELECCION}`;

  pinInner.append(pinPill, pinPunta);
  pinEl.append(pinInner);
  capaEtiquetas.appendChild(pinEl);

  // Estado interactivo y de cámara
  let seleccionadoId: string | null = null;
  let resaltadoId: string | null = null;
  let resaltadoActivo: ResaltadoSeleccion | null = null;
  let animarPinPendiente = false;
  let tiposVisibles: Set<TipoLugar> | null = null;
  let vista3D = true;

  const animarEntradaPin = () => {
    if (movimientoReducido) {
      pinInner.style.transition = 'none';
      pinInner.style.opacity = '1';
      pinInner.style.transform = 'scale(1)';
      return;
    }
    pinInner.style.transition = 'none';
    pinInner.style.opacity = '0';
    pinInner.style.transform = 'scale(0.86)';
    void pinInner.offsetWidth;
    pinInner.style.transition =
      'transform 220ms cubic-bezier(0.16, 1, 0.3, 1), opacity 180ms ease-out';
    pinInner.style.opacity = '1';
    pinInner.style.transform = 'scale(1)';
  };

  const camEstado = {
    tx: 8,
    tz: 6,
    distancia: DIST_INICIAL,
    yaw: YAW_INICIAL,
    pitch: PITCH_3D,
  };
  let animacion: {
    inicio: number;
    duracion: number;
    desde: typeof camEstado;
    hacia: typeof camEstado;
  } | null = null;
  let velPanX = 0;
  let velPanZ = 0;
  let arrastrando = false;
  let ultimoPan = 0;
  let ultimoFrame = 0;
  let ultimoPulso = 0;
  let rafId: number | null = null;
  let renderPendiente = true;
  let ultimoBearingEmitido = -999;
  let destruido = false;

  const aplicarMateriales = () => {
    const modoFiltro = tiposVisibles !== null && tiposVisibles.size > 0;
    for (const techo of techosColoniales) {
      if (techo.visible === modoFiltro) renderer.shadowMap.needsUpdate = true;
      techo.visible = !modoFiltro;
    }
    if (seleccionadoId !== resaltadoId) {
      if (resaltadoActivo) {
        escena.remove(resaltadoActivo.grupo);
        resaltadoActivo.disponer();
        resaltadoActivo = null;
      }
      resaltadoId = seleccionadoId;
      if (seleccionadoId) {
        const reg = registrosPorId.get(seleccionadoId);
        if (reg) {
          resaltadoActivo = crearResaltadoSeleccion(reg.lugar);
          escena.add(resaltadoActivo.grupo);
          const ahora = performance.now();
          resaltadoActivo.actualizarPulso(ahora, movimientoReducido);
          ultimoPulso = ahora;
          animarPinPendiente = true;
        }
      } else {
        animarPinPendiente = false;
      }
    }
    for (const reg of base.registros) {
      const coincide = !modoFiltro || tiposVisibles!.has(reg.lugar.tipo);
      if (modoFiltro) {
        reg.materialBase.color.set(coincide ? COLOR_CATEGORIA[reg.lugar.tipo] : COLOR_ATENUADO);
      } else {
        reg.materialBase.color.set(reg.materialBase.map ? '#FFFFFF' : reg.colorNormal);
      }
    }
    pinTexto.textContent = '';
    if (seleccionadoId) {
      const reg = registrosPorId.get(seleccionadoId);
      if (reg) {
        pinTexto.textContent = etiqueta3DDe(reg.lugar).replace(/\n/g, ' ');
      }
    }
    solicitarRender();
  };

  const ordenadas = [...anclas].sort((a, b) => a.prioridad - b.prioridad).map((ancla) => {
    const lineas = ancla.etiqueta.split('\n');
    return {
      ancla,
      anchoCaja: Math.max(...lineas.map((l) => l.length)) * 7 + 14,
      altoCaja: lineas.length * 14 + 8,
    };
  });
  const proj = new THREE.Vector3();
  const visibles = new Set<EtiquetaAncla>();
  const actualizarEtiquetas = (ancho: number, alto: number) => {
    const modoFiltro = tiposVisibles !== null && tiposVisibles.size > 0;
    const ocupadas: { x0: number; y0: number; x1: number; y1: number }[] = [];

    visibles.clear();

    for (const { ancla: a, anchoCaja: wBox, altoCaja: hBox } of ordenadas) {
      if (a.id === seleccionadoId) continue;
      if (modoFiltro && !tiposVisibles!.has(a.tipo as TipoLugar)) continue;
      if (!modoFiltro) {
        if (a.tier === 2 && camEstado.distancia > 155) continue;
        if (a.tier === 3 && camEstado.distancia > 98) continue;
      }

      proj.copy(a.posicion).project(camara);
      if (proj.z < -1 || proj.z > 1) continue;
      const sx = (proj.x * 0.5 + 0.5) * ancho;
      const sy = (-proj.y * 0.5 + 0.5) * alto;

      if (sx < 24 || sx > ancho - 24 || sy < 96 || sy > alto - 36) continue;

      const caja = { x0: sx - wBox / 2, y0: sy - hBox / 2, x1: sx + wBox / 2, y1: sy + hBox / 2 };

      if (ocupadas.some((o) => !(caja.x1 <= o.x0 || o.x1 <= caja.x0 || caja.y1 <= o.y0 || o.y1 <= caja.y0))) {
        continue;
      }
      ocupadas.push(caja);
      visibles.add(a);
      a.el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
    }

    for (const a of anclas) {
      const display = visibles.has(a) ? 'block' : 'none';
      if (a.el.style.display !== display) a.el.style.display = display;
    }

    if (seleccionadoId) {
      const reg = registrosPorId.get(seleccionadoId);
      if (reg) {
        const [cx, cy] = centroDe(reg.lugar.poligono);
        const [wx, wz] = aMundo(cx, cy);
        const alturaPin = resaltadoActivo
          ? resaltadoActivo.alturaAnclaPin
          : alturaMetros3D(reg.lugar) + 3.2;
        proj.set(wx, alturaPin, wz).project(camara);
        if (proj.z >= -1 && proj.z <= 1) {
          const sx = (proj.x * 0.5 + 0.5) * ancho;
          const sy = (-proj.y * 0.5 + 0.5) * alto;
          pinEl.style.display = 'flex';
          pinEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
          if (animarPinPendiente) {
            animarPinPendiente = false;
            animarEntradaPin();
          }
          return;
        }
      }
    }
    pinEl.style.display = 'none';
  };

  const actualizarCamara = () => {
    const sinP = Math.sin(camEstado.pitch);
    const cosP = Math.cos(camEstado.pitch);
    const sinY = Math.sin(camEstado.yaw);
    const cosY = Math.cos(camEstado.yaw);

    camara.position.set(
      camEstado.tx - sinY * camEstado.distancia * sinP,
      camEstado.distancia * cosP,
      camEstado.tz + cosY * camEstado.distancia * sinP,
    );
    camara.lookAt(camEstado.tx, 0, camEstado.tz);

    const bearingDeg = Math.round(((camEstado.yaw * 180) / Math.PI) * 10) / 10;
    if (Math.abs(bearingDeg - ultimoBearingEmitido) >= 0.5) {
      ultimoBearingEmitido = bearingDeg;
      callbacks.onCamera?.({ type: 'camera', bearing: bearingDeg, vista3D });
    }
  };

  function solicitarRender() {
    renderPendiente = true;
    if (rafId === null && !destruido) {
      rafId = requestAnimationFrame(bucle);
    }
  }

  function animarHacia(destino: Partial<typeof camEstado>, duracion = 450) {
    const hacia = {
      tx: Math.max(-LIMITE_PAN_X, Math.min(LIMITE_PAN_X, destino.tx ?? camEstado.tx)),
      tz: Math.max(-LIMITE_PAN_Z, Math.min(LIMITE_PAN_Z, destino.tz ?? camEstado.tz)),
      distancia: Math.max(DIST_MIN, Math.min(DIST_MAX, destino.distancia ?? camEstado.distancia)),
      yaw: destino.yaw ?? camEstado.yaw,
      pitch: destino.pitch ?? camEstado.pitch,
    };
    velPanX = 0;
    velPanZ = 0;

    if (movimientoReducido) {
      Object.assign(camEstado, hacia);
      animacion = null;
      solicitarRender();
      return;
    }

    animacion = {
      inicio: performance.now(),
      duracion,
      desde: { ...camEstado },
      hacia,
    };
    solicitarRender();
  }

  function bucle(ahora: number) {
    rafId = null;
    if (destruido) return;

    let seguir = false;
    if (animacion) {
      const t = Math.min(1, (ahora - animacion.inicio) / animacion.duracion);
      const e = 1 - Math.pow(1 - t, 3);
      camEstado.tx = animacion.desde.tx + (animacion.hacia.tx - animacion.desde.tx) * e;
      camEstado.tz = animacion.desde.tz + (animacion.hacia.tz - animacion.desde.tz) * e;
      camEstado.distancia =
        animacion.desde.distancia + (animacion.hacia.distancia - animacion.desde.distancia) * e;
      camEstado.yaw = animacion.desde.yaw + (animacion.hacia.yaw - animacion.desde.yaw) * e;
      camEstado.pitch = animacion.desde.pitch + (animacion.hacia.pitch - animacion.desde.pitch) * e;
      if (t >= 1) animacion = null;
      else seguir = true;
      renderPendiente = true;
    } else if (!arrastrando && (Math.abs(velPanX) > 0.02 || Math.abs(velPanZ) > 0.02)) {
      const decaimiento = 0.88 ** (Math.max(0, Math.min(64, ahora - ultimoFrame)) / (1000 / 60));
      const avance = (1 - decaimiento) / (1 - 0.88);
      camEstado.tx = Math.max(-LIMITE_PAN_X, Math.min(LIMITE_PAN_X, camEstado.tx + velPanX * avance));
      camEstado.tz = Math.max(-LIMITE_PAN_Z, Math.min(LIMITE_PAN_Z, camEstado.tz + velPanZ * avance));
      velPanX *= decaimiento;
      velPanZ *= decaimiento;
      seguir = true;
      renderPendiente = true;
    }

    if (resaltadoActivo && !movimientoReducido) {
      if (renderPendiente || ahora - ultimoPulso >= 33) {
        resaltadoActivo.actualizarPulso(ahora, false);
        ultimoPulso = ahora;
        renderPendiente = true;
      }
    }

    if (renderPendiente) {
      renderPendiente = false;
      actualizarCamara();
      const w = renderer.domElement.clientWidth || anchoInit;
      const h = renderer.domElement.clientHeight || altoInit;
      renderer.render(escena, camara);
      actualizarEtiquetas(w, h);
    }

    ultimoFrame = ahora;
    if (seguir) {
      solicitarRender();
    } else if (resaltadoActivo && !movimientoReducido && rafId === null && !destruido) {
      rafId = requestAnimationFrame(bucle);
    }
  }

  // Gestos táctiles + mouse (paneo, pellizco, rotación 360°, tap con raycasting)
  const raycaster = new THREE.Raycaster();
  const punteroNdc = new THREE.Vector2();

  const seleccionarEnCliente = (clientX: number, clientY: number) => {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    punteroNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    punteroNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(punteroNdc, camara);
    const hits = raycaster.intersectObjects(base.mallasInteractivas, false);
    const id = (hits[0]?.object.userData.lugarId as string | undefined) ?? null;
    if (id && tiposVisibles && tiposVisibles.size > 0) {
      const reg = registrosPorId.get(id);
      if (reg && !tiposVisibles.has(reg.lugar.tipo)) {
        seleccionadoId = null;
        aplicarMateriales();
        callbacks.onSelect?.(null);
        return;
      }
    }
    seleccionadoId = id;
    aplicarMateriales();
    callbacks.onSelect?.(id);
    if (id) {
      const reg = registrosPorId.get(id);
      if (reg) enfocarLugar(reg.lugar);
    }
  };

  function panearPorPixels(dx: number, dy: number) {
    const [mundoDx, mundoDz] = calcularDeltaPanMundo(
      dx,
      dy,
      camEstado.yaw,
      camEstado.distancia,
      camEstado.pitch,
    );
    camEstado.tx = Math.max(-LIMITE_PAN_X, Math.min(LIMITE_PAN_X, camEstado.tx + mundoDx));
    camEstado.tz = Math.max(-LIMITE_PAN_Z, Math.min(LIMITE_PAN_Z, camEstado.tz + mundoDz));
    const ahora = performance.now();
    const factor = 0.45 * (1000 / 60) / Math.max(4, ahora - ultimoPan);
    velPanX = mundoDx * factor;
    velPanZ = mundoDz * factor;
    ultimoPan = ahora;
    solicitarRender();
  }

  let toqueInicio: { x: number; y: number; tiempo: number; movido: boolean } | null = null;
  let panAnterior: { x: number; y: number; boton: number } | null = null;
  let pinchAnterior: { dist: number; ang: number } | null = null;

  const iniciarArrastre = () => {
    arrastrando = true;
    animacion = null;
    velPanX = velPanZ = 0;
    ultimoPan = performance.now();
  };
  const terminarArrastre = () => {
    arrastrando = false;
    ultimoFrame = performance.now();
    if (movimientoReducido || ultimoFrame - ultimoPan > 80) velPanX = velPanZ = 0;
    solicitarRender();
  };
  const cancelarGesto = () => {
    arrastrando = false;
    velPanX = velPanZ = 0;
    toqueInicio = panAnterior = pinchAnterior = null;
  };
  const onTouchStart = (e: TouchEvent) => {
    iniciarArrastre();
    if (e.touches.length === 1) {
      const t = e.touches[0]!;
      toqueInicio = { x: t.clientX, y: t.clientY, tiempo: performance.now(), movido: false };
      panAnterior = { x: t.clientX, y: t.clientY, boton: 0 };
      pinchAnterior = null;
    } else if (e.touches.length >= 2) {
      const a = e.touches[0]!;
      const b = e.touches[1]!;
      toqueInicio = null;
      panAnterior = null;
      pinchAnterior = {
        dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
        ang: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX),
      };
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    if (e.touches.length === 1 && panAnterior) {
      const t = e.touches[0]!;
      const dx = t.clientX - panAnterior.x;
      const dy = t.clientY - panAnterior.y;
      if (toqueInicio && Math.hypot(t.clientX - toqueInicio.x, t.clientY - toqueInicio.y) > 8) {
        toqueInicio.movido = true;
      }
      panAnterior = { x: t.clientX, y: t.clientY, boton: 0 };
      panearPorPixels(dx, dy);
    } else if (e.touches.length >= 2 && pinchAnterior) {
      const a = e.touches[0]!;
      const b = e.touches[1]!;
      const dist = Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY);
      const ang = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX);
      if (pinchAnterior.dist > 10 && dist > 10) {
        camEstado.distancia = Math.max(
          DIST_MIN,
          Math.min(DIST_MAX, camEstado.distancia * (pinchAnterior.dist / dist)),
        );
      }
      let dAng = ang - pinchAnterior.ang;
      if (dAng > Math.PI) dAng -= Math.PI * 2;
      if (dAng < -Math.PI) dAng += Math.PI * 2;
      camEstado.yaw -= dAng;
      pinchAnterior = { dist, ang };
      velPanX = 0;
      velPanZ = 0;
      solicitarRender();
    }
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (e.touches.length === 1) {
      const t = e.touches[0]!;
      iniciarArrastre();
      panAnterior = { x: t.clientX, y: t.clientY, boton: 0 };
      pinchAnterior = null;
    }
    if (e.touches.length === 0) {
      terminarArrastre();
      if (toqueInicio && !toqueInicio.movido && performance.now() - toqueInicio.tiempo < 300) {
        seleccionarEnCliente(toqueInicio.x, toqueInicio.y);
      }
      toqueInicio = null;
      panAnterior = null;
      pinchAnterior = null;
    }
  };

  const onMouseDown = (e: MouseEvent) => {
    iniciarArrastre();
    toqueInicio = { x: e.clientX, y: e.clientY, tiempo: performance.now(), movido: false };
    panAnterior = { x: e.clientX, y: e.clientY, boton: e.button };
  };
  const onMouseMove = (e: MouseEvent) => {
    if (!panAnterior) return;
    const dx = e.clientX - panAnterior.x;
    const dy = e.clientY - panAnterior.y;
    if (toqueInicio && Math.hypot(e.clientX - toqueInicio.x, e.clientY - toqueInicio.y) > 6) {
      toqueInicio.movido = true;
    }
    panAnterior = { x: e.clientX, y: e.clientY, boton: panAnterior.boton };
    if (panAnterior.boton === 2 || e.shiftKey) {
      camEstado.yaw -= dx * 0.008;
      camEstado.pitch = Math.max(PITCH_2D, Math.min(1.18, camEstado.pitch - dy * 0.006));
      solicitarRender();
    } else {
      panearPorPixels(dx, dy);
    }
  };
  const onMouseUp = (e: MouseEvent) => {
    if (!panAnterior) return;
    terminarArrastre();
    if (toqueInicio && !toqueInicio.movido && toqueInicio.tiempo && e.button === 0) {
      seleccionarEnCliente(e.clientX, e.clientY);
    }
    toqueInicio = null;
    panAnterior = null;
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.12 : 0.89;
    camEstado.distancia = Math.max(DIST_MIN, Math.min(DIST_MAX, camEstado.distancia * factor));
    solicitarRender();
  };
  const onContextMenu = (e: MouseEvent) => e.preventDefault();

  const canvas = renderer.domElement;
  const alRecuperarContexto = () => {
    renderer.shadowMap.needsUpdate = true;
    solicitarRender();
  };
  canvas.addEventListener('webglcontextrestored', alRecuperarContexto);
  canvas.addEventListener('touchstart', onTouchStart, { passive: true });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);
  canvas.addEventListener('touchcancel', cancelarGesto);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  canvas.addEventListener('contextmenu', onContextMenu);

  const resizeObserver = new ResizeObserver(() => {
    const w = Math.max(1, contenedor.clientWidth);
    const h = Math.max(1, contenedor.clientHeight);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
    renderer.setSize(w, h);
    solicitarRender();
  });
  resizeObserver.observe(contenedor);

  function enfocarLugar(lugar: Lugar) {
    const [cx, cy] = centroDe(lugar.poligono);
    const [wx, wz] = aMundo(cx, cy);
    const caja = cajaDe(lugar.poligono);
    const span = Math.max(30, caja.maxX - caja.minX, caja.maxY - caja.minY) * ESCALA;
    const dist = Math.max(54, Math.min(145, span * 2.5));
    animarHacia({ tx: wx, tz: wz + 5, distancia: dist }, 500);
  }

  function ejecutar(cmd: ComandoMapa3D) {
    switch (cmd.type) {
      case 'enfocar': {
        const reg = registrosPorId.get(cmd.id);
        if (reg) enfocarLugar(reg.lugar);
        break;
      }
      case 'seleccionar': {
        seleccionadoId = cmd.id;
        aplicarMateriales();
        break;
      }
      case 'filtrar': {
        tiposVisibles = cmd.tipos ? new Set(cmd.tipos) : null;
        aplicarMateriales();
        break;
      }
      case 'recentrar': {
        vista3D = true;
        animarHacia({ tx: 8, tz: 6, distancia: DIST_INICIAL, yaw: YAW_INICIAL, pitch: PITCH_3D }, 520);
        break;
      }
      case 'acercar': {
        animarHacia({ distancia: camEstado.distancia * 0.68 }, 320);
        break;
      }
      case 'alejar': {
        animarHacia({ distancia: camEstado.distancia * 1.42 }, 320);
        break;
      }
      case 'alternarVista3D': {
        vista3D = cmd.vista3D;
        animarHacia({ pitch: vista3D ? PITCH_3D : PITCH_2D }, 380);
        break;
      }
      case 'restablecerNorte': {
        animarHacia({ yaw: YAW_INICIAL }, 380);
        break;
      }
      case 'reducirMovimiento': {
        movimientoReducido = cmd.reducido;
        if (movimientoReducido) {
          animacion = null;
          velPanX = velPanZ = 0;
          resaltadoActivo?.actualizarPulso(0, true);
        }
        solicitarRender();
        break;
      }
    }
  }

  aplicarMateriales();
  solicitarRender();

  return {
    ejecutar,
    destruir: () => {
      destruido = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resaltadoActivo) {
        escena.remove(resaltadoActivo.grupo);
        resaltadoActivo.disponer();
        resaltadoActivo = null;
      }
      resizeObserver.disconnect();
      canvas.removeEventListener('webglcontextrestored', alRecuperarContexto);
      canvas.removeEventListener('touchstart', onTouchStart);
      canvas.removeEventListener('touchmove', onTouchMove);
      canvas.removeEventListener('touchend', onTouchEnd);
      canvas.removeEventListener('touchcancel', cancelarGesto);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      renderer.dispose();
    },
  };
}
