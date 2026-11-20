import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { Claims } from '../../../shared/security/jwt';
import type { IPreferenciasRepository, PreferenciasUsuario } from '../domain/ports';

/**
 * Caso de uso: consultar las preferencias persistidas del usuario autenticado.
 */
export class ObtenerPreferencias {
  constructor(
    private readonly repo: IPreferenciasRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims): Promise<PreferenciasUsuario> {
    return this.uow.runAs(claims, (tx) => this.repo.obtenerPreferencias(tx, claims.sub));
  }
}
