import { rangoCodigos } from '../codigos';
import type { Lugar, Punto } from '../types';

/**
 * Catálogo del campus calcado del plano institucional (impreso, 1024×737).
 * Las coordenadas viven en espacio de planta y alimentan tanto al generador
 * isométrico como a la detección de toques y resaltados en runtime.
 *
 * Edificios multinivel conocidos:
 * - Bloque A-30 a 39 (3 pisos: 3 aulas en PB, 4 en Piso 1 y 4 en Piso 2;
 *   distribución exacta aula→piso pendiente de relevar).
 * - Bloque A-01 a 04 (3 pisos con PB; distribución exacta pendiente).
 * - Bloque Innovar / PEV / Consejo Superior (2 pisos con PB).
 * - Bloque Rectorado / Uniradio (2 pisos: Uniradio en PB y Rectorado en Piso 1).
 * - Bloque Vicerrectorado de Extensión / Decanato de Humanidades (2 pisos: Decanato en PB y Vicerrectorado en Piso 1).
 * - Bloque A-20 y A-21 (2 pisos: PB administrativa + aulas 18–21 en Piso 1).
 * - Bloque Sala de Conferencias 2 / A-40 a 42 (2 pisos).
 * - Bloque Labs 3, 5/6 y A-27 a 29 (Lab. 5 en PB y Lab. 6 en Piso 1).
 */
export const MIN_X_PLANO = -160;
export const ANCHO_PLANO = 1024;
export const ALTO_PLANO = 800;

/** Rectángulo [x1,y1]→[x2,y2] como polígono horario. */
function rect(x1: number, y1: number, x2: number, y2: number): Punto[] {
  return [
    [x1, y1],
    [x2, y1],
    [x2, y2],
    [x1, y2],
  ];
}

