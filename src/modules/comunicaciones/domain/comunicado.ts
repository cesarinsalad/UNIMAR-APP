import {
  TRIMESTRES_SEGMENTACION,
  type TrimestreSegmentacion,
} from '../../../shared/kernel/segmentacion';

export { TRIMESTRES_SEGMENTACION, type TrimestreSegmentacion };

/**
 * Entidad del dominio Comunicaciones.
 *
 * Un comunicado es el mensaje institucional (aviso, circular, noticia) que
 * publica un comunicador o el admin. Su contenido (`cuerpo`) se almacena en
 * Markdown, lo que permite negritas, listas y enlaces sin la complejidad ni
 * riesgo de seguridad de HTML.
 */
export const ESTADOS = ['BORRADOR', 'PENDIENTE', 'PUBLICADO', 'ARCHIVADO'] as const;
export type Estado = (typeof ESTADOS)[number];

/**
 * Tipo editorial de la publicación. No debe confundirse con `Categoria`:
 * `DECANATOS` es una temática, mientras que `AVISO_DECANATO` cambia el flujo
 * editorial, la audiencia de lectura y la vigencia.
 */
export const TIPOS_COMUNICADO = ['COMUNICADO', 'AVISO_DECANATO'] as const;
export type TipoComunicado = (typeof TIPOS_COMUNICADO)[number];

/** Estados en los que se pueden agregar, editar o eliminar adjuntos. */
export const ESTADOS_EDITABLES: Estado[] = ['BORRADOR', 'PUBLICADO'];

/**
 * Categoría editorial del comunicado (nullable: sin categoría).
 *
 * Catálogo definitivo de 12 temáticas. Las claves son ASCII y estables en el
 * wire; las etiquetas visibles (con acentos y espacios) viven en el cliente
 * (`mobile/src/features/comunicaciones/categorias.ts`) y deben mantenerse en
 * el mismo orden. El CHECK de la tabla `comunicados` espeja esta lista
 * (migración 20261119120000_comunicados_categorias_definitivas).
 */
export const CATEGORIAS = [
  'DECANATOS',
  'EXTENSION',
  'CULTURA',
  'POSTGRADO',
  'DEPORTE',
  'RELIGION',
  'PRENSA',
  'FERIAS_EXPOSICIONES',
  'CONFERENCIAS_TALLERES',
  'PROMOCIONES_GRADO',
  'INSCRIPCIONES',
  'OTROS',
] as const;
export type Categoria = (typeof CATEGORIAS)[number];

/**
 * Vigencia por defecto de un comunicado publicado. La caducidad se cuenta
 * desde `programado_para` (si existe) o desde la publicación.
 */
export const VIGENCIA_MESES = 1;

/** Los avisos pierden relevancia rápido: dos semanas exactas. */
export const VIGENCIA_AVISO_DIAS = 14;

/**
 * Suma meses calendario en UTC conservando el día cuando existe en el mes
 * destino (31 de enero + 1 mes = 28/29 de febrero, no 3 de marzo).
 */
export function calcularExpiraAt(base: Date, meses = VIGENCIA_MESES): Date {
  const resultado = new Date(base.getTime());
  const dia = resultado.getUTCDate();
  resultado.setUTCDate(1);
  resultado.setUTCMonth(resultado.getUTCMonth() + meses);
  const ultimoDiaDelMes = new Date(
    Date.UTC(resultado.getUTCFullYear(), resultado.getUTCMonth() + 1, 0),
  ).getUTCDate();
  resultado.setUTCDate(Math.min(dia, ultimoDiaDelMes));
  return resultado;
}

/** Fin de vigencia de un aviso: 14 días exactos desde su publicación. */
export function calcularExpiraAvisoAt(base: Date): Date {
  return new Date(base.getTime() + VIGENCIA_AVISO_DIAS * 24 * 60 * 60 * 1000);
}

/**
 * Resuelve la fecha de expiración de una publicación.
 *
 * Prioridad: override explícito del cliente → fecha ya guardada en el
 * borrador → un mes desde la activación (`programado_para` o `ahora`).
 * Devuelve ISO string porque es el formato que acepta el repositorio.
 */
export function resolverExpiraAt(input: {
  expiraAt?: string | null;
  programadoPara?: string | null;
  ahora?: Date;
}): string {
  if (input.expiraAt) return input.expiraAt;
  const base = input.programadoPara
    ? new Date(input.programadoPara)
    : input.ahora ?? new Date();
  return calcularExpiraAt(base).toISOString();
}

