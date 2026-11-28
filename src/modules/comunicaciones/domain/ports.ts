import type { DbTx } from '../../../shared/kernel/db';
import type { Adjunto, CrearAdjuntoInput } from './adjunto';
import type { Alerta } from './alerta';
import type {
  AlcanceComunicado,
  Categoria,
  Comunicado,
  Estado,
  EstadisticasComunicado,
  TipoComunicado,
  TrimestreSegmentacion,
} from './comunicado';

/**
 * Filtros compartidos por `listar` y `contar` (el total y los items nunca
 * desincronizan por usar exactamente el mismo WHERE).
 */
export interface FiltroListadoComunicados {
  estado?: Estado;
  categoria?: string;
  /** Búsqueda textual: título O cuerpo (ILIKE, case-insensitive). */
  q?: string;
  /**
   * Recorta al alcance de un decanato: comunicados dirigidos a él o GLOBAL
   * (sin filas de audiencia), y avisos emitidos por él (visibles para el
   * decanato emisor). Pensado para el selector del ADMIN en la consola; RLS
   * ya recorta el universo visible.
   */
  decanatoId?: number;
  /** Nivel 2: coincidencia estricta por carrera declarada en `comunicado_audiencia_carreras`. */
  carreraId?: number;
  /** Filtro opcional por pensum declarado en `comunicado_audiencia_pensums`. */
  pensumId?: number;
  /** Nivel 3: coincidencia estricta por trimestre/egresado declarado en `comunicado_audiencia_trimestres`. */
  trimestre?: TrimestreSegmentacion;
  /** Recorte exacto por autor (p. ej. la última publicación del Home). */
  autorId?: string;
  /**
   * Alcance de gestión de un COMUNICADOR: solo comunicados creados por
   * usuarios de su decanato (o por él mismo si no tiene decanato).
   * El feed público no lo envía.
   */
  gestion?: { autorId: string; decanatoId: number | null };
  /**
   * Contexto del ADMIN: los avisos de decanato están reservados al decanato
   * emisor, por lo que no se muestran ni en su feed ni en su consola.
   */
  excluirAvisos?: boolean;
}

/**
 * Puerto de repositorio del componente Comunicaciones.
 *
 * Cada método recibe explícitamente la transacción (`DbTx`) porque toda
 * operación debe ejecutarse dentro del UnitOfWork del BFF, donde RLS evalúa
 * los claims del usuario autenticado.
 */
export interface IComunicadoRepository {
  crear(
    tx: DbTx,
    input: {
      titulo: string;
      cuerpo: string;
      autorId: string;
      tipo: TipoComunicado;
      decanatoEmisorId: number | null;
      programadoPara: string | null;
      expiraAt: string | null;
      categoria: Categoria;
    },
  ): Promise<Comunicado>;

  agregarAudiencias(tx: DbTx, comunicadoId: string, decanatoIds: number[]): Promise<void>;

  agregarAudienciaCarreras(tx: DbTx, comunicadoId: string, carreraIds: number[]): Promise<void>;

  agregarAudienciaPensums(tx: DbTx, comunicadoId: string, pensumIds: number[]): Promise<void>;

  agregarAudienciaTrimestres(
    tx: DbTx,
    comunicadoId: string,
    trimestres: TrimestreSegmentacion[],
  ): Promise<void>;

  /** Resuelve carrera_id -> decanato_id para validar coherencia jerárquica. */
  obtenerDecanatosDeCarreras(tx: DbTx, carreraIds: number[]): Promise<Map<number, number>>;

  /** Resuelve pensum_id -> carrera_id/decanato_id para validar coherencia. */
  obtenerCarrerasDePensums(
    tx: DbTx,
    pensumIds: number[],
  ): Promise<Map<number, { carreraId: number; decanatoId: number }>>;

  buscarPorId(tx: DbTx, id: string): Promise<Comunicado | null>;

  listar(
    tx: DbTx,
    filtro: FiltroListadoComunicados & { limit: number; offset: number },
  ): Promise<Comunicado[]>;

  /**
   * Cuenta con los mismos filtros de `listar` pero sin limit/offset, para
   * paginación con total conocido ("N de M"). RLS recorta el count igual
   * que el listado (mismas claims dentro del UnitOfWork).
   */
  contar(tx: DbTx, filtro: FiltroListadoComunicados): Promise<number>;

  /** Conteo agrupado por estado (una sola query, bajo RLS). Para el Panel. */
  contarPorEstado(tx: DbTx): Promise<Record<Estado, number>>;

  /**
   * Archiva los PUBLICADO cuya ventana de visibilidad ya venció y devuelve
   * cuántos pasaron a ARCHIVADO. Lo ejecuta el job del sistema dentro de
   * `uow.run`; la función SQL es SECURITY DEFINER porque sin claims la
   * política de UPDATE no permitiría tocar filas ajenas. Nunca borra.
   */
  archivarVencidos(tx: DbTx): Promise<number>;

  /**
   * Agregados de lectura/audiencia de los publicados en los últimos
   * `dias`, calculados por la función SECURITY DEFINER
   * `alcance_comunicados`. La función aplica el alcance por rol sin exponer
   * `usuario_id` y devuelve una fila por comunicado.
   */
  listarAlcanceComunicados(tx: DbTx, dias: number): Promise<AlcanceComunicado[]>;

