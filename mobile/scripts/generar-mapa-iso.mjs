#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MOBILE_DIR = path.resolve(__dirname, '..');
const MAPA_DIR = path.join(MOBILE_DIR, 'src/features/mapa');
const OUT_PATH = path.join(MOBILE_DIR, 'assets/images/mapa-campus-iso.png');

const require = createRequire(import.meta.url);
const ts = require(path.join(MOBILE_DIR, 'node_modules/typescript'));
const { PNG } = require(path.join(MOBILE_DIR, 'node_modules/pngjs'));

// ── Cargador en memoria de los módulos TypeScript de src/features/mapa ──
const modCache = new Map();
function loadTs(relPath) {
  const full = path.resolve(MAPA_DIR, relPath.endsWith('.ts') ? relPath : `${relPath}.ts`);
  if (modCache.has(full)) return modCache.get(full).exports;
  const mod = { exports: {} };
  modCache.set(full, mod);
  const src = fs.readFileSync(full, 'utf8');
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
  });
  const localRequire = (spec) => {
    if (spec.startsWith('.')) {
      const target = path.resolve(path.dirname(full), spec);
      return loadTs(path.relative(MAPA_DIR, target));
    }
    return require(spec);
  };
  const fn = new Function('exports', 'require', 'module', '__filename', '__dirname', outputText);
  fn(mod.exports, localRequire, mod, full, path.dirname(full));
  return mod.exports;
}

const { LUGARES } = loadTs('datos/campus.ts');
const { COLORES_PLANO, PALETA_LUGAR } = loadTs('paleta.ts');
const {
  ALTO_ISO,
  ANCHO_ISO,
  ALTURA_PISO,
  alturaDe,
  descomponerRects,
  ordenPintor,
  proyectarIso,
  techoIso,
} = loadTs('isometrica.ts');

// ── Utilidades de color ────────────────────────────────────────────────
function hexRgba(hex, a = 255) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
    a,
  ];
}

function rgba(r, g, b, a = 255) {
  return [r, g, b, Math.round(a)];
}

function aclarar([r, g, b, a], amt) {
  return [
    Math.min(255, Math.round(r + (255 - r) * amt)),
    Math.min(255, Math.round(g + (255 - g) * amt)),
    Math.min(255, Math.round(b + (255 - b) * amt)),
    a,
  ];
}

function oscurecer([r, g, b, a], amt) {
  return [
    Math.max(0, Math.round(r * (1 - amt))),
    Math.max(0, Math.round(g * (1 - amt))),
    Math.max(0, Math.round(b * (1 - amt))),
    a,
  ];
}

// ── Rasterizador RGBA con anti-aliasing 4×4 ───────────────────────────
const W = ANCHO_ISO;
const H = ALTO_ISO;
const buf = Buffer.alloc(W * H * 4);

function clearCanvas([r, g, b, a]) {
  for (let i = 0; i < buf.length; i += 4) {
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  }
}

function blendPixel(idx, r, g, b, alphaNorm) {
  if (alphaNorm <= 0) return;
  if (alphaNorm >= 0.999) {
    buf[idx] = r;
    buf[idx + 1] = g;
    buf[idx + 2] = b;
    buf[idx + 3] = 255;
    return;
  }
  const inv = 1 - alphaNorm;
  buf[idx] = Math.round(buf[idx] * inv + r * alphaNorm);
  buf[idx + 1] = Math.round(buf[idx + 1] * inv + g * alphaNorm);
  buf[idx + 2] = Math.round(buf[idx + 2] * inv + b * alphaNorm);
  buf[idx + 3] = 255;
}

const SUB_Y = [0.125, 0.375, 0.625, 0.875];
const cov = new Float32Array(W);

