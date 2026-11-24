import { PLANES_PENSUM } from './datos.generated';
import type { PlanPensum } from './tipos';

/**
 * Índice del pénsum local: conecta el nombre de carrera que devuelve el
 * perfil académico (texto libre, puede traer "mención" o variantes) con los
 * planes compilados desde `assets/pensum/*.md`.
 *
 * Los nombres NO se comparan literales: se normaliza (sin acentos, sin
 * puntuación, minúsculas) contra los alias declarados en el generador.
 */
export function normalizarNombreCarrera(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** "17-6" > "17-5"; "07-B" > "07-A"; sin versión queda al final. */
function compararVersiones(a: string | null, b: string | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;

  const patron = /^(\d+)-([0-9A-Za-z]+)$/;
  const pa = a.match(patron);
  const pb = b.match(patron);
  if (!pa || !pb) return b.localeCompare(a);

  const mayorA = Number.parseInt(pa[1] ?? '', 10);
  const mayorB = Number.parseInt(pb[1] ?? '', 10);
  if (mayorA !== mayorB) return mayorB - mayorA;

  const sufijoA = pa[2] ?? '';
  const sufijoB = pb[2] ?? '';
  const numA = Number.parseInt(sufijoA, 10);
  const numB = Number.parseInt(sufijoB, 10);
  const esNumA = Number.isFinite(numA) && String(numA) === sufijoA;
  const esNumB = Number.isFinite(numB) && String(numB) === sufijoB;
  if (esNumA && esNumB) return numB - numA;
  return sufijoB.localeCompare(sufijoA);
}

/**
 * Planes que corresponden a la carrera del estudiante, del más reciente al
 * más antiguo. [] si no hay archivo local (la pantalla cae al endpoint).
 */
export function planesDeCarrera(
  carrera: string | null | undefined,
): PlanPensum[] {
  if (!carrera) return [];
  const objetivo = normalizarNombreCarrera(carrera);
  if (!objetivo) return [];

  let coincidencias = PLANES_PENSUM.filter((plan) =>
    plan.aliasCarrera.some(
      (alias) => normalizarNombreCarrera(alias) === objetivo,
    ),
  );

  // La API real puede devolver el nombre con sufijos ("(TRIM)", mención…).
  // Contención solo con alias suficientemente específicos para no ligar
  // carreras distintas.
  if (coincidencias.length === 0) {
    coincidencias = PLANES_PENSUM.filter((plan) =>
      plan.aliasCarrera.some((alias) => {
        const normalizado = normalizarNombreCarrera(alias);
        return normalizado.length >= 5 && objetivo.includes(normalizado);
      }),
    );
  }

  return coincidencias.sort((a, b) => compararVersiones(a.version, b.version));
}

export function buscarPlan(planId: string | null | undefined): PlanPensum | null {
  if (!planId) return null;
  return PLANES_PENSUM.find((plan) => plan.id === planId) ?? null;
}

/** Etiqueta visible del plan ("Plan 17-6"); sin versión, solo "Plan". */
export function etiquetaPlan(plan: PlanPensum): string {
  return plan.version ? `Plan ${plan.version}` : 'Plan';
}

/** Código → nombre de materia dentro de un plan (para leer las prelaciones). */
export function mapaNombresPorCodigo(plan: PlanPensum): Map<string, string> {
  const mapa = new Map<string, string>();
  for (const grupo of plan.grupos) {
    for (const materia of grupo.materias) {
      if (materia.codigo && !mapa.has(materia.codigo)) {
        mapa.set(materia.codigo, materia.nombre);
      }
    }
  }
  return mapa;
}

/**
 * Resumen corto para las tarjetas del selector y la cabecera del detalle.
 * Solo cuenta trimestres: las secciones complementarias (electivas,
 * seminarios, modalidades) son menús de opciones y no carga obligatoria.
 */
export function resumenPlan(plan: PlanPensum): string {
  const trimestres = plan.grupos.filter((grupo) => grupo.trimestre !== null);
  const unidades =
    plan.totalUc !== null ? ` · ${plan.totalUc} UC` : '';
  return `${trimestres.length} trimestres${unidades}`;
}
