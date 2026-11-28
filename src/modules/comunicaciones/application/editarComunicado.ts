import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IComunicadoRepository } from '../domain/ports';
import type { Comunicado, EditarComunicadoInput, Estado } from '../domain/comunicado';
import { validarCarrerasEnDecanatos, validarPensumsEnCarreras } from './validarAudiencia';

const EDITABLES: Estado[] = ['BORRADOR', 'PUBLICADO'];

/**
 * Caso de uso: editar un comunicado existente.
 *
 * Reglas:
 * - PENDIENTE está congelado en revisión; no se puede editar (hay que rechazar).
 * - ARCHIVADO es histórico; no se puede editar.
 * - COMUNICADOR solo edita lo suyo y re-valida la regla de audiencia.
 * - Al guardar cambios se limpia cualquier motivoRechazo previo: un
 *   comunicado «Devuelto» vuelve a ser un «Borrador» limpio.
 */
export class EditarComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string, input: EditarComunicadoInput): Promise<Comunicado> {
    const decanatoIds =
      input.decanatoIds !== undefined ? [...new Set(input.decanatoIds)] : undefined;
    const carreraIds =
      input.carreraIds !== undefined ? [...new Set(input.carreraIds)] : undefined;
    const pensumIds =
      input.pensumIds !== undefined ? [...new Set(input.pensumIds)] : undefined;
    const trimestres =
      input.trimestres !== undefined ? [...new Set(input.trimestres)] : undefined;

    return this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.buscarPorId(tx, id);
      if (!existente) {
        throw new NotFoundError('Comunicado no encontrado');
      }

      const esAviso = existente.tipo === 'AVISO_DECANATO';
      if (esAviso && claims.role === 'ADMIN') {
        throw new ForbiddenError('Solo el decanato emisor puede gestionar sus avisos');
      }

      if (!EDITABLES.includes(existente.estado)) {
        throw new BadRequestError(
          `No se puede editar un comunicado en estado ${existente.estado}`,
        );
      }

      if (claims.role === 'COMUNICADOR' && existente.autorId !== claims.sub) {
        throw new ForbiddenError('No puedes editar un comunicado que no creaste');
      }

      if (decanatoIds !== undefined && claims.role === 'COMUNICADOR') {
        if (
          decanatoIds.length !== 1 ||
          decanatoIds[0] !== claims.decanato_id
        ) {
          throw new BadRequestError(
            'El comunicador solo puede dirigirse a su propio decanato',
          );
        }
      }

      if (esAviso) {
        if (input.programadoPara != null || input.expiraAt != null) {
          throw new BadRequestError(
            'Los avisos no admiten programación ni cambios de caducidad',
          );
        }
        if (
          decanatoIds !== undefined &&
          (decanatoIds.length !== 1 ||
            decanatoIds[0] !== existente.decanatoEmisorId)
        ) {
          throw new BadRequestError('El decanato emisor de un aviso no se puede cambiar');
        }
      }

      const decanatosEfectivos = esAviso
        ? existente.decanatoEmisorId !== null
          ? [existente.decanatoEmisorId]
          : []
        : (decanatoIds ?? existente.decanatoIds);
      const carrerasEfectivas = carreraIds ?? existente.carreraIds;
      const pensumsEfectivos = pensumIds ?? existente.pensumIds;

      if ((decanatoIds !== undefined || carreraIds !== undefined) && carrerasEfectivas.length > 0) {
        await validarCarrerasEnDecanatos({
          tx,
          repo: this.repo,
          carreraIds: carrerasEfectivas,
          decanatosPermitidos: decanatosEfectivos,
          esRestringidoDecanatoPropio: esAviso || claims.role === 'COMUNICADOR',
        });
      }

      if (
        (decanatoIds !== undefined || carreraIds !== undefined || pensumIds !== undefined) &&
        pensumsEfectivos.length > 0
      ) {
        await validarPensumsEnCarreras({
          tx,
          repo: this.repo,
          pensumIds: pensumsEfectivos,
          carreraIds: carrerasEfectivas,
          decanatosPermitidos: decanatosEfectivos,
          esRestringidoDecanatoPropio: esAviso || claims.role === 'COMUNICADOR',
        });
      }

      const pensumsParaRepo =
        pensumIds !== undefined || carreraIds !== undefined || decanatoIds !== undefined
          ? pensumsEfectivos
          : undefined;

      const actualizado = await this.repo.actualizar(tx, id, {
        titulo: input.titulo,
        cuerpo: input.cuerpo,
        programadoPara: esAviso ? undefined : input.programadoPara,
        expiraAt: esAviso ? undefined : input.expiraAt,
        categoria: input.categoria,
        // En avisos el emisor es la audiencia: no se toca la pivot de decanatos.
        decanatoIds: esAviso ? undefined : decanatoIds,
        carreraIds,
        pensumIds: pensumsParaRepo,
        trimestres,
        motivoRechazo: null,
      });

      if (!actualizado) {
        throw new NotFoundError('Comunicado no encontrado tras actualizar');
      }
      return actualizado;
    });
  }
}