function fillPoly(pts, color) {
  if (pts.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(H - 1, Math.ceil(maxY));
  const x0 = Math.max(0, Math.floor(minX));
  const x1 = Math.min(W - 1, Math.ceil(maxX));
  if (x1 < x0 || y1 < y0) return;

  const [r, g, b, a] = color;
  const aBase = a / 255;
  const xs = [];

  for (let y = y0; y <= y1; y++) {
    cov.fill(0, x0, x1 + 1);
    for (let s = 0; s < 4; s++) {
      const sy = y + SUB_Y[s];
      xs.length = 0;
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) {
          xs.push(ax + ((sy - ay) * (bx - ax)) / (by - ay));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const l = Math.max(x0, xs[k]);
        const rgt = Math.min(x1 + 1, xs[k + 1]);
        if (rgt <= l) continue;
        const li = Math.floor(l);
        const ri = Math.floor(rgt);
        if (li === ri) {
          if (li <= x1) cov[li] += (rgt - l) * 0.25;
        } else {
          if (li >= x0 && li <= x1) cov[li] += (li + 1 - l) * 0.25;
          for (let px = li + 1; px < ri; px++) cov[px] += 0.25;
          if (ri <= x1 && rgt > ri) cov[ri] += (rgt - ri) * 0.25;
        }
      }
    }
    const row = y * W;
    for (let px = x0; px <= x1; px++) {
      const c = cov[px];
      if (c > 0) blendPixel((row + px) * 4, r, g, b, c * aBase);
    }
  }
}

function fillPolyGrad(pts, colorTop, colorBot) {
  if (pts.length < 3) return;
  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const [x, y] of pts) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const y0 = Math.max(0, Math.floor(minY));
  const y1 = Math.min(H - 1, Math.ceil(maxY));
  const x0 = Math.max(0, Math.floor(minX));
  const x1 = Math.min(W - 1, Math.ceil(maxX));
  if (x1 < x0 || y1 < y0) return;

  const span = Math.max(1, maxY - minY);
  const xs = [];

  for (let y = y0; y <= y1; y++) {
    const t = Math.min(1, Math.max(0, (y + 0.5 - minY) / span));
    const r = Math.round(colorTop[0] + (colorBot[0] - colorTop[0]) * t);
    const g = Math.round(colorTop[1] + (colorBot[1] - colorTop[1]) * t);
    const b = Math.round(colorTop[2] + (colorBot[2] - colorTop[2]) * t);
    const aBase = (colorTop[3] + (colorBot[3] - colorTop[3]) * t) / 255;

    cov.fill(0, x0, x1 + 1);
    for (let s = 0; s < 4; s++) {
      const sy = y + SUB_Y[s];
      xs.length = 0;
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i];
        const [bx, by] = pts[(i + 1) % pts.length];
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) {
          xs.push(ax + ((sy - ay) * (bx - ax)) / (by - ay));
        }
      }
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const l = Math.max(x0, xs[k]);
        const rgt = Math.min(x1 + 1, xs[k + 1]);
        if (rgt <= l) continue;
        const li = Math.floor(l);
        const ri = Math.floor(rgt);
        if (li === ri) {
          if (li <= x1) cov[li] += (rgt - l) * 0.25;
        } else {
          if (li >= x0 && li <= x1) cov[li] += (li + 1 - l) * 0.25;
          for (let px = li + 1; px < ri; px++) cov[px] += 0.25;
          if (ri <= x1 && rgt > ri) cov[ri] += (rgt - ri) * 0.25;
        }
      }
    }
    const row = y * W;
    for (let px = x0; px <= x1; px++) {
      const c = cov[px];
      if (c > 0) blendPixel((row + px) * 4, r, g, b, c * aBase);
    }
  }
}

function strokeSegment(p0, p1, width, color) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const len = Math.hypot(dx, dy);
  if (len < 0.001) return;
  const hw = width * 0.5;
  const nx = (-dy / len) * hw;
  const ny = (dx / len) * hw;
  // Ligera extensión de extremos para unir esquinas limpiamente.
  const ex = (dx / len) * (hw * 0.35);
  const ey = (dy / len) * (hw * 0.35);
  fillPoly(
    [
      [p0[0] - ex + nx, p0[1] - ey + ny],
      [p1[0] + ex + nx, p1[1] + ey + ny],
      [p1[0] + ex - nx, p1[1] + ey - ny],
      [p0[0] - ex - nx, p0[1] - ey - ny],
    ],
    color,
  );
}