export interface Comunicado {
  id: string;
  titulo: string;
  cuerpo: string;
  autorId: string;
  tipo: TipoComunicado;
  /**
   * Decanato que emite un aviso. Es la fuente de verdad de su lectura y
   * notificación; en comunicados normales es null y la audiencia vive en
   * `decanatoIds`.
   */
  decanatoEmisorId: number | null;
  estado: Estado;
  aprobadoPor: string | null;
  motivoRechazo: string | null;
  publicadoAt: Date | null;
  programadoPara: Date | null;
  /**
   * Fin de la ventana visible. En PUBLICADO ya no es nullable: la migración
   * de caducidad rellena un mes por defecto y el job archiva al vencer.
   * Puede seguir siendo null en BORRADOR/PENDIENTE (aún no publicado).
   */
  expiraAt: Date | null;
  /** Ruta del asset de portada en el bucket de adjuntos (image/png|jpeg,
   *  registrado como adjunto del propio comunicado). null = sin portada. */
  imagenPath: string | null;
  /** Pie/caption de la portada (≤200 chars). null = sin pie. */
  imagenPie: string | null;
  /** Categoría editorial (obligatoria desde 20261119; la UI la muestra en el feed). */
  categoria: Categoria;
  /** Nombre para mostrar del autor (JOIN usuarios en el repo). */
  autorNombre: string;
  createdAt: Date;
  updatedAt: Date;
  decanatoIds: number[]; // Nivel 1 audiencia; [] = GLOBAL
  /** Nivel 2 (opcional): carreras dentro de los decanatos; [] = todas. */
  carreraIds: number[];
  /** Filtro opcional por pensum (plan de estudios); [] = todos. */
  pensumIds: number[];
  /** Nivel 3 (opcional): trimestres ('1'..'12') y/o 'EGRESADO'; [] = todos. */
  trimestres: TrimestreSegmentacion[];
  /**
   * Lecturas confirmadas del comunicado. Solo lo pueblan las consultas de
   * listado/detalle (subquery escalar en el repo): en contexto donde las
   * políticas RLS de `comunicado_lecturas` no exponen filas (p.ej. comunicador
   * no-autor) queda en 0, igual que `GET /:id/estadisticas`. Opcional para
   * tolerar constructores que no lo calculan (tests, job del sistema).
   */
  lecturasCount?: number;
  /**
   * Confirmación positiva y opcional del lector. Solo la puebla el detalle
   * (`ObtenerComunicado`) con una consulta aparte; en listados queda
   * `undefined`. El autor nunca la emite: la API lo rechaza.
   */
  interesMarcado?: boolean;
}

/**
 * Agregado seguro para el dashboard: lecturas y audiencia objetivo de un
 * comunicado. Lo calcula la función SQL `alcance_comunicados`, que replica
 * el alcance de `puedeVerEstadisticas` sin exponer lectores individuales.
 */
export interface AlcanceComunicado {
  id: string;
  titulo: string;
  publicadoAt: Date;
  lecturas: number;
  audiencia: number;
}

/**
 * Estadísticas de una publicación para la consola de gestión.
 *
 * `audiencia` es el tamaño de la comunidad destinataria según la
 * segmentación (no expone identidades). La recepción y el interés se
 * derivan en el cliente: lecturas/audiencia e interesados/lecturas.
 */
export interface EstadisticasComunicado {
  lecturas: number;
  interesados: number;
  audiencia: number;
}

/** Input para crear un comunicado (viene validado por Zod en la capa HTTP). */
export interface CrearComunicadoInput {
  titulo: string;
  cuerpo: string;
  decanatoIds: number[];
  /** Nivel 2 (opcional): carreras dentro de los decanatos activos. */
  carreraIds?: number[];
  /** Filtro opcional por pensum; cada plan debe pertenecer a una carrera. */
  pensumIds?: number[];
  /** Nivel 3 (opcional): trimestres 1-12 y/o EGRESADO. */
  trimestres?: TrimestreSegmentacion[];
  /** Categoría editorial obligatoria (catálogo de 12). */
  categoria: Categoria;
  /** Omitido = COMUNICADO, para compatibilidad con clientes antiguos. */
  tipo?: TipoComunicado;
  programadoPara?: string | null;
  expiraAt?: string | null;
}

/**
 * Input para editar: todos los campos son opcionales, mínimo uno. El tipo y
 * el decanato emisor son inmutables: convertirlos en un PATCH incidental
 * alteraría aprobación, audiencia y caducidad.
 */
export type EditarComunicadoInput = Partial<
  Omit<CrearComunicadoInput, 'tipo'>
>;
