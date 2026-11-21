import { ventanasDeMateria } from './proxima-clase';
import type { MateriaActualDTO } from './types';

export interface DiaSemanaHorario {
  /** ISO-8601: 1=lun … 7=dom. */
  iso: number;
  nombre: string;
  abrev: string;
  corto: string;
}

export const DIAS_SEMANA_HORARIO: readonly DiaSemanaHorario[] = [
  { iso: 1, nombre: 'Lunes', abrev: 'Lun', corto: 'LUN' },
  { iso: 2, nombre: 'Martes', abrev: 'Mar', corto: 'MAR' },
  { iso: 3, nombre: 'Miércoles', abrev: 'Mié', corto: 'MIÉ' },
  { iso: 4, nombre: 'Jueves', abrev: 'Jue', corto: 'JUE' },
  { iso: 5, nombre: 'Viernes', abrev: 'Vie', corto: 'VIE' },
  { iso: 6, nombre: 'Sábado', abrev: 'Sáb', corto: 'SÁB' },
  { iso: 7, nombre: 'Domingo', abrev: 'Dom', corto: 'DOM' },
];

export type TurnoHorario = 'manana' | 'tarde' | 'noche';

export interface BloqueHorario {
  tipo: 'bloque';
  id: string;
  numero: number;
  inicio: string;
  fin: string;
  inicioMin: number;
  finMin: number;
  turno: TurnoHorario;
}

export interface RecesoHorario {
  tipo: 'receso';
  id: string;
  etiqueta: string;
  inicio: string;
  fin: string;
  inicioMin: number;
  finMin: number;
}

export type FilaHorario = BloqueHorario | RecesoHorario;

/** Métricas de la grilla diaria (px): celda de clase, fila de receso y eje de horas. */
export const ALTO_BLOQUE_HORARIO = 58;
export const ALTO_RECESO_HORARIO = 24;
export const ANCHO_COLUMNA_HORA = 76;
/**
 * Alto de reserva de una hoja sin clases: mantiene el marco estable al pasar
 * de página sin dejar la tarjeta colapsada.
 */
export const ALTO_HOJA_SIN_CLASES = 168;

/** Convierte `"HH:MM"` (00:00–23:59) a minutos desde medianoche; null si es inválido. */
export function aMinutos(hora: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora.trim());
  if (!match) return null;
  const hh = Number(match[1]);
  const mm = Number(match[2]);
  return hh * 60 + mm;
}

function bloque(
  numero: number,
  inicio: string,
  fin: string,
  turno: TurnoHorario,
): BloqueHorario {
  return {
    tipo: 'bloque',
    id: `b${numero}`,
    numero,
    inicio,
    fin,
    inicioMin: aMinutos(inicio) ?? 0,
    finMin: aMinutos(fin) ?? 0,
    turno,
  };
}

function receso(id: string, etiqueta: string, inicio: string, fin: string): RecesoHorario {
  return {
    tipo: 'receso',
    id,
    etiqueta,
    inicio,
    fin,
    inicioMin: aMinutos(inicio) ?? 0,
    finMin: aMinutos(fin) ?? 0,
  };
}

/**
 * Grilla oficial de bloques horarios de UNIMAR: 21 bloques académicos de
 * 45 minutos (mañana, tarde y noche) y 3 recesos / cambios de turno.
 */
export const FILAS_HORARIO_UNIMAR: readonly FilaHorario[] = [
  // Turno mañana
  bloque(1, '07:10', '07:55', 'manana'),
  bloque(2, '07:55', '08:40', 'manana'),
  receso('r1', 'Receso', '08:40', '08:50'),
  bloque(3, '08:50', '09:35', 'manana'),
  bloque(4, '09:35', '10:20', 'manana'),
  bloque(5, '10:20', '11:05', 'manana'),
  bloque(6, '11:05', '11:50', 'manana'),
  bloque(7, '11:50', '12:35', 'manana'),
  // Cambio de turno mañana → tarde
  receso('r2', 'Receso', '12:35', '12:50'),
  // Turno tarde
  bloque(8, '12:50', '13:35', 'tarde'),
  bloque(9, '13:35', '14:20', 'tarde'),
  bloque(10, '14:20', '15:05', 'tarde'),
  bloque(11, '15:05', '15:50', 'tarde'),
  bloque(12, '15:50', '16:35', 'tarde'),
  bloque(13, '16:35', '17:20', 'tarde'),
  bloque(14, '17:20', '18:05', 'tarde'),
  bloque(15, '18:05', '18:50', 'tarde'),
  // Cambio de turno tarde → noche
  receso('r3', 'Receso', '18:50', '19:00'),
  // Turno noche
  bloque(16, '19:00', '19:45', 'noche'),
  bloque(17, '19:45', '20:30', 'noche'),
  bloque(18, '20:30', '21:15', 'noche'),
  bloque(19, '21:15', '22:00', 'noche'),
  bloque(20, '22:00', '22:45', 'noche'),
  bloque(21, '22:45', '23:30', 'noche'),
];

