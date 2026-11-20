import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { INotificacionRepository } from '../domain/ports';

/**
 * Caso de uso: eliminar notificaciones seleccionadas de la bandeja del usuario.
 *
 * RLS limita el DELETE a filas propias (`notificaciones_delete`), de modo que
 * cualquier ID ajeno o inexistente se ignora silenciosamente y el contador
 * devuelto refleja solo las notificaciones del usuario realmente eliminadas.
 */
export class EliminarNotificaciones {
  constructor(
    private readonly repo: INotificacionRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, ids: string[]): Promise<{ eliminadas: number }> {
    const unicos = [...new Set(ids)];
    if (unicos.length === 0) {
      return { eliminadas: 0 };
    }
    const eliminadas = await this.uow.runAs(claims, async (tx) =>
      this.repo.eliminarPorIds(tx, unicos),
    );
    return { eliminadas };
  }
}
