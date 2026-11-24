/**
 * Modelo del pénsum local (compilado desde `assets/pensum/*.md`).
 *
 * A diferencia del contrato de `/academico/pensum`, aquí se conserva la
 * oferta oficial completa: HT (horas teóricas), HP (horas prácticas), THS
 * (total de horas semanales), UC (unidades de crédito) y el texto original de
 * las prelaciones ("100 U.C.", "MODGR01", códigos).
 */
export interface MateriaPensum {
  /** `null` en electivas/sociohumanísticas sin código (el Markdown trae "-"). */
  codigo: string | null;
  nombre: string;
  ht: number;
  hp: number;
  ths: number;
  uc: number;
  /** Texto literal de la columna Prelaciones, ya separado por comas. */
  prelaciones: string[];
}

export interface TotalesPensum {
  ht: number;
  hp: number;
  ths: number;
  uc: number;
}

export interface GrupoPensum {
  /** Título original de la sección ("Periodo 5", "Electiva", …). */
  titulo: string;
  /** 1–13 cuando la sección es un trimestre; `null` en complementarias. */
  trimestre: number | null;
  materias: MateriaPensum[];
  /** Fila TOTALES del Markdown; ausente en electivas/seminarios. */
  totales: TotalesPensum | null;
}

export interface PlanPensum {
  /** Identificador estable usado por la ruta `/academico/pensum/[planId]`. */
  id: string;
  carrera: string;
  mencion: string | null;
  /** Código del plan ("17-6", "07-B"); `null` si el documento no lo trae. */
  version: string | null;
  tituloOriginal: string;
  /** `TOTAL UC` / `TOTAL DE CRÉDITOS`; `null` si el documento no lo declara. */
  totalUc: number | null;
  grupos: GrupoPensum[];
  /** Nombres de carrera que resuelven a este plan (incluye variantes). */
  aliasCarrera: string[];
}
