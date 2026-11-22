import { nombreDia } from './helpers';
import type { MateriaActualDTO } from './types';

/**
 * Resultado de la búsqueda de la próxima clase.
 *
 * `enCurso` distingue la clase cuya ventana [inicio, fin) contiene a
 * `ahora`: la card de Home la muestra como "En curso" (minutosRestantes
 * en 0) en vez de "En X min". La clase en curso tiene prioridad total:
 * si hay varias, gana la primera del array.
 */
export interface ProximaClase {
  materia: MateriaActualDTO;
  /** Momento de la próxima ocurrencia (hoy o en un futuro). */
  inicio: Date;
  /** Fin de la ocurrencia (mismo día que `inicio`). */
  fin: Date;
  /** Math.round((inicio - ahora) / 60_000); 0 si enCurso. */
  minutosRestantes: number;
  /** `ahora` cae dentro de [inicioHoy, finHoy) de esta materia. */
  enCurso: boolean;
  /** Aula exacta donde ocurre esta clase (viene de la franja). */
  aula?: string;
}

/** Número de minuto del "HH:MM" → Date local con esa hora en `fechaBase`. */
export function minutosDeHora(hora: string, fechaBase: Date): Date {
  const partes = hora.split(':');
  const hh = partes[0] ?? '0';
  const mm = partes[1] ?? '0';
  const resultado = new Date(fechaBase.getFullYear(), fechaBase.getMonth(), fechaBase.getDate());
  resultado.setHours(Number(hh), Number(mm), 0, 0);
  return resultado;
}

/**
 * Ventana semanal de una materia: una franja exacta (`franjas`) o, en su
 * defecto, la compatibilidad con el horario plano (`dias_semana` +
 * `hora_inicio/fin`) replicado por día. El aula es por franja.
 */
export interface Ventana {
  dia: number;
  horaInicio: string;
  horaFin: string;
  aula?: string;
}

export function ventanasDeMateria(materia: MateriaActualDTO): Ventana[] {
  if (materia.franjas && materia.franjas.length > 0) {
    return materia.franjas.map((f) => ({
      dia: f.dia_semana,
      horaInicio: f.hora_inicio,
      horaFin: f.hora_fin,
      aula: f.aula,
    }));
  }
  const dias = materia.dias_semana;
  const horaInicio = materia.hora_inicio;
  if (!dias || dias.length === 0 || !horaInicio) return [];
  const horaFin = materia.hora_fin ?? horaInicio;
  return dias.map((dia) => ({ dia, horaInicio, horaFin, aula: materia.aula }));
}

/**
 * Cuenta legible para la pill de "Próxima clase" según los minutos
 * restantes: min < 1 h; horas redondeadas (150 min → "3 h") < 1 día;
 * días por piso (3947 min → "2 días") encima.
 */
export function etiquetaCuenta(minutos: number): string {
  if (minutos < 60) return `${Math.max(minutos, 0)} min`;
  if (minutos < 1440) return `${Math.round(minutos / 60)} h`;
  const dias = Math.floor(minutos / 1440);
  return dias === 1 ? '1 día' : `${dias} días`;
}

/**
 * Progreso normalizado (0..1) y minutos restantes hasta el fin cuando la clase
 * está en curso. Devuelve `null` si no está en curso o la duración es nula/inválida.
 */
export function progresoClase(
  clase: Pick<ProximaClase, 'inicio' | 'fin' | 'enCurso'>,
  ahora: Date,
): { fraccion: number; minutosFaltantesFin: number } | null {
  if (!clase.enCurso) return null;
  const duracion = clase.fin.getTime() - clase.inicio.getTime();
  if (duracion <= 0) return null;
  const transcurrido = ahora.getTime() - clase.inicio.getTime();
  const fraccion = Math.min(1, Math.max(0, transcurrido / duracion));
  const minutosFaltantesFin = Math.max(
    0,
    Math.round((clase.fin.getTime() - ahora.getTime()) / 60_000),
  );
  return { fraccion, minutosFaltantesFin };
}

/**
 * Etiqueta relativa del día de la próxima clase respecto a `ahora`:
 * `'Hoy'`, `'Mañana'` o el nombre del día de la semana (`'Lunes'`, etc.).
 */
