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

export interface Comunicado {
  id: string;
  titulo: string;
  cuerpo: string;
  autorId: string;
  estado: Estado;
  aprobadoPor: string | null;
  motivoRechazo: string | null;
  publicadoAt: Date | null;
  programadoPara: Date | null;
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
  decanatoIds: number[]; // audiencia; [] = GLOBAL
  /**
   * Lecturas confirmadas del comunicado. Solo lo pueblan las consultas de
   * listado/detalle (subquery escalar en el repo): en contexto donde las
   * políticas RLS de `comunicado_lecturas` no exponen filas (p.ej. comunicador
   * no-autor) queda en 0, igual que `GET /:id/estadisticas`. Opcional para
   * tolerar constructores que no lo calculan (tests, job del sistema).
   */
  lecturasCount?: number;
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

/** Input para crear un comunicado (viene validado por Zod en la capa HTTP). */
export interface CrearComunicadoInput {
  titulo: string;
  cuerpo: string;
  decanatoIds: number[];
  /** Categoría editorial obligatoria (catálogo de 12). */
  categoria: Categoria;
  programadoPara?: string | null;
  expiraAt?: string | null;
}

/** Input para editar: todos los campos son opcionales, mínimo uno. */
export type EditarComunicadoInput = Partial<CrearComunicadoInput>;