/**
 * Formatea `"HH:MM"` 24h a 12h determinista sin depender de `Intl`
 * (`'07:10'` → `'07:10 am'`, `'13:35'` → `'01:35 pm'`, `'00:00'` → `'12:00 am'`).
 */
export function formatearHora12(hora24: string): string {
  const minutos = aMinutos(hora24);
  if (minutos === null) return hora24;
  const hh24 = Math.floor(minutos / 60);
  const mm = minutos % 60;
  const sufijo = hh24 < 12 ? 'am' : 'pm';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${String(hh12).padStart(2, '0')}:${String(mm).padStart(2, '0')} ${sufijo}`;
}

/** Formatea un rango `"HH:MM"` → `'11:50 am – 02:20 pm'`. */
export function formatearRango12(inicio24: string, fin24: string): string {
  return `${formatearHora12(inicio24)} – ${formatearHora12(fin24)}`;
}

export interface PaletaMateria {
  acento: string;
  fondo: string;
  borde: string;
  texto: string;
}

const PALETA_POR_DEFECTO: PaletaMateria = {
  acento: '#0D4D98',
  fondo: '#EEF4FF',
  borde: '#BFDBFE',
  texto: '#0D4D98',
};

/**
 * Paleta institucional AA de 6 tonos para distinguir materias en el horario
 * semanal sin usar naranja `#FF7A00` (reservado a urgencias en STYLE.md §1.3).
 */
export const PALETA_HORARIO_MATERIAS: readonly PaletaMateria[] = [
  PALETA_POR_DEFECTO,
  { acento: '#059669', fondo: '#ECFDF5', borde: '#A7F3D0', texto: '#065F46' },
  { acento: '#D97706', fondo: '#FFFBEB', borde: '#FDE68A', texto: '#92400E' },
  { acento: '#7C3AED', fondo: '#F5F3FF', borde: '#DDD6FE', texto: '#5B21B6' },
  { acento: '#C2410C', fondo: '#FEF2F2', borde: '#FECACA', texto: '#9A3412' },
  { acento: '#0F766E', fondo: '#F0FDFA', borde: '#99F6E4', texto: '#115E59' },
];

export function paletaDeMateria(indice: number): PaletaMateria {
  const largo = PALETA_HORARIO_MATERIAS.length;
  const norm = ((indice % largo) + largo) % largo;
  return PALETA_HORARIO_MATERIAS[norm] ?? PALETA_POR_DEFECTO;
}

export interface ClaseEnHorario {
  id: string;
  materia: MateriaActualDTO;
  diaSemana: number;
  horaInicio: string;
  horaFin: string;
  aula?: string;
  /** Índice en `FILAS_HORARIO_UNIMAR` del primer bloque cubierto. */
  filaInicio: number;
  /** Índice en `FILAS_HORARIO_UNIMAR` del último bloque cubierto (inclusive). */
  filaFin: number;
  /** Cantidad de bloques académicos de 45 min que abarca la sesión. */
  cantidadBloques: number;
  paleta: PaletaMateria;
  /** Carril horizontal (0-indexado) cuando hay choques de horario en el mismo día. */
  carril: number;
  totalCarriles: number;
}

export interface LeyendaMateriaHorario {
  materia: MateriaActualDTO;
  paleta: PaletaMateria;
}

export interface HorarioSemanal {
  porDia: Record<number, ClaseEnHorario[]>;
  leyenda: LeyendaMateriaHorario[];
  tieneBloquesEstructurados: boolean;
  totalSesiones: number;
}

type ClaseSinCarril = Omit<ClaseEnHorario, 'carril' | 'totalCarriles'>;

function indicesCubiertos(inicioMin: number, finMin: number): number[] {
  const indices: number[] = [];
  for (let i = 0; i < FILAS_HORARIO_UNIMAR.length; i += 1) {
    const fila = FILAS_HORARIO_UNIMAR[i];
    if (!fila || fila.tipo !== 'bloque') continue;
    if (inicioMin < fila.finMin && finMin > fila.inicioMin) {
      indices.push(i);
    }
  }
  return indices;
}

/**
 * Asigna carriles horizontales por clúster conexo de solapamiento de filas
 * para que dos sesiones simultáneas compartan columna sin encimarse.
 */
function asignarCarriles(sesiones: ClaseSinCarril[]): ClaseEnHorario[] {
  if (sesiones.length === 0) return [];
  const ordenadas = [...sesiones].sort((a, b) => {
    if (a.filaInicio !== b.filaInicio) return a.filaInicio - b.filaInicio;
    return b.filaFin - a.filaFin;
  });

  const resultado: ClaseEnHorario[] = [];
  let cluster: ClaseSinCarril[] = [];
  let clusterFin = -1;

  const cerrarCluster = () => {
    if (cluster.length === 0) return;
    const finPorCarril: number[] = [];
    const asignaciones: { item: ClaseSinCarril; carril: number }[] = [];

    for (const item of cluster) {
      let carrilAsignado = -1;
      for (let c = 0; c < finPorCarril.length; c += 1) {
        const finCarril = finPorCarril[c] ?? -1;
        if (finCarril < item.filaInicio) {
          carrilAsignado = c;
          finPorCarril[c] = item.filaFin;
          break;
        }
      }
      if (carrilAsignado === -1) {
        carrilAsignado = finPorCarril.length;
        finPorCarril.push(item.filaFin);
      }
      asignaciones.push({ item, carril: carrilAsignado });
    }

    const totalCarriles = Math.max(1, finPorCarril.length);
    for (const { item, carril } of asignaciones) {
      resultado.push({ ...item, carril, totalCarriles });
    }
    cluster = [];
    clusterFin = -1;
  };

  for (const sesion of ordenadas) {
    if (cluster.length === 0 || sesion.filaInicio <= clusterFin) {
      cluster.push(sesion);
      clusterFin = Math.max(clusterFin, sesion.filaFin);
    } else {
      cerrarCluster();
      cluster.push(sesion);
      clusterFin = sesion.filaFin;
    }
  }
  cerrarCluster();

  return resultado;
}

/**
 * Proyecta las materias actuales del estudiante sobre la grilla oficial de
 * bloques horarios UNIMAR. Reutiliza `ventanasDeMateria` (misma fuente que
 * Home y `clasesDeDia`).
 */
export function construirHorarioSemanal(materias: MateriaActualDTO[]): HorarioSemanal {
  const sesionesPorDia: Record<number, ClaseSinCarril[]> = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: [],
  };
  const leyenda: LeyendaMateriaHorario[] = [];
  let totalSesiones = 0;

  materias.forEach((materia, idxMateria) => {
    const paleta = paletaDeMateria(idxMateria);
    leyenda.push({ materia, paleta });

    const ventanas = ventanasDeMateria(materia);
    ventanas.forEach((ventana, idxVentana) => {
      if (ventana.dia < 1 || ventana.dia > 7) return;
      const inicioMin = aMinutos(ventana.horaInicio);
      const finMin = aMinutos(ventana.horaFin);
      if (inicioMin === null || finMin === null || finMin <= inicioMin) return;

      const cubiertos = indicesCubiertos(inicioMin, finMin);
      const filaInicio = cubiertos[0];
      const filaFin = cubiertos[cubiertos.length - 1];
      if (filaInicio === undefined || filaFin === undefined) return;

      const listaDia = sesionesPorDia[ventana.dia];
      if (!listaDia) return;

      listaDia.push({
        id: `${materia.id}-${ventana.dia}-${ventana.horaInicio}-${idxVentana}`,
        materia,
        diaSemana: ventana.dia,
        horaInicio: ventana.horaInicio,
        horaFin: ventana.horaFin,
        aula: ventana.aula,
        filaInicio,
        filaFin,
        cantidadBloques: cubiertos.length,
        paleta,
      });
      totalSesiones += 1;
    });
  });

  const porDia: Record<number, ClaseEnHorario[]> = {};
  for (const dia of DIAS_SEMANA_HORARIO) {
    porDia[dia.iso] = asignarCarriles(sesionesPorDia[dia.iso] ?? []);
  }

  return {
    porDia,
    leyenda,
    tieneBloquesEstructurados: totalSesiones > 0,
    totalSesiones,
  };
}

