/**
 * Valores válidos para el Nivel 3 de segmentación (Trimestre / Egresado).
 *
 * Compartido entre Identidad, Comunicaciones y Notificaciones para mantener
 * los límites DSBC sin importar entre módulos de dominio.
 */
export const TRIMESTRES_SEGMENTACION = [
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  'EGRESADO',
] as const;

export type TrimestreSegmentacion = (typeof TRIMESTRES_SEGMENTACION)[number];
