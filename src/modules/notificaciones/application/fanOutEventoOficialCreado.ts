import type { DbTx } from '../../../shared/kernel/db';
import type { UnitOfWork } from '../../../shared/kernel/unitOfWork';
import type {
  EventoOficialCreado,
  TrabajoPostCommit,
} from '../../../shared/kernel/eventos';
import type { DestinatarioNotificacion } from '../../../shared/kernel/notificacion';
import type { Role } from '../../../shared/security/rbac';
import type {
  INotificacionRepository,
  IDispositivoRepository,
  IPushService,
} from '../domain/ports';

interface PerfilDestinatarioRow {
  usuario_id: string;
  rol: Role;
  coincide: boolean;
}

const PRIORIDAD_ROL_EVENTO: readonly Role[] = ['ESTUDIANTE', 'COMUNICADOR', 'PROFESOR'];

function elegirRolDestino(perfiles: readonly { rol: Role; coincide: boolean }[]): Role | null {
  if (perfiles.length <= 1 || perfiles.every((p) => p.coincide)) {
    return null;
  }
  const coincidentes = perfiles.filter((p) => p.coincide).map((p) => p.rol);
  for (const candidato of PRIORIDAD_ROL_EVENTO) {
    if (coincidentes.includes(candidato)) return candidato;
  }
  return coincidentes[0] ?? null;
}

/**
 * Handler del evento `EVENTO_OFICIAL_CREADO`.
 *
 * Resuelve destinatarios evaluando todos los perfiles en `usuario_perfiles`
 * sin duplicar por usuario, y calcula `rolDestino` cuando la visibilidad del
 * evento por decanato depende de uno de sus perfiles.
 */
export class FanOutEventoOficialCreado {
  constructor(
    private readonly notificacionRepo: INotificacionRepository,
    private readonly dispositivoRepo: IDispositivoRepository,
    private readonly push: IPushService,
    private readonly uow: UnitOfWork,
  ) {}

  async manejar(evento: EventoOficialCreado): Promise<TrabajoPostCommit | null> {
    const destinatarios = await this.resolveDestinatarios(
      evento.tx,
      evento.autorId,
      evento.decanatoIds,
    );

    if (destinatarios.length === 0) return null;

    const titulo = 'Se sumó un evento al calendario';
    const cuerpo = evento.titulo;

    await this.notificacionRepo.crearMasivo(evento.tx, {
      usuarioIds: destinatarios.map((d) => d.usuarioId),
      tipo: 'EVENTO_OFICIAL_CREADO',
      titulo,
      cuerpo,
      referenciaId: evento.eventoId,
      destinatariosConRol: destinatarios,
    });

    const grupos = new Map<Role | null, string[]>();
    for (const dest of destinatarios) {
      const lista = grupos.get(dest.rolDestino) ?? [];
      lista.push(dest.usuarioId);
      grupos.set(dest.rolDestino, lista);
    }

    return async () => {
      for (const [rolDestino, ids] of grupos.entries()) {
        const tokens = await this.uow.run((tx) =>
          this.dispositivoRepo.tokensDeUsuarios(tx, ids),
        );
        if (tokens.length === 0) continue;
        const data: Record<string, unknown> = {
          tipo: 'EVENTO_OFICIAL_CREADO',
          referencia_id: evento.eventoId,
          ...(rolDestino ? { rol_destino: rolDestino } : {}),
        };
        await this.push.enviar(
          tokens.map((to) => ({ to, title: titulo, body: cuerpo, data })),
        );
      }
    };
  }

  private async resolveDestinatarios(
    tx: DbTx,
    autorId: string,
    decanatoIds: number[],
  ): Promise<DestinatarioNotificacion[]> {
    if (decanatoIds.length === 0) {
      const r = await tx.query<{ id: string }>(
        'SELECT id FROM usuarios WHERE id <> $1',
        [autorId],
      );
      return r.rows.map((row) => ({ usuarioId: row.id, rolDestino: null }));
    }

    const r = await tx.query<PerfilDestinatarioRow>(
      `SELECT
         up.usuario_id,
         r.nombre AS rol,
         (up.decanato_id = ANY($2::int[])) AS coincide
       FROM usuario_perfiles up
       JOIN roles r ON r.id = up.rol_id
       WHERE up.usuario_id <> $1
         AND EXISTS (
           SELECT 1
             FROM usuario_perfiles up2
            WHERE up2.usuario_id = up.usuario_id
              AND up2.decanato_id = ANY($2::int[])
         )`,
      [autorId, decanatoIds],
    );

    const porUsuario = new Map<string, { rol: Role; coincide: boolean }[]>();
    for (const row of r.rows) {
      const lista = porUsuario.get(row.usuario_id) ?? [];
      lista.push({ rol: row.rol, coincide: row.coincide });
      porUsuario.set(row.usuario_id, lista);
    }

    const resultado: DestinatarioNotificacion[] = [];
    for (const [usuarioId, perfiles] of porUsuario.entries()) {
      resultado.push({
        usuarioId,
        rolDestino: elegirRolDestino(perfiles),
      });
    }
    return resultado;
  }
}
