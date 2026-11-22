import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { IAlertaRepository } from '../domain/ports';
import type { Alerta } from '../domain/alerta';

/**
 * Caso de uso: listar alertas urgentes actualmente vigentes para el usuario.
 * Incluye `confirmada` para decidir si mostrar el modal bloqueante o solo
 * mantener el banner informativo en Inicio.
 */
export class ListarAlertasActivas {
  constructor(
    private readonly repo: IAlertaRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims): Promise<Alerta[]> {
    return this.uow.runAs(claims, (tx) => this.repo.listarActivas(tx, claims.sub));
  }
}