function strokePolyline(pts, width, color, closed = false, dashed = null) {
  if (pts.length < 2) return;
  const limit = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < limit; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % pts.length];
    if (!dashed) {
      strokeSegment(p0, p1, width, color);
      continue;
    }
    const [on, off] = dashed;
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const len = Math.hypot(dx, dy);
    if (len < 0.001) continue;
    let d = 0;
    while (d < len) {
      const dEnd = Math.min(len, d + on);
      const t0 = d / len;
      const t1 = dEnd / len;
      strokeSegment(
        [p0[0] + dx * t0, p0[1] + dy * t0],
        [p0[0] + dx * t1, p0[1] + dy * t1],
        width,
        color,
      );
      d += on + off;
    }
  }
}

function fillCircle(cx, cy, radius, color) {
  const x0 = Math.max(0, Math.floor(cx - radius - 1));
  const x1 = Math.min(W - 1, Math.ceil(cx + radius + 1));
  const y0 = Math.max(0, Math.floor(cy - radius - 1));
  const y1 = Math.min(H - 1, Math.ceil(cy + radius + 1));
  const [r, g, b, a] = color;
  const aBase = a / 255;

  for (let y = y0; y <= y1; y++) {
    const dy = y + 0.5 - cy;
    const row = y * W;
    for (let x = x0; x <= x1; x++) {
      const dx = x + 0.5 - cx;
      const dist = Math.hypot(dx, dy);
      if (dist <= radius - 0.5) {
        blendPixel((row + x) * 4, r, g, b, aBase);
      } else if (dist < radius + 0.5) {
        const aa = radius + 0.5 - dist;
        blendPixel((row + x) * 4, r, g, b, aa * aBase);
      }
    }
  }
}

// ── Helpers de proyección en planta ────────────────────────────────────
function isoRect(x1, y1, x2, y2, z = 0) {
  return [
    proyectarIso(x1, y1, z),
    proyectarIso(x2, y1, z),
    proyectarIso(x2, y2, z),
    proyectarIso(x1, y2, z),
  ];
}

function isoRibbon(pts, halfWidth) {
  if (pts.length < 2) return [];
  const izq = [];
  const der = [];
  for (let i = 0; i < pts.length; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dx = next[0] - prev[0];
    const dy = next[1] - prev[1];
    const len = Math.max(0.001, Math.hypot(dx, dy));
    const nx = (-dy / len) * halfWidth;
    const ny = (dx / len) * halfWidth;
    izq.push(proyectarIso(pts[i][0] + nx, pts[i][1] + ny, 0));
    der.push(proyectarIso(pts[i][0] - nx, pts[i][1] - ny, 0));
  }
  return [...izq, ...der.reverse()];
}

function dibujarCamineriaRect(x1, y1, x2, y2) {
  fillPoly(isoRect(x1 - 1.2, y1 - 1.2, x2 + 1.2, y2 + 1.2, 0), hexRgba(COLORES_PLANO.camineriaBorde));
  fillPoly(isoRect(x1, y1, x2, y2, 0), hexRgba(COLORES_PLANO.camineria));
}

// ── 1. Fondo y terreno del campus ──────────────────────────────────────
clearCanvas(hexRgba(COLORES_PLANO.fondo));

fillPoly(isoRect(92, -8, 926, 754, 0), hexRgba(COLORES_PLANO.terreno));
// Franjas sutiles de césped para dar profundidad al terreno.
fillPoly(isoRect(102, 14, 240, 470, 0), rgba(208, 226, 203, 180));
fillPoly(isoRect(686, 286, 910, 624, 0), rgba(212, 228, 207, 170));
strokePolyline(isoRect(92, -8, 926, 754, 0), 3, rgba(190, 206, 186, 255), true);

