import type { Claims } from '../../../shared/security/jwt';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type { IComunicadoRepository } from '../domain/ports';
import type { Comunicado, Estado, TrimestreSegmentacion } from '../domain/comunicado';

/**
 * Página del listado con total conocido. El total se calcula bajo las mismas
 * claims (RLS recorta count e items idéntico), así la UI puede paginar con
 * "N de M" en vez de encadenar offsets a ciegas.
 */
export interface PaginaComunicados {
  items: Comunicado[];
  total: number;
}

/**
 * Caso de uso: listar comunicados visibles para el usuario autenticado.
 *
 * La visibilidad real la decide RLS en la base de datos; este caso de uso solo
 * aplica filtros y paginación. Un ESTUDIANTE que filtre por estado=BORRADOR
 * simplemente recibirá una lista vacía, no un error.
 */
export class ListarComunicados {
  constructor(
    private readonly repo: IComunicadoRepository,
    private readonly uow: UnitOfWork,
  ) {}

  async ejecutar(
    claims: Claims,
    filtro: {
      estado?: Estado;
      categoria?: string;
      /** Búsqueda textual: título O cuerpo (ILIKE). */
      q?: string;
      /** Alcance de un decanato (el ADMIN recorta en la consola de gestión). */
      decanatoId?: number;
      /** Nivel 2: filtro opcional por carrera en la consola de gestión. */
      carreraId?: number;
      /** Filtro opcional por pensum en la consola de gestión. */
      pensumId?: number;
      /** Nivel 3: filtro opcional por trimestre (1-12) o egresado. */
      trimestre?: TrimestreSegmentacion;
      /** Recorte exacto por autor (Home editorial). */
      autorId?: string;
      /** Cola de gestión: para COMUNICADOR, autores de su decanato. */
      gestion?: boolean;
      limit: number;
      offset: number;
    },
  ): Promise<PaginaComunicados> {
    const { gestion, ...resto } = filtro;
    const filtroRepo = {
      ...resto,
      // El ADMIN solo gestiona y lee comunicados institucionales; los avisos
      // de decanato quedan reservados al decanato emisor (y sus estudiantes).
      excluirAvisos: claims.role === 'ADMIN' ? true : undefined,
      gestion:
        gestion && claims.role === 'COMUNICADOR'
          ? { autorId: claims.sub, decanatoId: claims.decanato_id }
          : undefined,
    };

    return this.uow.runAs(claims, async (tx) => {
      const [items, total] = await Promise.all([
        this.repo.listar(tx, filtroRepo),
        this.repo.contar(tx, filtroRepo),
      ]);
      return { items, total };
    });
  }
}