export const LUGARES: readonly Lugar[] = [
  // ── Franja norte ────────────────────────────────────────────────────
  {
    id: 'sala-conferencias-2',
    nombre: 'Sala de Conferencias 2',
    rotulo: 'S. Conf. 2',
    tipo: 'SALA',
    pisos: 2,
    piso: 1,
    referente: true,
    poligono: rect(250, 11, 366, 35),
  },
  { id: 'a-42', nombre: 'A-42', tipo: 'AULA', codigos: ['A42'], pisos: 2, poligono: rect(250, 35, 288, 60) },
  { id: 'a-41', nombre: 'A-41', tipo: 'AULA', codigos: ['A41'], pisos: 2, poligono: rect(288, 35, 327, 60) },
  { id: 'a-40', nombre: 'A-40', tipo: 'AULA', codigos: ['A40'], pisos: 2, poligono: rect(327, 35, 366, 60) },
  { id: 'cafetin-norte', nombre: 'Cafetín', tipo: 'COMIDA', poligono: rect(209, 70, 248, 106) },
  {
    id: 'bienestar-estudiantil',
    nombre: 'Bienestar Estudiantil',
    rotulo: 'Bienestar',
    tipo: 'SERVICIOS',
    pisos: 3,
    poligono: rect(411, 10, 465, 50),
  },
  {
    id: 'control-estudios',
    nombre: 'Control de Estudios',
    rotulo: 'Control Est.',
    tipo: 'ADMINISTRATIVO',
    pisos: 3,
    poligono: rect(411, 50, 465, 96),
  },
  {
    id: 'a-30-39',
    nombre: 'A-30 a 39',
    tipo: 'AULA',
    codigos: rangoCodigos('A', 30, 39),
    pisos: 3,
    notaPisos: '3 pisos (PB, Piso 1 y Piso 2)',
    referente: true,
    poligono: rect(465, 10, 530, 96),
  },
  { id: 'banos-norte', nombre: 'Baños', tipo: 'BANOS', pisos: 1, poligono: rect(530, 72, 598, 96) },
  {
    id: 'postgrado',
    nombre: 'Postgrado e Investigación',
    rotulo: 'Postgrado',
    tipo: 'ADMINISTRATIVO',
    referente: true,
    poligono: rect(703, 50, 798, 102),
  },
  { id: 'simarca', nombre: 'Simarca', tipo: 'ADMINISTRATIVO', poligono: rect(798, 50, 888, 102) },

  // ── Bloques centrales ───────────────────────────────────────────────
  { id: 'a-29', nombre: 'A-29', tipo: 'AULA', codigos: ['A29'], poligono: rect(274, 124, 330, 168) },
  { id: 'lab-3', nombre: 'Lab. 3', tipo: 'LABORATORIO', codigos: ['L3'], poligono: rect(330, 124, 390, 168) },
  { id: 'a-28', nombre: 'A-28', tipo: 'AULA', codigos: ['A28'], poligono: rect(274, 168, 310, 212) },
  {
    id: 'lab-5-6',
    nombre: 'Lab. 5/6',
    tipo: 'LABORATORIO',
    codigos: ['L5', 'L6'],
    pisos: 2,
    notaPisos: '2 pisos (Lab. 5 en PB y Lab. 6 en Piso 1)',
    poligono: rect(310, 168, 352, 212),
  },
  { id: 'a-27', nombre: 'A-27', tipo: 'AULA', codigos: ['A27'], poligono: rect(352, 168, 390, 212) },
  { id: 'a-24', nombre: 'A-24', tipo: 'AULA', codigos: ['A24'], poligono: rect(411, 117, 458, 212) },
  { id: 'a-25', nombre: 'A-25', tipo: 'AULA', codigos: ['A25'], poligono: rect(458, 117, 519, 167) },
  { id: 'a-26', nombre: 'A-26', tipo: 'AULA', codigos: ['A26'], poligono: rect(519, 117, 566, 212) },
  { id: 'salon-dibujo', nombre: 'Salón de Dibujo', rotulo: 'Dibujo', tipo: 'SALA', poligono: rect(588, 106, 630, 175) },
  { id: 'a-23', nombre: 'A-23', tipo: 'AULA', codigos: ['A23'], poligono: rect(630, 106, 683, 175) },
  { id: 'sala-conferencias-1', nombre: 'Sala de Conferencias 1', rotulo: 'S. Conf. 1', tipo: 'SALA', poligono: rect(588, 175, 630, 248) },
  { id: 'a-22', nombre: 'A-22', tipo: 'AULA', codigos: ['A22'], poligono: rect(630, 175, 683, 248) },
  {
    id: 'contabilidad',
    nombre: 'Contabilidad',
    tipo: 'ADMINISTRATIVO',
    referente: true,
    poligono: rect(703, 106, 805, 186),
  },
  {
    id: 'administracion',
    nombre: 'Administración',
    tipo: 'ADMINISTRATIVO',
    referente: true,
    poligono: [
      [805, 106],
      [888, 106],
      [888, 272],
      [834, 272],
      [834, 186],
      [805, 186],
    ],
  },
  { id: 'caja', nombre: 'Caja', tipo: 'ADMINISTRATIVO', referente: true, poligono: rect(768, 191, 834, 272) },
  {
    id: 'cafetin-este',
    nombre: 'Cafetín',
    tipo: 'COMIDA',
    poligono: rect(706, 214, 754, 268),
  },
  { id: 'seguridad', nombre: 'Seguridad', tipo: 'SERVICIOS', poligono: rect(892, 260, 918, 334) },

  // ── Biblioteca, Idiomas y Serv. Comunitario (1 piso) + Rectorado / Uniradio (2 pisos) ─
  {
    id: 'biblioteca',
    nombre: 'Biblioteca',
    tipo: 'SERVICIOS',
    referente: true,
    poligono: [
      [272, 232],
      [380, 232],
      [380, 361],
      [346, 361],
      [346, 318],
      [272, 318],
    ],
  },
  {
    id: 'servicio-comunitario',
    nombre: 'Servicio Comunitario',
    rotulo: 'Serv. Com.',
    tipo: 'SERVICIOS',
    poligono: rect(318, 318, 346, 338),
  },
  {
    id: 'rectorado',
    nombre: 'Rectorado',
    tipo: 'ADMINISTRATIVO',
    pisos: 2,
    piso: 1,
    referente: true,
    poligono: rect(412, 232, 452, 252),
  },
  { id: 'uniradio', nombre: 'Uniradio', tipo: 'SERVICIOS', pisos: 2, piso: 0, poligono: rect(412, 252, 452, 272) },
  {
    id: 'centro-idiomas',
    nombre: 'Centro de Idiomas',
    rotulo: 'Idiomas',
    tipo: 'SERVICIOS',
    poligono: rect(380, 318, 452, 361),
  },
  { id: 'banos-copiado', nombre: 'Baños', tipo: 'BANOS', poligono: rect(475, 232, 500, 297) },
  {
    id: 'centro-copiado',
    nombre: 'Centro de Copiado',
    rotulo: 'Copiado',
    tipo: 'SERVICIOS',
    referente: true,
    poligono: rect(500, 232, 566, 297),
  },
  {
    id: 'aula-abierta',
    nombre: 'Aula Abierta',
    tipo: 'SALA',
    referente: true,
    poligono: rect(526, 314, 632, 380),
  },
  {
    id: 'aula-magna',
    nombre: 'Aula Magna',
    tipo: 'SALA',
    pisos: 0,
    referente: true,
    poligono: [
      [188, 196],
      [216, 193],
      [220, 235],
      [192, 238],
    ],
  },

  // ── Bloques sur-centro ──────────────────────────────────────────────
  { id: 'a-13', nombre: 'A-13', tipo: 'AULA', codigos: ['A13'], poligono: rect(404, 399, 441, 432) },
  { id: 'a-14', nombre: 'A-14', tipo: 'AULA', codigos: ['A14'], poligono: rect(441, 399, 508, 432) },
  { id: 'a-12', nombre: 'A-12', tipo: 'AULA', codigos: ['A12'], poligono: rect(404, 432, 441, 466) },
  { id: 'a-11', nombre: 'A-11', tipo: 'AULA', codigos: ['A11'], poligono: rect(441, 432, 478, 466) },
  { id: 'a-10', nombre: 'A-10', tipo: 'AULA', codigos: ['A10'], poligono: rect(478, 432, 508, 466) },
  { id: 'sala-juicios', nombre: 'Sala de Juicios', rotulo: 'S. Juicios', tipo: 'SALA', poligono: rect(525, 400, 570, 433) },
  { id: 'a-15', nombre: 'A-15', tipo: 'AULA', codigos: ['A15'], poligono: rect(570, 400, 625, 433) },
  { id: 'a-16', nombre: 'A-16', tipo: 'AULA', codigos: ['A16'], poligono: rect(625, 400, 667, 433) },
  { id: 'lab-1', nombre: 'Lab. 1', tipo: 'LABORATORIO', codigos: ['L1'], poligono: rect(525, 433, 570, 466) },
  { id: 'lab-2', nombre: 'Lab. 2', tipo: 'LABORATORIO', codigos: ['L2'], poligono: rect(570, 433, 625, 466) },
  { id: 'a-17', nombre: 'A-17', tipo: 'AULA', codigos: ['A17'], poligono: rect(625, 433, 667, 466) },
  { id: 'comedor', nombre: 'Comedor', tipo: 'COMIDA', referente: true, poligono: rect(264, 466, 316, 508) },
  { id: 'banos-comedor', nombre: 'Baños', tipo: 'BANOS', poligono: rect(318, 466, 344, 508) },
  { id: 'cafetin-sur', nombre: 'Cafetín', tipo: 'COMIDA', referente: true, poligono: rect(266, 508, 342, 558) },
  { id: 'a-07', nombre: 'A-07', tipo: 'AULA', codigos: ['A7'], poligono: rect(404, 482, 452, 534) },
  { id: 'a-08', nombre: 'A-08', tipo: 'AULA', codigos: ['A8'], poligono: rect(452, 482, 480, 534) },
  { id: 'a-09', nombre: 'A-09', tipo: 'AULA', codigos: ['A9'], poligono: rect(480, 482, 508, 534) },
  {
    id: 'a-06',
    nombre: 'A-06',
    tipo: 'AULA',
    codigos: ['A6'],
    poligono: rect(404, 534, 466, 560),
  },
  {
    id: 'a-05',
    nombre: 'A-05',
    tipo: 'AULA',
    codigos: ['A5'],
    poligono: rect(466, 534, 508, 560),
  },
  {
    id: 'vicerrectorado-academico',
    nombre: 'Vicerrectorado Académico',
    rotulo: 'Vice. Acad.',
    tipo: 'ADMINISTRATIVO',
    pisos: 2,
    poligono: rect(525, 482, 570, 520),
  },
  { id: 'cejum', nombre: 'Cejum', tipo: 'SERVICIOS', pisos: 2, poligono: rect(570, 482, 625, 500) },
  {
    id: 'a-20',
    nombre: 'A-20',
    tipo: 'AULA',
    codigos: ['A20'],
    pisos: 2,
    piso: 1,
    poligono: rect(570, 500, 625, 520),
  },
  {
    id: 'a-18',
    nombre: 'A-18',
    tipo: 'AULA',
    codigos: ['A18'],
    poligono: rect(625, 482, 667, 500),
  },
  {
    id: 'a-19',
    nombre: 'A-19',
    tipo: 'AULA',
    codigos: ['A19'],
    poligono: rect(625, 500, 667, 520),
  },
  {
    id: 'a-21',
    nombre: 'A-21 · Sala de Profesores',
    rotulo: 'A-21',
    tipo: 'AULA',
    codigos: ['A21'],
    pisos: 2,
    piso: 1,
    poligono: rect(525, 520, 580, 561),
  },
  {
    id: 'decanato-estudios-generales',
    nombre: 'Decanato de Estudios Generales',
    rotulo: 'Dec. E. G.',
    tipo: 'ADMINISTRATIVO',
    poligono: rect(625, 520, 646, 561),
  },
  {
    id: 'decanato-ingenieria',
    nombre: 'Decanato de Ingeniería',
    rotulo: 'Dec. Ing.',
    tipo: 'ADMINISTRATIVO',
    poligono: rect(646, 520, 667, 561),
  },

  // ── Franja sur ──────────────────────────────────────────────────────
  {
    id: 'canchas',
    nombre: 'Canchas',
    tipo: 'DEPORTES',
    pisos: 0,
    referente: true,
    poligono: rect(50, 514, 170, 694),
  },
  { id: 'vicerrectorado-extension', nombre: 'Vicerrectorado de Extensión', rotulo: 'Vice. Ext.', tipo: 'ADMINISTRATIVO', pisos: 2, piso: 1, poligono: rect(343, 627, 381, 663) },
  { id: 'decanato-humanidades', nombre: 'Decanato de Humanidades y Arte', rotulo: 'Dec. Hum.', tipo: 'ADMINISTRATIVO', pisos: 2, piso: 0, poligono: rect(381, 627, 416, 663) },
  { id: 'recursos-humanos', nombre: 'Recursos Humanos', rotulo: 'RR. HH.', tipo: 'ADMINISTRATIVO', poligono: rect(343, 663, 391, 700) },
  { id: 'secretaria-general', nombre: 'Secretaría General', rotulo: 'Secretaría', tipo: 'ADMINISTRATIVO', poligono: rect(391, 663, 436, 700) },
  {
    id: 'aula-extension',
    nombre: 'Aula Extensión',
    tipo: 'SALA',
    referente: true,
    poligono: rect(440, 630, 484, 700),
  },
  { id: 'cst', nombre: 'CST', tipo: 'SERVICIOS', pisos: 3, poligono: rect(511, 589, 548, 618) },
  {
    id: 'decanato-derecho',
    nombre: 'Decanato de Derecho, Adm. y Contaduría',
    rotulo: 'Dec. Derecho',
    tipo: 'ADMINISTRATIVO',
    pisos: 3,
    poligono: rect(548, 589, 617, 618),
  },
  {
    id: 'lab-4',
    nombre: 'Lab. 4',
    tipo: 'LABORATORIO',
    codigos: ['L4'],
    pisos: 3,
    poligono: rect(511, 618, 548, 647),
  },
  {
    id: 'a-01-04',
    nombre: 'A-01 a 04',
    tipo: 'AULA',
    codigos: rangoCodigos('A', 1, 4),
    pisos: 3,
    notaPisos: '3 pisos (PB, Piso 1 y Piso 2)',
    referente: true,
    poligono: rect(548, 618, 617, 647),
  },
  { id: 'innovar', nombre: 'Innovar', tipo: 'SERVICIOS', pisos: 2, poligono: rect(394, 740, 452, 762) },
  { id: 'pev', nombre: 'PEV', tipo: 'SERVICIOS', pisos: 2, poligono: rect(452, 740, 509, 762) },
  {
    id: 'consejo-superior',
    nombre: 'Consejo Superior',
    tipo: 'ADMINISTRATIVO',
    pisos: 2,
    poligono: rect(394, 762, 509, 779),
  },
  {
    id: 'estacionamiento-estudiantes',
    nombre: 'Estacionamiento Estudiantes',
    rotulo: 'Estac. Est.',
    tipo: 'ESTACIONAMIENTO',
    pisos: 0,
    referente: true,
    poligono: rect(-124, 245, -6, 572),
  },
  {
    id: 'estacionamiento',
    nombre: 'Estacionamiento Profesores y Personal',
    rotulo: 'Estac. Prof.',
    tipo: 'ESTACIONAMIENTO',
    pisos: 0,
    referente: true,
    poligono: rect(715, 330, 880, 550),
  },
  { id: 'ceu', nombre: 'CEU', tipo: 'SERVICIOS', referente: true, poligono: rect(872, 532, 920, 637) },
  {
    id: 'servicios-generales',
    nombre: 'Servicios Generales',
    rotulo: 'Serv. Generales',
    tipo: 'SERVICIOS',
    referente: true,
    poligono: rect(782, 637, 920, 684),
  },
];
