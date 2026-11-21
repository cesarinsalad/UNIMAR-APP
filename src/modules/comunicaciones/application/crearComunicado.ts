import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import { BadRequestError, ForbiddenError } from '../../../shared/errors';
import { hasRole } from '../../../shared/security/rbac';
import type { IComunicadoRepository } from '../domain/ports';
import type {
  Comunicado,
  CrearComunicadoInput,
  TipoComunicado,
} from '../domain/comunicado';

/**
 * Caso de uso: crear un comunicado nuevo.
 *
 * Regla clave (anti-global): un COMUNICADOR solo puede dirigirse a su propio
 * decanato; nunca puede crear un comunicado sin audiencia (eso sería GLOBAL).
 * El ADMIN sí puede publicar a cualquier audiencia, incluida [] para GLOBAL.
 *
 * Los AVISOS son todavía más estrictos: solo los emite un COMUNICADOR con
 * decanato, el emisor se deriva del JWT y no admiten programación ni
 * caducidad personalizada. El ADMIN puede supervisarlos, no emitirlos.
 */
export class CrearComunicado {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(claims: Claims, input: CrearComunicadoInput): Promise<Comunicado> {
    const tipo: TipoComunicado = input.tipo ?? 'COMUNICADO';
    if (!hasRole(claims.role, 'COMUNICADOR')) {
      throw new ForbiddenError('Solo comunicadores o administradores pueden crear comunicados');
    }

    if (claims.role === 'COMUNICADOR') {
      if (
        input.decanatoIds.length !== 1 ||
        input.decanatoIds[0] !== claims.decanato_id
      ) {
        throw new BadRequestError(
          'El comunicador solo puede dirigirse a su propio decanato',
        );
      }
    }

    if (tipo === 'AVISO_DECANATO') {
      if (claims.role !== 'COMUNICADOR') {
        throw new ForbiddenError('Solo un comunicador puede emitir avisos de decanato');
      }
      if (claims.decanato_id === null) {
        throw new BadRequestError('El comunicador necesita un decanato para emitir un aviso');
      }
      if (input.programadoPara != null || input.expiraAt != null) {
        throw new BadRequestError(
          'Los avisos se publican de inmediato y tienen una vigencia fija de 14 días',
        );
      }
    }

    return this.uow.runAs(claims, async (tx) => {
      const creado = await this.repo.crear(tx, {
        titulo: input.titulo,
        cuerpo: input.cuerpo,
        autorId: claims.sub,
        tipo,
        decanatoEmisorId: tipo === 'AVISO_DECANATO' ? claims.decanato_id : null,
        programadoPara: input.programadoPara ?? null,
        expiraAt: input.expiraAt ?? null,
        categoria: input.categoria,
      });

      // El aviso no escribe la pivot: su emisor es la fuente única de
      // audiencia. Evita que un borrado de audiencias lo convierta en GLOBAL.
      if (tipo === 'COMUNICADO') {
        await this.repo.agregarAudiencias(tx, creado.id, input.decanatoIds);
      }

      // Devolvemos el comunicado completo, incluyendo las audiencias recién creadas.
      const completo = await this.repo.buscarPorId(tx, creado.id);
      if (!completo) {
        throw new Error('El comunicado recién creado no se encontró');
      }
      return completo;
    });
  }
}
