import { ForbiddenError } from '../../../shared/errors';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IPreferenciasRepository, PreferenciasUsuario } from '../domain/ports';

/**
 * Caso de uso: activar o desactivar el recordatorio mensual de cuotas del estudiante.
 */
export class ActualizarPreferencias {
  constructor(
    private readonly repo: IPreferenciasRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(
    claims: Claims,
    input: { recordatorioCuotas: boolean },
  ): Promise<PreferenciasUsuario> {
    if (claims.role !== 'ESTUDIANTE') {
      throw new ForbiddenError('El recordatorio de cuotas está disponible solo para estudiantes');
    }
    return this.uow.runAs(claims, (tx) =>
      this.repo.actualizarRecordatorioCuotas(tx, claims.sub, input.recordatorioCuotas),
    );
  }
}