  actualizar(
    tx: DbTx,
    id: string,
    input: {
      titulo?: string;
      cuerpo?: string;
      programadoPara?: string | null;
      expiraAt?: string | null;
      categoria?: Categoria;
      decanatoIds?: number[];
      carreraIds?: number[];
      pensumIds?: number[];
      trimestres?: TrimestreSegmentacion[];
      motivoRechazo?: string | null;
    },
  ): Promise<Comunicado | null>;

  transicionarEstado(
    tx: DbTx,
    id: string,
    input: {
      estado: Estado;
      aprobadoPor?: string | null;
      motivoRechazo?: string | null;
      publicadoAt?: Date | null;
      programadoPara?: string | null;
      expiraAt?: string | null;
    },
  ): Promise<Comunicado | null>;

  /**
   * Borrado lógico (`deleted_at` + `deleted_by`). Devuelve `false` si la fila
   * ya estaba eliminada o RLS no la dejó tocar (autor/ADMIN como segunda
   * barrera). No borra la fila: adjuntos y portada quedan intactos.
   */
  marcarEliminado(tx: DbTx, id: string, eliminadoPor: string): Promise<boolean>;

  registrarLectura(tx: DbTx, comunicadoId: string, usuarioId: string): Promise<void>;

  contarLecturas(tx: DbTx, comunicadoId: string): Promise<number>;

  /**
   * Confirmación positiva del lector (tabla `comunicado_interes`).
   * Una fila por usuario y comunicado; idempotente vía ON CONFLICT.
   */
  marcarInteres(tx: DbTx, comunicadoId: string, usuarioId: string): Promise<void>;

  /** Retira la confirmación del propio usuario. Idempotente. */
  retirarInteres(tx: DbTx, comunicadoId: string, usuarioId: string): Promise<void>;

  /** True si este usuario ya confirmó interés en el comunicado. */
  estaInteresado(tx: DbTx, comunicadoId: string, usuarioId: string): Promise<boolean>;

  /** Agregado de confirmaciones para las estadísticas del staff. */
  contarInteresados(tx: DbTx, comunicadoId: string): Promise<number>;

  /**
   * Agregado por publicación desde la función SECURITY DEFINER
   * `estadisticas_comunicado`: lecturas, interesados y audiencia. Valida el
   * alcance del staff dentro de la función; `null` = no autorizado/no existe.
   */
  obtenerEstadisticas(
    tx: DbTx,
    comunicadoId: string,
  ): Promise<EstadisticasComunicado | null>;

  /** Asigna la portada (ruta+pie en storage) o la quita (null) y devuelve el comunicado. */
  asignarPortada(
    tx: DbTx,
    id: string,
    imagenPath: string | null,
    imagenPie: string | null,
  ): Promise<Comunicado | null>;
}

/**
 * Puerto de almacenamiento (Storage). Es un adapter externo: el dominio no sabe
 * si detrás está Supabase, S3 u otro proveedor; solo pide URLs firmadas y
 * verificación de existencia.
 */
export interface IStorageService {
  crearUrlCargaFirmada(path: string): Promise<{ urlFirmada: string; token: string; path: string }>;
  crearUrlDescargaFirmada(path: string, expiraSegundos: number): Promise<string>;
  existeObjeto(path: string): Promise<boolean>;
  eliminarObjeto(path: string): Promise<void>;
}

/**
 * Puerto de repositorio para metadatos de adjuntos.
 */
export interface IAdjuntoRepository {
  crear(tx: DbTx, input: CrearAdjuntoInput): Promise<Adjunto>;
  listarPorComunicado(tx: DbTx, comunicadoId: string): Promise<Adjunto[]>;
  buscarPorId(tx: DbTx, id: string): Promise<Adjunto | null>;
  eliminar(tx: DbTx, id: string): Promise<boolean>;
}

/**
 * Puerto de repositorio para Alertas Urgentes.
 *
 * Toda operación recibe la transacción `DbTx` abierta por el `UnitOfWork`,
 * donde PostgreSQL evalúa las políticas RLS según los claims activos.
 */
export interface IAlertaRepository {
  crear(
    tx: DbTx,
    input: {
      titulo: string;
      mensaje: string;
      autorId: string;
      expiraAt: Date;
    },
  ): Promise<Alerta>;

  obtenerPorId(tx: DbTx, id: string): Promise<Alerta | null>;

  listarActivas(tx: DbTx, usuarioId: string): Promise<Alerta[]>;

  listarHistorial(
    tx: DbTx,
    filtro: { limit: number; offset: number },
  ): Promise<{ items: Alerta[]; total: number; audienciaTotal: number }>;

  editar(
    tx: DbTx,
    id: string,
    input: { titulo?: string; mensaje?: string; expiraAt?: Date },
  ): Promise<Alerta | null>;

  resolver(tx: DbTx, id: string, resueltaPor: string): Promise<Alerta | null>;

  /** Registra confirmación idempotente; false si la alerta no existe o ya no está activa. */
  confirmar(tx: DbTx, alertaId: string, usuarioId: string): Promise<boolean>;
}
