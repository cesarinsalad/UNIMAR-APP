import * as THREE from 'three';

import {
  COLOR_AMARILLO_VIAL,
  COLOR_ESTUCO,
  COLOR_HIERRO_NEGRO,
  COLOR_ZOCALO_UNIMAR,
} from './constantes';

function crearCanvas(ancho: number, alto: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  return canvas;
}

function aCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Fachada limpia en marfil cálido con zócalo azul y letrero "ALMA MATER DEL CARIBE". */
export function crearTexturaLetreroMuro(texto: string): THREE.CanvasTexture | null {
  const w = 512;
  const h = 128;
  const c = crearCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = COLOR_ESTUCO;
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = COLOR_ZOCALO_UNIMAR;
  ctx.fillRect(0, h * 0.72, w, h * 0.28);
  ctx.fillRect(0, 0, w, h * 0.08);

  ctx.fillStyle = COLOR_ZOCALO_UNIMAR;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(texto, w / 2, h * 0.42);

  return aCanvasTexture(c);
}

/** Portón secundario limpio con marco y escudo circular UNIMAR en el centro. */
export function crearTexturaPortonEscudo(): THREE.CanvasTexture | null {
  const w = 256;
  const h = 160;
  const c = crearCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = COLOR_HIERRO_NEGRO;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1B222B';
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, w - 8, h - 8);
  ctx.beginPath();
  ctx.moveTo(w / 2, 4);
  ctx.lineTo(w / 2, h - 4);
  ctx.stroke();

  const cx = w / 2;
  const cy = h / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = COLOR_ZOCALO_UNIMAR;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = COLOR_ZOCALO_UNIMAR;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('U', cx, cy + 1);

  return aCanvasTexture(c);
}

/**
 * Calcomanía vectorial nítida de la Entrada Principal y Av. Concepción Mariño
 * (x: 888..980, y: 264..516): isleta rayada dorada, flechas, pasos peatonales y "BUS".
 */
