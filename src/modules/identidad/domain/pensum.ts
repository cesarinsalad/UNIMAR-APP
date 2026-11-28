/**
 * Entidad del dominio Identidad: pensum (plan de estudios) de una carrera.
 *
 * Tabla de sistema (`pensums`, migración 20261127120000): catálogo estable
 * que alimenta el atributo académico del estudiante y la segmentación de
 * Comunicados y Avisos de Decanato. No es el contenido curricular, que vive
 * en el módulo Académico.
 */
export interface Pensum {
  id: number;
  carreraId: number;
  /** Código oficial de Control de Estudios: "17-5", "17-6", "ÚNICO"… */
  codigo: string;
  nombre: string;
}
