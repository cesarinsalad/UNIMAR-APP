/**
 * Lógica pura para presentar y calcular el próximo envío del recordatorio
 * mensual de cuotas (día 15 a las 9:00 a. m., hora de Venezuela UTC-4).
 *
 * Sin imports de Expo ni Intl.DateTimeFormat para ejecutarse de forma
 * determinista en Hermes, web y Jest.
 */
export const OFFSET_VENEZUELA_MS = 4 * 60 * 60 * 1000;
export const DIA_RECORDATORIO_CUOTA = 15;
export const HORA_RECORDATORIO_CUOTA = 9;

const MESES_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
] as const;

export interface FechaRecordatorioCuota {
  anio: number;
  mes: number;
  dia: number;
}

export function calcularProximoRecordatorio(ahora: Date = new Date()): FechaRecordatorioCuota {
  const caracas = new Date(ahora.getTime() - OFFSET_VENEZUELA_MS);
  let anio = caracas.getUTCFullYear();
  let mes = caracas.getUTCMonth() + 1;
  const dia = caracas.getUTCDate();
  const hora = caracas.getUTCHours();

  if (
    dia > DIA_RECORDATORIO_CUOTA ||
    (dia === DIA_RECORDATORIO_CUOTA && hora >= HORA_RECORDATORIO_CUOTA)
  ) {
    mes += 1;
    if (mes > 12) {
      mes = 1;
      anio += 1;
    }
  }

  return { anio, mes, dia: DIA_RECORDATORIO_CUOTA };
}

export function formatearProximoRecordatorio(fecha: FechaRecordatorioCuota): string {
  const nombreMes = MESES_ES[fecha.mes - 1] ?? 'enero';
  return `${fecha.dia} de ${nombreMes} de ${fecha.anio} · 9:00 a. m.`;
}

export function descripcionRecordatorioCuotas(activo?: boolean): string {
  return activo
    ? 'Activo · Cada día 15 a las 9:00 a. m.'
    : 'Aviso mensual el día 15 de cada mes';
}
