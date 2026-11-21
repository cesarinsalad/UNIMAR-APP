import type { DbTx } from '../../../shared/kernel/db';
import { BadRequestError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';

/**
 * Valida la coherencia jerárquica Nivel 2 ⊆ Nivel 1: toda carrera elegida
 * debe existir y pertenecer a alguno de los decanatos activos de la audiencia.
 */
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
