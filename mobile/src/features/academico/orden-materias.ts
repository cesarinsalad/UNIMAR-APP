import { diaIsoHoy } from './helpers';
import { ventanasDeMateria } from './proxima-clase';
import type { MateriaActualDTO } from './types';

/** true si la materia tiene alguna ventana en el día ISO-8601 `diaIso`
 *  (1=lun … 7=dom). Usa la misma fuente que Horario/Inicio: `franjas` con
 *  prioridad y fallback `dias_semana` + `hora_inicio/fin`. */
export function tieneClaseEnDia(materia: MateriaActualDTO, diaIso: number): boolean {
  if (diaIso < 1 || diaIso > 7) return false;
  return ventanasDeMateria(materia).some((ventana) => ventana.dia === diaIso);
}

/** Alfabético por nombre (ignora tildes/mayúsculas), desempate por código
 *  y, al final, por id para que el orden sea siempre determinista. */
function compararAlfabetico(a: MateriaActualDTO, b: MateriaActualDTO): number {
  const porNombre = a.nombre.localeCompare(b.nombre, 'es', {
    sensitivity: 'base',
    numeric: true,
  });
  if (porNombre !== 0) return porNombre;

  const porCodigo = a.codigo.localeCompare(b.codigo, 'es', {
    sensitivity: 'base',
    numeric: true,
  });
  if (porCodigo !== 0) return porCodigo;

  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

/**
 * Orden de las materias en curso de la sección Notas:
 *  1. Materias con clase HOY primero.
 *  2. Dentro de cada grupo, alfabético por nombre.
 *
 * Devuelve una copia: el array de la query se mantiene intacto. `diaIso`
 * se inyecta para poder fijarlo en tests; por defecto es el día local.
 */
export function ordenarMateriasActuales(
  materias: MateriaActualDTO[],
  diaIso: number = diaIsoHoy(),
): MateriaActualDTO[] {
  return [...materias].sort((a, b) => {
    const aHoy = tieneClaseEnDia(a, diaIso) ? 0 : 1;
    const bHoy = tieneClaseEnDia(b, diaIso) ? 0 : 1;
    if (aHoy !== bHoy) return aHoy - bHoy;
    return compararAlfabetico(a, b);
  });
}
