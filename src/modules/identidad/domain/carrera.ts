/**
 * Entidad del dominio Identidad: carrera académica perteneciente a un decanato.
 *
 * Tabla de sistema (`carreras`, migración 20261121130000): alimenta el Nivel 2
 * de segmentación en Comunicados y Avisos de Decanato.
 */
export interface Carrera {
  id: number;
  decanatoId: number;
  nombre: string;
}