// ── 2. Vialidades y acceso este ────────────────────────────────────────
// Calzada oeste
fillPoly(isoRect(55, -8, 92, 754, 0), hexRgba(COLORES_PLANO.avenida));
strokePolyline(
  [proyectarIso(73, 0, 0), proyectarIso(73, 746, 0)],
  2.2,
  rgba(255, 255, 255, 210),
  false,
  [18, 16],
);

// Avenida principal este
fillPoly(isoRect(922, -8, 930, 754, 0), hexRgba(COLORES_PLANO.camineria));
fillPoly(isoRect(930, -8, 996, 754, 0), hexRgba(COLORES_PLANO.avenida));
strokePolyline(
  [proyectarIso(963, 0, 0), proyectarIso(963, 746, 0)],
  2.8,
  rgba(255, 255, 255, 225),
  false,
  [22, 18],
);

// Acceso vehicular al estacionamiento y garita/isleta de entrada
fillPoly(isoRect(878, 336, 930, 424, 0), hexRgba(COLORES_PLANO.avenida));
fillPoly(isoRect(894, 344, 920, 410, 0), rgba(226, 232, 240, 255));
strokePolyline(isoRect(894, 344, 920, 410, 0), 2.5, rgba(255, 255, 255, 255), true);
fillPoly(isoRect(901, 353, 913, 401, 0), rgba(100, 116, 139, 255));

// ── 3. La Quebrada (borde oeste) ───────────────────────────────────────
const QUEBRADA = [
  [155, -8],
  [162, 65],
  [150, 145],
  [168, 225],
  [156, 315],
  [168, 395],
  [202, 470],
  [218, 550],
  [252, 635],
  [294, 754],
];
fillPoly(isoRibbon(QUEBRADA, 12), hexRgba(COLORES_PLANO.quebradaOrilla));
fillPoly(isoRibbon(QUEBRADA, 7.5), hexRgba(COLORES_PLANO.quebrada));
strokePolyline(
  QUEBRADA.map(([x, y]) => proyectarIso(x, y, 0)),
  2.2,
  rgba(167, 226, 250, 220),
  false,
  [20, 14],
);

// ── 4. Caminerías peatonales entre bloques ─────────────────────────────
// Corredores norte-sur
dibujarCamineriaRect(250, 112, 266, 452);
dibujarCamineriaRect(391, 8, 406, 230);
dibujarCamineriaRect(391, 362, 404, 578);
dibujarCamineriaRect(454, 214, 474, 396);
dibujarCamineriaRect(567, 102, 587, 312);
dibujarCamineriaRect(509, 396, 524, 576);
dibujarCamineriaRect(486, 574, 510, 696);
dibujarCamineriaRect(684, 48, 702, 312);
dibujarCamineriaRect(668, 376, 686, 576);

// Corredores este-oeste + puente sobre la quebrada
dibujarCamineriaRect(92, 418, 258, 434);
dibujarCamineriaRect(250, 97, 702, 115);
dibujarCamineriaRect(250, 214, 586, 231);
dibujarCamineriaRect(380, 274, 586, 313);
dibujarCamineriaRect(250, 364, 725, 388);
dibujarCamineriaRect(684, 274, 902, 294);
dibujarCamineriaRect(391, 467, 684, 481);
dibujarCamineriaRect(250, 561, 684, 576);
dibujarCamineriaRect(486, 640, 782, 680);
dibujarCamineriaRect(496, 636, 524, 697);

// Pequeña zona de parqueo auxiliar junto a Biblioteca
fillPoly(isoRect(200, 390, 384, 428, 0), rgba(190, 198, 208, 220));
for (let x = 212; x <= 372; x += 22) {
  strokePolyline([proyectarIso(x, 394, 0), proyectarIso(x, 424, 0)], 1.2, rgba(255, 255, 255, 190));
}