/**
 * Recorta la jornada a las filas que contienen clases del día seleccionado.
 * Los recesos comprendidos entre sesiones se conservan; los tramos vacíos al
 * inicio y al final no obligan a recorrer las 21 filas de la grilla oficial.
 */
export function obtenerVentanaHorarioDia(sesiones: readonly ClaseEnHorario[]): {
  filas: readonly FilaHorario[];
  filaOrigen: number;
} {
  if (sesiones.length === 0) return { filas: [], filaOrigen: 0 };

  let filaInicio = FILAS_HORARIO_UNIMAR.length;
  let filaFin = -1;
  for (const sesion of sesiones) {
    filaInicio = Math.min(filaInicio, sesion.filaInicio);
    filaFin = Math.max(filaFin, sesion.filaFin);
  }

  return {
    filas: FILAS_HORARIO_UNIMAR.slice(filaInicio, filaFin + 1),
    filaOrigen: filaInicio,
  };
}

/**
 * Calcula la coordenada Y y alto exacto (en px) de un bloque sobre la grilla.
 * `filaOrigen` permite posicionarlo dentro de una jornada previamente recortada.
 */
export function calcularPosicionEnGrid(
  filaInicio: number,
  filaFin: number,
  altoBloque: number,
  altoReceso: number,
  filaOrigen = 0,
): { top: number; height: number } {
  let top = 0;
  for (let i = filaOrigen; i < filaInicio; i += 1) {
    const fila = FILAS_HORARIO_UNIMAR[i];
    if (!fila) continue;
    top += fila.tipo === 'bloque' ? altoBloque : altoReceso;
  }

  let height = 0;
  for (let i = filaInicio; i <= filaFin; i += 1) {
    const fila = FILAS_HORARIO_UNIMAR[i];
    if (!fila) continue;
    height += fila.tipo === 'bloque' ? altoBloque : altoReceso;
  }

  return { top, height };
}

