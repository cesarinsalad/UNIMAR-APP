import type { Comunicado, TrimestreSegmentacion } from './types';

export interface PerfilCarrusel {
  decanatoId: number | null;
  carreraId?: number | null;
  pensumId?: number | null;
  trimestre?: number | null;
  esEgresado?: boolean;
}

function normalizarPerfil(perfil: number | null | PerfilCarrusel): PerfilCarrusel {
  if (typeof perfil === 'number' || perfil === null) {
    return { decanatoId: perfil };
  }
  return perfil;
}

function coincideConSegmentacion(
  comunicado: Comunicado,
  perfil: PerfilCarrusel,
  carrerasPorId?: ReadonlyMap<number, { decanatoId: number }>,
  pensumsPorId?: ReadonlyMap<number, { carreraId: number }>,
): boolean {
  const decanatosObjetivo =
    comunicado.tipo === 'AVISO_DECANATO' && comunicado.decanatoEmisorId !== null
      ? [comunicado.decanatoEmisorId]
      : comunicado.decanatoIds;
  const carreraIds = comunicado.carreraIds ?? [];
  const pensumIds = comunicado.pensumIds ?? [];
  const trimestres = comunicado.trimestres ?? [];
  const tieneSegmentacion =
    decanatosObjetivo.length > 0 ||
    carreraIds.length > 0 ||
    pensumIds.length > 0 ||
    trimestres.length > 0;
  if (!tieneSegmentacion) return false;

  if (
    decanatosObjetivo.length > 0 &&
    (perfil.decanatoId === null || !decanatosObjetivo.includes(perfil.decanatoId))
  ) {
    return false;
  }

  if (carreraIds.length > 0) {
    // Refinamiento por decanato: si el comunicado eligió carreras del decanato
    // del usuario, exige coincidencia de carrera; si eligió carreras de otro
    // decanato (en selección multi-decanato), no excluye al usuario.
    const restringeDecanatoUsuario =
      !carrerasPorId ||
      carrerasPorId.size === 0 ||
      perfil.decanatoId === null ||
      carreraIds.some((id) => carrerasPorId.get(id)?.decanatoId === perfil.decanatoId);

    if (
      restringeDecanatoUsuario &&
      (perfil.carreraId == null || !carreraIds.includes(perfil.carreraId))
    ) {
      return false;
    }
  }

  if (pensumIds.length > 0) {
    // Mismo refinamiento multi-decanato que carreras: el plan restringe al
    // usuario solo si pertenece a un decanato incluido en la audiencia.
    const restringeDecanatoUsuario =
      !pensumsPorId ||
      pensumsPorId.size === 0 ||
      perfil.decanatoId === null ||
      pensumIds.some((id) => {
        const pensum = pensumsPorId.get(id);
        const carrera = pensum ? carrerasPorId?.get(pensum.carreraId) : undefined;
        return carrera?.decanatoId === perfil.decanatoId;
      });

    if (
      restringeDecanatoUsuario &&
      (perfil.pensumId == null || !pensumIds.includes(perfil.pensumId))
    ) {
      return false;
    }
  }

  if (trimestres.length > 0) {
    const claveUsuario: TrimestreSegmentacion | null = perfil.esEgresado
      ? 'EGRESADO'
      : perfil.trimestre != null
        ? (String(perfil.trimestre) as TrimestreSegmentacion)
        : null;
    if (!claveUsuario || !trimestres.includes(claveUsuario)) {
      return false;
    }
  }

  return true;
}

/**
 * Selección de noticias para el carrusel de la tab Noticias: prioriza lo
 * cercano al perfil del usuario (decanato, carrera y trimestre/egresado),
 * luego lo visual (portada) y finalmente lo fresco (publicado/creado más
 * reciente).
 */
export function seleccionarParaCarrusel(
  comunicados: Comunicado[],
  perfilUsuario: number | null | PerfilCarrusel,
  max = 5,
  carrerasPorId?: ReadonlyMap<number, { decanatoId: number }>,
  pensumsPorId?: ReadonlyMap<number, { carreraId: number }>,
): Comunicado[] {
  const perfil = normalizarPerfil(perfilUsuario);
  const fechaDe = (c: Comunicado) =>
    new Date(c.publicadoAt ?? c.createdAt).getTime();

  const ordenados = [...comunicados].sort((a, b) => {
    const deUsuario = coincideConSegmentacion(a, perfil, carrerasPorId, pensumsPorId);
    const deUsuarioB = coincideConSegmentacion(b, perfil, carrerasPorId, pensumsPorId);
    if (deUsuario !== deUsuarioB) return deUsuario ? -1 : 1;
    const conPortada = a.imagenPath !== null;
    const conPortadaB = b.imagenPath !== null;
    if (conPortada !== conPortadaB) return conPortada ? -1 : 1;
    return fechaDe(b) - fechaDe(a);
  });

  return ordenados.slice(0, max);
}