// ── 5. Espacios abiertos planos (pisos === 0) ──────────────────────────
// Canchas deportivas
fillPoly(isoRect(116, 489, 192, 645, 0), rgba(255, 255, 255, 230));
fillPoly(isoRect(119, 492, 189, 642, 0), hexRgba(PALETA_LUGAR.DEPORTES.techo));
const blancoCancha = rgba(255, 255, 255, 220);
strokePolyline(isoRect(124, 498, 184, 636, 0), 2, blancoCancha, true);
strokePolyline([proyectarIso(124, 567, 0), proyectarIso(184, 567, 0)], 2, blancoCancha);
const circCancha = [];
for (let a = 0; a < 24; a++) {
  const th = (a / 24) * Math.PI * 2;
  circCancha.push(proyectarIso(154 + Math.cos(th) * 14, 567 + Math.sin(th) * 14, 0));
}
strokePolyline(circCancha, 2, blancoCancha, true);
strokePolyline(isoRect(140, 498, 168, 514, 0), 1.8, blancoCancha, true);
strokePolyline(isoRect(140, 620, 168, 636, 0), 1.8, blancoCancha, true);

// Estacionamiento principal + carros estilizados
fillPoly(isoRect(712, 327, 883, 553, 0), rgba(226, 232, 240, 255));
fillPoly(isoRect(715, 330, 880, 550, 0), hexRgba(PALETA_LUGAR.ESTACIONAMIENTO.techo));
for (let y = 348; y <= 532; y += 36) {
  strokePolyline(
    [proyectarIso(730, y, 0), proyectarIso(864, y, 0)],
    1.5,
    rgba(255, 255, 255, 165),
  );
}
strokePolyline(
  [proyectarIso(797, 344, 0), proyectarIso(797, 536, 0)],
  1.8,
  rgba(255, 255, 255, 195),
  false,
  [10, 10],
);

function dibujarCarroIso(cx, cy, colorTecho) {
  const base = hexRgba(colorTecho);
  const izq = oscurecer(base, 0.25);
  const der = oscurecer(base, 0.42);
  // Sombra
  fillPoly(isoRect(cx - 17, cy - 9, cx + 19, cy + 11, 0), rgba(20, 30, 40, 70));
  // Carrocería baja
  fillPoly(isoRect(cx - 16, cy - 8, cx + 16, cy + 8, 5), base);
  fillPoly(
    [
      proyectarIso(cx + 16, cy + 8, 5),
      proyectarIso(cx - 16, cy + 8, 5),
      proyectarIso(cx - 16, cy + 8, 0),
      proyectarIso(cx + 16, cy + 8, 0),
    ],
    izq,
  );
  fillPoly(
    [
      proyectarIso(cx + 16, cy - 8, 5),
      proyectarIso(cx + 16, cy + 8, 5),
      proyectarIso(cx + 16, cy + 8, 0),
      proyectarIso(cx + 16, cy - 8, 0),
    ],
    der,
  );
  // Cabina / vidrio
  fillPoly(isoRect(cx - 8, cy - 6, cx + 7, cy + 6, 8), aclarar(base, 0.28));
  fillPoly(isoRect(cx + 3, cy - 5, cx + 9, cy + 5, 6), rgba(30, 41, 59, 210));
}

dibujarCarroIso(762, 366, '#7C93C3');
dibujarCarroIso(830, 402, '#9AD0C2');
dibujarCarroIso(762, 438, '#6B82B8');
dibujarCarroIso(830, 474, '#9E7657');
dibujarCarroIso(762, 510, '#E2E8F0');

// ── 6. Sombras proyectadas en el suelo de todos los bloques ────────────
const todasPiezas = ordenPintor(LUGARES);
for (const { lugar, caja } of todasPiezas) {
  const z = alturaDe(lugar);
  if (z <= 0) continue;
  const dx = z * 0.48;
  const dy = z * 0.28;
  fillPoly(
    isoRect(caja.minX + dx, caja.minY + dy, caja.maxX + dx, caja.maxY + dy, 0),
    rgba(24, 44, 34, 42),
  );
}