export function etiquetaDiaClase(inicio: Date, ahora: Date): string {
  const msInicio = Date.UTC(inicio.getFullYear(), inicio.getMonth(), inicio.getDate());
  const msAhora = Date.UTC(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const diffDias = Math.round((msInicio - msAhora) / 86_400_000);
  if (diffDias === 0) return 'Hoy';
  if (diffDias === 1) return 'Mañana';
  const diaIso = inicio.getDay() === 0 ? 7 : inicio.getDay();
  return nombreDia(diaIso);
}

/**
 * Ocurrencia de una ventana más próxima a `ahora` para el día indicado
 * (recorre hacia adelante en semanas). Devuelve null si la ocurrencia
 * ya empezó o el dato es incoherente.
 */
function ocurrenciaPosterior(
  ventana: Ventana,
  fechaBase: Date,
  ahora: Date,
): { inicio: Date; fin: Date } | null {
  for (let offsetDias = 0; offsetDias <= 7; offsetDias += 1) {
    const candidato = new Date(
      fechaBase.getFullYear(),
      fechaBase.getMonth(),
      fechaBase.getDate() + offsetDias,
    );
    // getDay() da 0=domingo…6=sábado; el contrato usa ISO-8601 1=lun…7=dom.
    const diaIso = candidato.getDay() === 0 ? 7 : candidato.getDay();
    if (diaIso !== ventana.dia) continue;

    const inicio = minutosDeHora(ventana.horaInicio, candidato);
    if (inicio.getTime() <= ahora.getTime()) continue;

    const fin = minutosDeHora(ventana.horaFin, candidato);
    if (fin.getTime() < inicio.getTime()) continue; // dato incoherente: descartado
    return { inicio, fin };
  }
  return null;
}

/**
 * Clase en curso para una ventana: `ahora` dentro de la ventana
 * [inicio, fin) de una ocurrencia de hoy. Devuelve inicio/fin de esa
 * ventana o null si hoy no le toca clase o la ventana ya terminó.
 */
function ocurrenciaEnCurso(
  ventana: Ventana,
  ahora: Date,
): { inicio: Date; fin: Date } | null {
  const diaIso = ahora.getDay() === 0 ? 7 : ahora.getDay();
  if (diaIso !== ventana.dia) return null;

  const inicio = minutosDeHora(ventana.horaInicio, ahora);
  const fin = minutosDeHora(ventana.horaFin, ahora);
  const esVentana = ahora.getTime() >= inicio.getTime() && ahora.getTime() < fin.getTime();
  return esVentana ? { inicio, fin } : null;
}

/**
 * Próxima clase para la card de Home.
 *
 * Reglas (decisión de diseño Fase 1c):
 *  - Solo materias con horario estructurado: preferimos `franjas` (exactas
 *    por día/aula); sin ellas, `dias_semana` + `hora_inicio`.
 *  - Prioridad 1: clase EN CURSO (gana siempre; tie → primera del array).
 *  - Prioridad 2: ocurrencia futura más próxima; tie → posición previa.
 *  - Máximo alcance: 7 días hacia adelante (horario semanal repetitivo).
 */
export function proximaClase(
  materias: MateriaActualDTO[],
  ahora: Date,
): ProximaClase | null {
  // Ventanas aplanadas en orden estable: materia (orden del array) → franja.
  const ventanas = materias
    .map((materia) => ({ materia, ventanas: ventanasDeMateria(materia) }))
    .flatMap(({ materia, ventanas }) =>
      ventanas.map((ventana) => ({ materia, ventana })),
    );

  // 1) En curso → la primera en orden plano.
  for (const { materia, ventana } of ventanas) {
    const ventanaHoy = ocurrenciaEnCurso(ventana, ahora);
    if (ventanaHoy) {
      return {
        materia,
        inicio: ventanaHoy.inicio,
        fin: ventanaHoy.fin,
        minutosRestantes: 0,
        enCurso: true,
        aula: ventana.aula,
      };
    }
  }

  // 2) Futuras: gana la más próxima (tie → posición previa en el orden plano).
  let ganadora: {
    materia: MateriaActualDTO;
    ventana: Ventana;
    inicio: Date;
    fin: Date;
  } | null = null;
  for (const { materia, ventana } of ventanas) {
    const ocurrencia = ocurrenciaPosterior(ventana, ahora, ahora);
    if (!ocurrencia) continue;
    if (
      !ganadora ||
      ocurrencia.inicio.getTime() < ganadora.inicio.getTime()
    ) {
      ganadora = {
        materia,
        ventana,
        inicio: ocurrencia.inicio,
        fin: ocurrencia.fin,
      };
    }
  }
  if (!ganadora) return null;

  return {
    materia: ganadora.materia,
    inicio: ganadora.inicio,
    fin: ganadora.fin,
    minutosRestantes: Math.round((ganadora.inicio.getTime() - ahora.getTime()) / 60_000),
    enCurso: false,
    aula: ganadora.ventana.aula,
  };
}
