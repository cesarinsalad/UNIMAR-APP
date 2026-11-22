import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { ConflictError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IAlertaRepository } from '../domain/ports';
import {
  validarExpiraAtAlerta,
  type Alerta,
  type EditarAlertaInput,
} from '../domain/alerta';

/**
 * Caso de uso: editar una alerta mientras sigue activa (solo ADMIN).
 * Corrige texto o ajusta vigencia sin re-disparar push masivo.
 */
export class EditarAlerta {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(
    claims: Claims,
    id: string,
    input: EditarAlertaInput,
  ): Promise<Alerta> {
    if (claims.role !== 'ADMIN') {
      throw new ForbiddenError('Solo el administrador puede editar alertas urgentes');
    }

    const expiraAt =
      input.expiraAt !== undefined ? validarExpiraAtAlerta(input.expiraAt) : undefined;

    return this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.obtenerPorId(tx, id);
      if (!existente) {
        throw new NotFoundError('Alerta no encontrada');
      }
      if (existente.estado !== 'ACTIVA') {
        throw new ConflictError('Solo se pueden editar alertas activas');
      }

      const actualizada = await this.repo.editar(tx, id, {
        titulo: input.titulo?.trim(),
        mensaje: input.mensaje?.trim(),
        expiraAt,
      });
      if (!actualizada) {
        throw new ConflictError('Solo se pueden editar alertas activas');
      }
      return actualizada;
    });
  }
}