// ── 7. Edificios extruidos + árboles en orden topológico del pintor ────
// Cálculo de intervalos expuestos para suprimir costuras y muros ocultos.
function restarIntervalos(totalMin, totalMax, cubiertos) {
  let segs = [[totalMin, totalMax]];
  for (const [cMin, cMax] of cubiertos) {
    const next = [];
    for (const [a, b] of segs) {
      if (cMax <= a || cMin >= b) {
        next.push([a, b]);
      } else {
        if (a < cMin) next.push([a, cMin]);
        if (cMax < b) next.push([cMax, b]);
      }
    }
    segs = next;
  }
  return segs;
}

function dibujarSegmentoMuro({ p0, p1, zMin, zMax, color, esIzq, pisos, tipo }) {
  const poly = [
    proyectarIso(p0[0], p0[1], zMax),
    proyectarIso(p1[0], p1[1], zMax),
    proyectarIso(p1[0], p1[1], zMin),
    proyectarIso(p0[0], p0[1], zMin),
  ];
  fillPolyGrad(poly, aclarar(color, 0.08), oscurecer(color, 0.14));

  // Líneas de entrepiso y franjas de ventanas por nivel.
  const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
  const dirX = (p1[0] - p0[0]) / Math.max(1, len);
  const dirY = (p1[1] - p0[1]) / Math.max(1, len);
  const mostrarVentanas =
    len >= 18 && tipo !== 'BANOS' && tipo !== 'ESTACIONAMIENTO' && tipo !== 'DEPORTES';
  const vidrio = esIzq ? rgba(224, 242, 254, 130) : rgba(186, 230, 253, 95);

  for (let piso = 0; piso < pisos; piso++) {
    const basePiso = piso * ALTURA_PISO;
    const topePiso = (piso + 1) * ALTURA_PISO;
    if (topePiso <= zMin || basePiso >= zMax) continue;

    if (piso > 0 && basePiso > zMin) {
      strokeSegment(
        proyectarIso(p0[0], p0[1], basePiso),
        proyectarIso(p1[0], p1[1], basePiso),
        1.4,
        oscurecer(color, 0.35),
      );
    }

    if (mostrarVentanas) {
      const vz0 = Math.max(zMin, basePiso + 4);
      const vz1 = Math.min(zMax, topePiso - 4);
      if (vz1 - vz0 >= 4) {
        const margen = 6;
        const util = len - margen * 2;
        if (util >= 8) {
          const paso = 16;
          const cant = Math.max(1, Math.floor(util / paso));
          const anchoVentana = Math.min(9, (util / cant) * 0.62);
          const hueco = (util - cant * anchoVentana) / (cant + 1);
          for (let v = 0; v < cant; v++) {
            const d0 = margen + hueco * (v + 1) + anchoVentana * v;
            const d1 = d0 + anchoVentana;
            const wx0 = p0[0] + dirX * d0;
            const wy0 = p0[1] + dirY * d0;
            const wx1 = p0[0] + dirX * d1;
            const wy1 = p0[1] + dirY * d1;
            fillPoly(
              [
                proyectarIso(wx0, wy0, vz1),
                proyectarIso(wx1, wy1, vz1),
                proyectarIso(wx1, wy1, vz0),
                proyectarIso(wx0, wy0, vz0),
              ],
              vidrio,
            );
          }
        }
      }
    }
  }
}

