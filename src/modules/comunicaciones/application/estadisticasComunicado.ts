import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { ForbiddenError, NotFoundError } from '../../../shared/errors';
import { exigirEstadisticas } from '../../../shared/security/estadisticas';
import type { IComunicadoRepository } from '../domain/ports';
import type { EstadisticasComunicado as Estadisticas } from '../domain/comunicado';

/**
 * Caso de uso: lecturas, confirmaciones de interés y audiencia de un
 * comunicado, para la vista de Estadísticas de la consola de gestión.
 *
 * Alcance (shared kernel `exigirEstadisticas`): ADMIN (solo comunicados
 * normales), el autor, y el COMUNICADOR cuyo decanato está en la audiencia
 * del comunicado — el comunicador gestiona y mide lo de su decanato
 * (audiencia global entre comunicadores). Los avisos de decanato quedan
 * reservados exclusivamente al decanato emisor. Un estudiante que pueda
 * leer el comunicado no puede ver sus estadísticas: son información del staff.
 *
 * El agregado lo calcula la función SQL `estadisticas_comunicado`, que
 * revalida el alcance como segunda barrera. Nunca se exponen identidades,
 * solo números.
 */
export class EstadisticasComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string): Promise<Estadisticas> {
    return this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.buscarPorId(tx, id);
      if (!existente) {
        throw new NotFoundError('Comunicado no encontrado');
      }

      if (existente.tipo === 'AVISO_DECANATO' && claims.role === 'ADMIN') {
        throw new ForbiddenError('Solo el decanato emisor puede ver estadísticas de sus avisos');
      }

      exigirEstadisticas({
        claims,
        dueño: existente.autorId,
        audienciaIds: existente.decanatoIds,
      });

      const estadisticas = await this.repo.obtenerEstadisticas(tx, id);
      if (!estadisticas) {
        // La función revalida el alcance: si no devuelve fila, la sesión no
        // está autorizada (defensa en profundidad, aunque el chequeo previo
        // ya debería haber lanzado).
        throw new ForbiddenError('No puedes ver estadísticas de este recurso');
      }

      return estadisticas;
    });
  }
}