/** Altura de una secuencia de bloques y recesos. */
export function alturaFilasHorario(
  filas: readonly FilaHorario[],
  altoBloque: number,
  altoReceso: number,
): number {
  let total = 0;
  for (const fila of filas) {
    total += fila.tipo === 'bloque' ? altoBloque : altoReceso;
  }
  return total;
}

/**
 * Índice de la página que debe quedar asentada tras un gesto: redondea el
 * offset al intervalo más cercano y lo acota a [0, total - 1]. Un offset que
 * quedó entre dos páginas (snap interrumpido) siempre resuelve a una.
 */
export function indiceAsentado(offset: number, intervalo: number, total: number): number {
  if (intervalo <= 0 || total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, Math.round(offset / intervalo)));
}

/** Altura total de la grilla completa (21 bloques + 3 recesos). */
export function alturaTotalGrid(altoBloque: number, altoReceso: number): number {
  return alturaFilasHorario(FILAS_HORARIO_UNIMAR, altoBloque, altoReceso);
}

/**
 * true cuando una clase continua del día atraviesa la fila de receso
 * (p. ej. una clase de 11:50 a 13:35 que cruza el receso de 12:35–12:50).
 */
export function recesoCubiertoPorClase(
  indiceFilaGlobal: number,
  sesiones: readonly ClaseEnHorario[],
): boolean {
  return sesiones.some(
    (sesion) => sesion.filaInicio < indiceFilaGlobal && sesion.filaFin > indiceFilaGlobal,
  );
}

/** true si `ahora` cae dentro de la ventana [horaInicio, horaFin) en el día ISO de `clase`. */
export function estaEnCurso(clase: ClaseEnHorario, ahora: Date): boolean {
  const diaIso = ahora.getDay() === 0 ? 7 : ahora.getDay();
  if (diaIso !== clase.diaSemana) return false;
  const inicioMin = aMinutos(clase.horaInicio);
  const finMin = aMinutos(clase.horaFin);
  if (inicioMin === null || finMin === null || finMin <= inicioMin) return false;
  const actualMin = ahora.getHours() * 60 + ahora.getMinutes();
  return actualMin >= inicioMin && actualMin < finMin;
}
