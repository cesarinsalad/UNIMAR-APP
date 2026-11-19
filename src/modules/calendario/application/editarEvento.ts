import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { BadRequestError, ForbiddenError, NotFoundError } from '../../../shared/errors';
import type { IEventoRepository } from '../domain/ports';
import type { EditarEventoInput, Evento } from '../domain/evento';

/**
 * Caso de uso: editar un evento existente.
 *
 * Reglas de edición:
 *  - PERSONAL: solo el dueño.
 *  - OFICIAL: ADMIN, o el COMUNICADOR que lo creó. RLS refuerza como segunda
 *    barrera.
 *  - COMUNICADOR no puede cambiar la audiencia a un decanato que no sea el
 *    propio (mismo ABAC que en la creación).
 *
 * Validación de fechas: si se actualiza `inicio_at` o `fin_at`, se valida
 * que el rango resultante siga siendo coherente. Si solo se actualiza uno,
 * se compara contra el valor existente.
 */
export class EditarEvento {
  constructor(
    private readonly repo: IEventoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, id: string, input: EditarEventoInput): Promise<Evento> {
    return this.uow.runAs(claims, async (tx) => {
      const existente = await this.repo.buscarPorId(tx, id);
      if (!existente) {
        throw new NotFoundError(
          'No encontramos el evento que intentas editar. Es posible que haya sido eliminado.',
        );
      }

      this.validarPermisos(claims, existente);
      if (input.decanatoIds !== undefined) {
        this.validarAudiencia(claims, existente, input.decanatoIds);
      }
      this.validarFechas(input, existente);

      const actualizado = await this.repo.actualizar(tx, id, {
        titulo: input.titulo,
        descripcion: input.descripcion,
        inicioAt: input.inicioAt,
        finAt: input.finAt,
        diaCompleto: input.diaCompleto,
        recordatorioMinutos: input.recordatorioMinutos,
        lugar: input.lugar,
        decanatoIds: input.decanatoIds,
      });

      if (!actualizado) {
        throw new NotFoundError(
          'No encontramos el evento que intentas editar. Es posible que haya sido eliminado.',
        );
      }
      return actualizado;
    });
  }

  private validarPermisos(claims: Claims, existente: Evento): void {
    if (existente.tipo === 'PERSONAL') {
      if (existente.usuarioId !== claims.sub) {
        throw new ForbiddenError('Solo puedes editar los eventos personales que tú creaste.');
      }
      return;
    }
    // OFICIAL
    if (claims.role === 'ADMIN') return;
    if (claims.role === 'COMUNICADOR' && existente.usuarioId === claims.sub) return;
    throw new ForbiddenError('No tienes permiso para editar este evento.');
  }

  private validarAudiencia(claims: Claims, existente: Evento, decanatoIds: number[]): void {
    // La audiencia solo aplica a OFICIAL; el caso PERSONAL no debería
    // incluirla, pero si llega vacía no es un error.
    if (existente.tipo !== 'OFICIAL') return;
    if (claims.role === 'COMUNICADOR') {
      if (decanatoIds.length !== 1 || decanatoIds[0] !== claims.decanato_id) {
        throw new BadRequestError(
          'Solo puedes publicar eventos oficiales dirigidos a tu propio decanato.',
        );
      }
    }
  }

  private validarFechas(input: EditarEventoInput, existente: Evento): void {
    const inicio = input.inicioAt ?? existente.inicioAt.toISOString();
    const fin = input.finAt ?? existente.finAt?.toISOString() ?? null;
    if (fin && new Date(fin) < new Date(inicio)) {
      throw new BadRequestError('La hora de finalización debe ser posterior a la hora de inicio.');
    }
  }
}