export function crearTexturaCruceEntrada(): THREE.CanvasTexture | null {
  const w = 512;
  const h = 512;
  const c = crearCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.clearRect(0, 0, w, h);

  const px = (x: number) => ((x - 888) / (980 - 888)) * w;
  const py = (y: number) => ((y - 264) / (516 - 264)) * h;

  // Líneas amarillas de bahías de parada
  ctx.strokeStyle = COLOR_AMARILLO_VIAL;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(px(924), py(268));
  ctx.lineTo(px(924), py(334));
  ctx.moveTo(px(925), py(424));
  ctx.lineTo(px(925), py(512));
  ctx.stroke();

  // Texto "BUS" en la bahía norte
  ctx.save();
  ctx.translate(px(938), py(308));
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BUS', 0, 0);
  ctx.restore();

  // Isleta triangular rayada con franjas doradas y blancas
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(px(934), py(348));
  ctx.lineTo(px(955), py(364));
  ctx.lineTo(px(934), py(380));
  ctx.closePath();
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();
  ctx.strokeStyle = COLOR_AMARILLO_VIAL;
  ctx.lineWidth = 9;
  for (let i = -40; i < 160; i += 18) {
    ctx.beginPath();
    ctx.moveTo(px(930) + i, py(340));
    ctx.lineTo(px(930) + i - 36, py(390));
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = COLOR_AMARILLO_VIAL;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(px(934), py(348));
  ctx.lineTo(px(955), py(364));
  ctx.lineTo(px(934), py(380));
  ctx.closePath();
  ctx.stroke();

  // Rayado peatonal nítido
  ctx.fillStyle = '#FFFFFF';
  for (let y = 390; y <= 416; y += 6) {
    ctx.fillRect(px(946), py(y), px(960) - px(946), 5);
  }
  for (let y = 322; y <= 344; y += 6) {
    ctx.fillRect(px(946), py(y), px(960) - px(946), 5);
  }

  const dibujarFlecha = (x0: number, y0: number, x1: number, y1: number) => {
    const sx = px(x0);
    const sy = py(y0);
    const ex = px(x1);
    const ey = py(y1);
    const ang = Math.atan2(ey - sy, ex - sx);
    ctx.strokeStyle = '#FFFFFF';
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(ex - 13 * Math.cos(ang - 0.5), ey - 13 * Math.sin(ang - 0.5));
    ctx.lineTo(ex - 13 * Math.cos(ang + 0.5), ey - 13 * Math.sin(ang + 0.5));
    ctx.closePath();
    ctx.fill();
  };

  dibujarFlecha(920, 364, 902, 364);
  dibujarFlecha(902, 390, 920, 390);

  // Línea central discontinua
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.lineWidth = 4;
  ctx.setLineDash([18, 16]);
  ctx.beginPath();
  ctx.moveTo(px(964), 0);
  ctx.lineTo(px(964), h);
  ctx.stroke();
  ctx.setLineDash([]);

  return aCanvasTexture(c);
}

/** Cancha deportiva limpia en verde vibrante con líneas blancas reglamentarias. */
export function crearTexturaCancha(): THREE.CanvasTexture | null {
  const w = 256;
  const h = 512;
  const c = crearCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = '#46A662';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, w - 36, h - 36);
  ctx.beginPath();
  ctx.moveTo(18, h / 2);
  ctx.lineTo(w - 18, h / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 38, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeRect(w * 0.28, 18, w * 0.44, 52);
  ctx.strokeRect(w * 0.28, h - 70, w * 0.44, 52);

  return aCanvasTexture(c);
}

/** Piso geométrico turquesa/aguamarina de Aula Abierta con borde de caico terracota y juntas crema. */
export function crearTexturaPisoAulaAbierta(): THREE.CanvasTexture | null {
  const w = 512;
  const h = 320;
  const c = crearCanvas(w, h);
  if (!c) return null;
  const ctx = c.getContext('2d');
  if (!ctx) return null;

  // Marco exterior de caico terracota
  ctx.fillStyle = '#C9603D';
  ctx.fillRect(0, 0, w, h);

  const b = 18;
  ctx.strokeStyle = '#DFD2B8';
  ctx.lineWidth = 2;
  for (let x = b; x < w - b; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, b);
    ctx.moveTo(x, h - b);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = b; y < h - b; y += 28) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(b, y);
    ctx.moveTo(w - b, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Superficie interior turquesa en dos tonos limpios
  const iw = w - b * 2;
  const ih = h - b * 2;
  ctx.fillStyle = '#58AEB0';
  ctx.fillRect(b, b, iw, ih);

  const cols = 4;
  const rows = 2;
  const cw = iw / cols;
  const rh = ih / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const px = b + col * cw;
      const py = b + r * rh;

      // Faceta romboidal clara dentro de cada módulo (Fotos 1 y 2)
      ctx.fillStyle = '#64B9BA';
      ctx.beginPath();
      ctx.moveTo(px + cw * 0.5, py + 8);
      ctx.lineTo(px + cw - 8, py + rh * 0.5);
      ctx.lineTo(px + cw * 0.5, py + rh - 8);
      ctx.lineTo(px + 8, py + rh * 0.5);
      ctx.closePath();
      ctx.fill();

      // Juntas crema cálido (retícula + diagonales geométricas)
      ctx.strokeStyle = '#DFD2B8';
      ctx.lineWidth = 4;
      ctx.strokeRect(px, py, cw, rh);

      ctx.beginPath();
      ctx.moveTo(px + cw * 0.5, py);
      ctx.lineTo(px + cw, py + rh * 0.5);
      ctx.lineTo(px + cw * 0.5, py + rh);
      ctx.lineTo(px, py + rh * 0.5);
      ctx.closePath();
      ctx.stroke();

      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + cw * 0.25, py + rh * 0.25);
      ctx.moveTo(px + cw, py);
      ctx.lineTo(px + cw * 0.75, py + rh * 0.25);
      ctx.moveTo(px, py + rh);
      ctx.lineTo(px + cw * 0.25, py + rh * 0.75);
      ctx.moveTo(px + cw, py + rh);
      ctx.lineTo(px + cw * 0.75, py + rh * 0.75);
      ctx.stroke();
    }
  }

  return aCanvasTexture(c);
}
