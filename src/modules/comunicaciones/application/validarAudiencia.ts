import type { DbTx } from '../../../shared/kernel/db';
import { BadRequestError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';

/**
 * Valida la coherencia jerárquica del pensum:
 * - Todo plan debe existir.
 * - Su carrera debe pertenecer a un decanato permitido.
 * - Si se eligieron carreras, el plan debe pertenecer a una de ellas.
 *
 * El pensum es un filtro independiente (un plan ya identifica su carrera),
 * pero si ambos se seleccionan no se permiten combinaciones imposibles.
 */
export async function validarPensumsEnCarreras(params: {
  tx: DbTx;
  repo: IComunicadoRepository;
  pensumIds: number[];
  carreraIds: number[];
  decanatosPermitidos: number[];
  esRestringidoDecanatoPropio: boolean;
}): Promise<void> {
  const { tx, repo, pensumIds, carreraIds, decanatosPermitidos, esRestringidoDecanatoPropio } =
    params;
  if (pensumIds.length === 0) return;

  if (decanatosPermitidos.length === 0) {
    throw new BadRequestError('Selecciona al menos un decanato antes de elegir pensums.');
  }

  const carrerasSeleccionadas = new Set(carreraIds);
  const mapa = await repo.obtenerCarrerasDePensums(tx, pensumIds);

  for (const pensumId of pensumIds) {
    const info = mapa.get(pensumId);
    if (info === undefined) {
      throw new BadRequestError('Alguno de los pensums seleccionados no existe.');
    }
    if (!decanatosPermitidos.includes(info.decanatoId)) {
      throw new BadRequestError(
        esRestringidoDecanatoPropio
          ? 'Solo puedes seleccionar pensums pertenecientes a tu propio decanato.'
          : 'Todos los pensums deben pertenecer a los decanatos seleccionados.',
      );
    }
    if (carrerasSeleccionadas.size > 0 && !carrerasSeleccionadas.has(info.carreraId)) {
      throw new BadRequestError(
        'Cada pensum seleccionado debe pertenecer a una de las carreras elegidas.',
      );
    }
  }
}

export async function validarCarrerasEnDecanatos(params: {
  tx: DbTx;
  repo: IComunicadoRepository;
  carreraIds: number[];
  decanatosPermitidos: number[];
  esRestringidoDecanatoPropio: boolean;
}): Promise<void> {
  const { tx, repo, carreraIds, decanatosPermitidos, esRestringidoDecanatoPropio } = params;
  if (carreraIds.length === 0) return;

  if (decanatosPermitidos.length === 0) {
    throw new BadRequestError('Selecciona al menos un decanato antes de elegir carreras.');
  }

  const mapa = await repo.obtenerDecanatosDeCarreras(tx, carreraIds);
  for (const carreraId of carreraIds) {
    const decanatoDeCarrera = mapa.get(carreraId);
    if (decanatoDeCarrera === undefined) {
      throw new BadRequestError('Alguna de las carreras seleccionadas no existe.');
    }
    if (!decanatosPermitidos.includes(decanatoDeCarrera)) {
      throw new BadRequestError(
        esRestringidoDecanatoPropio
          ? 'Solo puedes seleccionar carreras pertenecientes a tu propio decanato.'
          : 'Todas las carreras deben pertenecer a los decanatos seleccionados.',
      );
    }
  }
}