// Árboles en zonas verdes sin solapar edificios.
const ARBOLES = [
  [126, 48, 12],
  [140, 108, 10],
  [124, 175, 11],
  [136, 250, 12],
  [124, 322, 10],
  [142, 375, 11],
  [184, 152, 10],
  [192, 238, 11],
  [190, 318, 10],
  [215, 456, 11],
  [225, 598, 11],
  [258, 675, 12],
  [318, 78, 10],
  [355, 78, 9],
  [400, 286, 8],
  [425, 286, 8],
  [622, 28, 11],
  [664, 28, 11],
  [608, 272, 10],
  [652, 272, 10],
  [488, 336, 9],
  [488, 370, 9],
  [688, 342, 10],
  [688, 460, 10],
  [690, 540, 10],
  [634, 654, 10],
  [735, 658, 10],
  [850, 598, 10],
  [896, 512, 9],
  [122, 682, 11],
  [164, 704, 10],
  [208, 690, 11],
];

function dibujarArbolIso(ax, ay, r) {
  const som = proyectarIso(ax + r * 0.45, ay + r * 0.3, 0);
  fillCircle(som[0], som[1], r * 1.15, rgba(22, 46, 30, 48));
  const tronco0 = proyectarIso(ax, ay, 0);
  const tronco1 = proyectarIso(ax, ay, r * 0.85);
  strokeSegment(tronco0, tronco1, 4, rgba(101, 67, 33, 255));
  const cBase = proyectarIso(ax, ay, r * 0.9);
  fillCircle(cBase[0], cBase[1], r * 1.15, rgba(61, 132, 74, 255));
  const cTop = proyectarIso(ax - r * 0.15, ay - r * 0.15, r * 1.35);
  fillCircle(cTop[0], cTop[1], r * 0.85, rgba(112, 184, 96, 255));
}

// Combinar piezas de edificios (con pisos >= 1) y árboles en un orden único del pintor.
const piezasEdificios = todasPiezas.filter(({ lugar }) => alturaDe(lugar) > 0);
const nodosDibujo = [
  ...piezasEdificios.map(({ lugar, caja }) => ({
    tipo: 'edificio',
    lugar,
    caja,
  })),
  ...ARBOLES.map(([ax, ay, r]) => ({
    tipo: 'arbol',
    ax,
    ay,
    r,
    caja: { minX: ax - r * 0.6, minY: ay - r * 0.6, maxX: ax + r * 0.6, maxY: ay + r * 0.6 },
  })),
];

// Ordenación topológica conjunta edificios + árboles.
const m = nodosDibujo.length;
const adj = Array.from({ length: m }, () => []);
const deg = new Array(m).fill(0);
for (let i = 0; i < m; i++) {
  const a = nodosDibujo[i].caja;
  for (let j = 0; j < m; j++) {
    if (i === j) continue;
    const b = nodosDibujo[j].caja;
    if ((a.maxX <= b.minX && a.minY < b.maxY) || (a.maxY <= b.minY && a.minX < b.maxX)) {
      adj[i].push(j);
      deg[j]++;
    }
  }
}
const cola = [];
for (let i = 0; i < m; i++) if (deg[i] === 0) cola.push(i);
const key = (n) => n.caja.minX + n.caja.minY;
cola.sort((i, j) => key(nodosDibujo[i]) - key(nodosDibujo[j]));
const ordenDibujo = [];
const vis = new Array(m).fill(false);
while (cola.length > 0) {
  const i = cola.shift();
  vis[i] = true;
  ordenDibujo.push(nodosDibujo[i]);
  for (const nxt of adj[i]) {
    deg[nxt]--;
    if (deg[nxt] === 0) cola.push(nxt);
  }
  cola.sort((u, v) => key(nodosDibujo[u]) - key(nodosDibujo[v]));
}
for (let i = 0; i < m; i++) if (!vis[i]) ordenDibujo.push(nodosDibujo[i]);

const techosDibujadosDeLugar = new Set();

