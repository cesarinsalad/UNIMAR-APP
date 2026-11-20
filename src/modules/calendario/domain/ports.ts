import type { DbTx } from '../../../shared/kernel/db';
import type { Evento, HitoRecordatorio, RecordatorioPendiente, TipoEvento } from './evento';

/**
 * Puerto de repositorio del componente Calendario.
 *
 * Cada método recibe explícitamente la transacción (`DbTx`) porque toda
 * operación debe ejecutarse dentro del UnitOfWork del BFF, donde RLS evalúa
 * los claims del usuario autenticado.
 *
 * Los métodos `eventosConRecordatorioPendiente`, `destinatariosDeEvento`,
 * `filtrarYaEnviados` y `marcarRecordatoriosEnviados` los consume el job de
 * recordatorios, que corre en modo sistema (`uow.run`, sin claims).
 */
export interface IEventoRepository {
  crear(
    tx: DbTx,
    input: {
      titulo: string;
      descripcion: string | null;
      tipo: 'OFICIAL' | 'PERSONAL' | 'INSTITUCIONAL' | 'FERIADO';
      usuarioId: string;
      inicioAt: string;
      finAt: string | null;
      diaCompleto: boolean;
      lugar: string | null;
    },
  ): Promise<Evento>;

  agregarAudiencias(tx: DbTx, eventoId: string, decanatoIds: number[]): Promise<void>;

  buscarPorId(tx: DbTx, id: string): Promise<Evento | null>;

  listar(
    tx: DbTx,
    filtro: {
      desde: Date;
      hasta: Date;
      limit: number;
      offset: number;
      /** Participaciones del claim (para decorar `participo`). */
      usuarioId: string;
      /**
       * Decanato del claim: con `agregados`, los OFICIALES con audiencia que
       * lo incluye entran automáticamente a la agenda (sin `evento_participantes`).
       */
      decanatoId: number | null;
      /**
       * 'agregados': agenda = PERSONAL + OFICIALES de mi decanato (automático)
       * + OFICIALES globales que agregué + INSTITUCIONAL/FERIADO.
       */
      incluirOficiales: 'todos' | 'agregados';
      /** Recorte por naturaleza (consola de gestión). */
      tipo?: TipoEvento;
      /** Búsqueda textual título O lugar (consola de gestión). */
      q?: string;
    },
  ): Promise<Evento[]>;

  /**
   * Cuenta con el mismo filtro de rango/agenda de `listar`, sin limit/offset,
   * para paginación con total conocido. RLS recorta el count igual que el
   * listado (mismas claims dentro del UnitOfWork).
   */
  contar(
    tx: DbTx,
    filtro: {
      desde: Date;
      hasta: Date;
      usuarioId: string;
      decanatoId: number | null;
      incluirOficiales: 'todos' | 'agregados';
      /** Recorte por naturaleza (consola de gestión). */
      tipo?: TipoEvento;
      /** Búsqueda textual título O lugar (consola de gestión). */
      q?: string;
    },
  ): Promise<number>;

  /**
   * Agrega el evento a la agenda del usuario (`evento_participantes`).
   * Idempotente: re-agregar no es error (ON CONFLICT DO NOTHING).
   */
  participar(tx: DbTx, eventoId: string, usuarioId: string): Promise<void>;

  /** Quita el evento de la agenda del usuario. Idempotente (efímero). */
  abandonar(tx: DbTx, eventoId: string, usuarioId: string): Promise<void>;

  /**
   * Conteo de usuarios con el evento en su agenda (`evento_participantes`).
   * Stats del staff: el caso de uso valida permiso/visibilidad antes de pedirlo.
   */
  contarParticipantes(tx: DbTx, eventoId: string): Promise<number>;

  /**
   * Devuelve los ids de `eventoIds` en los que el usuario participa.
   * Para decorar listas (`participo`) en una sola consulta.
   */
  participacionIds(tx: DbTx, usuarioId: string, eventoIds: string[]): Promise<string[]>;

  actualizar(
    tx: DbTx,
    id: string,
    input: {
      titulo?: string;
      descripcion?: string | null;
      inicioAt?: string;
      finAt?: string | null;
      diaCompleto?: boolean;
      lugar?: string | null;
      decanatoIds?: number[];
    },
  ): Promise<Evento | null>;

  eliminar(tx: DbTx, id: string): Promise<boolean>;

  /**
   * Devuelve los pares `(evento, hito)` cuyo disparo estándar (`DIA_ANTES` o
   * `PROXIMO`) haya caído dentro de la ventana `[now() - ventanaSegundos, now()]`:
   *  - Eventos con hora (`dia_completo = false`): 24 h antes y 2 h antes de `inicio_at`.
   *  - Eventos de todo el día (`dia_completo = true`): día anterior a las 9:00 a. m.
   *    y mismo día a las 8:00 a. m. hora Venezuela (`America/Caracas`).
   * Pensado para el job en modo sistema.
   */
  eventosConRecordatorioPendiente(
    tx: DbTx,
    ventanaSegundos: number,
  ): Promise<RecordatorioPendiente[]>;

  /**
   * Resuelve los ids de usuario destinatarios de un evento a efectos de
   * recordatorio. PERSONALES: solo el dueño. OFICIALES con audiencia de
   * decanato: participantes + todos los usuarios de esos decanatos (la
   * agenda de decanato es automática). OFICIALES globales: únicamente los
   * usuarios que lo agregaron a su agenda (`evento_participantes`).
   * INSTITUCIONALES y FERIADO: audiencia GLOBAL = todos los usuarios. En
   * INSTITUCIONAL/FERIADO el creador se excluye para no duplicar con el
   * fan-out inicial.
   */
  destinatariosDeEvento(tx: DbTx, evento: Evento): Promise<string[]>;

  /** Devuelve los usuarioIds que aún no tienen enviado el recordatorio de ese hito. */
  filtrarYaEnviados(
    tx: DbTx,
    eventoId: string,
    hito: HitoRecordatorio,
    usuarioIds: string[],
  ): Promise<string[]>;

  /** Marca los destinatarios como notificados para ese hito (idempotente). */
  marcarRecordatoriosEnviados(
    tx: DbTx,
    eventoId: string,
    hito: HitoRecordatorio,
    usuarioIds: string[],
  ): Promise<void>;
}