for (const item of ordenDibujo) {
  if (item.tipo === 'arbol') {
    dibujarArbolIso(item.ax, item.ay, item.r);
    continue;
  }

  const { lugar, caja } = item;
  const z = alturaDe(lugar);
  const pisos = lugar.pisos ?? 1;
  const pal = PALETA_LUGAR[lugar.tipo];
  const colTecho = hexRgba(pal.techo);
  const colIzq = hexRgba(pal.muroIzq);
  const colDer = hexRgba(pal.muroDer);

  // 1) Muro sur (cara izquierda visible en iso): y = caja.maxY, x ∈ [minX, maxX].
  const tapasSur = [];
  for (const otra of piezasEdificios) {
    if (otra.caja === caja) continue;
    if (otra.caja.minY <= caja.maxY && otra.caja.maxY > caja.maxY && alturaDe(otra.lugar) >= z) {
      const i0 = Math.max(caja.minX, otra.caja.minX);
      const i1 = Math.min(caja.maxX, otra.caja.maxX);
      if (i1 > i0) tapasSur.push([i0, i1]);
    }
  }
  for (const [sx0, sx1] of restarIntervalos(caja.minX, caja.maxX, tapasSur)) {
    dibujarSegmentoMuro({
      p0: [sx1, caja.maxY],
      p1: [sx0, caja.maxY],
      zMin: 0,
      zMax: z,
      color: colIzq,
      esIzq: true,
      pisos,
      tipo: lugar.tipo,
    });
  }

  // 2) Muro este (cara derecha visible en iso): x = caja.maxX, y ∈ [minY, maxY].
  const tapasEste = [];
  for (const otra of piezasEdificios) {
    if (otra.caja === caja) continue;
    if (otra.caja.minX <= caja.maxX && otra.caja.maxX > caja.maxX && alturaDe(otra.lugar) >= z) {
      const i0 = Math.max(caja.minY, otra.caja.minY);
      const i1 = Math.min(caja.maxY, otra.caja.maxY);
      if (i1 > i0) tapasEste.push([i0, i1]);
    }
  }
  for (const [sy0, sy1] of restarIntervalos(caja.minY, caja.maxY, tapasEste)) {
    dibujarSegmentoMuro({
      p0: [caja.maxX, sy0],
      p1: [caja.maxX, sy1],
      zMin: 0,
      zMax: z,
      color: colDer,
      esIzq: false,
      pisos,
      tipo: lugar.tipo,
    });
  }

  // 3) Techo (para bloques en L, dibujar la unión limpia en cuanto toque su último rect).
  const rectsLugar = descomponerRects(lugar.poligono);
  if (rectsLugar.length === 1) {
    const polyTecho = isoRect(caja.minX, caja.minY, caja.maxX, caja.maxY, z);
    fillPoly(polyTecho, colTecho);
    // Bisel claro superior en aristas norte/oeste y borde fino diferenciador.
    strokePolyline([polyTecho[3], polyTecho[0], polyTecho[1]], 1.8, aclarar(colTecho, 0.42));
    strokePolyline(polyTecho, 1.5, rgba(255, 255, 255, 175), true);
  } else {
    fillPoly(isoRect(caja.minX, caja.minY, caja.maxX, caja.maxY, z), colTecho);
    if (!techosDibujadosDeLugar.has(lugar.id)) {
      const ultimaPieza = [...piezasEdificios].reverse().find((p) => p.lugar.id === lugar.id);
      if (ultimaPieza && ultimaPieza.caja === caja) {
        techosDibujadosDeLugar.add(lugar.id);
        const contorno = techoIso(lugar);
        strokePolyline(contorno, 1.6, rgba(255, 255, 255, 180), true);
      }
    }
  }
}

// ── Exportar PNG ───────────────────────────────────────────────────────
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
const png = new PNG({ width: W, height: H, colorType: 6 });
buf.copy(png.data);
const outBuffer = PNG.sync.write(png, { deflateLevel: 9 });
fs.writeFileSync(OUT_PATH, outBuffer);
console.log(
  `Generado ${path.relative(MOBILE_DIR, OUT_PATH)} (${W}x${H}, ${(outBuffer.length / 1024).toFixed(1)} KB)`,
);
