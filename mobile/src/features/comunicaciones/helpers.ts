import type { Rol } from '@/features/identidad/types';
import { etiquetaAudiencia } from '@/shared/lib/etiquetas';

import { etiquetaCategoriaComunicado } from './categorias';
import type { EstadoComunicado, TipoComunicado, TrimestreSegmentacion } from './types';

/**
 * Presentación de la audiencia de un comunicado.
 *
 * Regla del wire: `decanatoIds: []` significa destino GLOBAL. En comunicados
 * expresa notificación/destacado (la lectura es abierta); en avisos el BFF
 * deriva `[decanatoEmisorId]` y esa es también la comunidad que puede leerlo.
 */
export { etiquetaAudiencia };

const TRIMESTRES_ROMANOS: Record<Exclude<TrimestreSegmentacion, 'EGRESADO'>, string> = {
  '1': 'I',
  '2': 'II',
  '3': 'III',
  '4': 'IV',
  '5': 'V',
  '6': 'VI',
  '7': 'VII',
  '8': 'VIII',
  '9': 'IX',
  '10': 'X',
  '11': 'XI',
  '12': 'XII',
};

export function trimestreARomano(
  valor: Exclude<TrimestreSegmentacion, 'EGRESADO'>,
): string {
  return TRIMESTRES_ROMANOS[valor];
}

export function etiquetaTrimestre(valor: TrimestreSegmentacion): string {
  return valor === 'EGRESADO' ? 'Egresados' : `Trimestre ${trimestreARomano(valor)}`;
}

export function etiquetaTrimestreCorto(valor: TrimestreSegmentacion): string {
  return valor === 'EGRESADO' ? 'Egresados' : trimestreARomano(valor);
}

/** Ordena los valores de Nivel 3 de forma natural: 1..12 y luego EGRESADO. */
export function ordenarTrimestres(
  trimestres: readonly TrimestreSegmentacion[],
): TrimestreSegmentacion[] {
  return [...trimestres].sort((a, b) => {
    if (a === b) return 0;
    if (a === 'EGRESADO') return 1;
    if (b === 'EGRESADO') return -1;
    return Number(a) - Number(b);
  });
}

/**
 * Resume los filtros de segmentación (Decanato → Carreras → Pensum →
 * Trimestre/Egresados). Cuando los filtros opcionales están vacíos, coincide
 * exactamente con `etiquetaAudiencia`.
 */
export function etiquetaSegmentacionComunicado({
  decanatoIds,
  carreraIds = [],
  pensumIds = [],
  trimestres = [],
  nombresDecanatos,
  nombresCarreras,
  nombresPensums,
}: {
  decanatoIds: number[];
  carreraIds?: readonly number[];
  pensumIds?: readonly number[];
  trimestres?: readonly TrimestreSegmentacion[];
  nombresDecanatos?: ReadonlyMap<number, string>;
  nombresCarreras?: ReadonlyMap<number, string>;
  nombresPensums?: ReadonlyMap<number, string>;
}): string {
  const base = etiquetaAudiencia(decanatoIds, nombresDecanatos);
  const partes: string[] = [base];

  if (carreraIds.length > 0) {
    const textoCarreras =
      nombresCarreras && nombresCarreras.size > 0
        ? carreraIds.map((id) => nombresCarreras.get(id) ?? `Carrera ${id}`).join(', ')
        : carreraIds.length === 1
          ? `Carrera ${carreraIds[0]}`
          : `${carreraIds.length} carreras`;
    partes.push(textoCarreras);
  }

  if (pensumIds.length > 0) {
    const textoPensums =
      nombresPensums && nombresPensums.size > 0
        ? pensumIds.map((id) => nombresPensums.get(id) ?? `Pensum ${id}`).join(', ')
        : pensumIds.length === 1
          ? `Pensum ${pensumIds[0]}`
          : `${pensumIds.length} pensums`;
    partes.push(textoPensums);
  }

  if (trimestres.length > 0) {
    const ordenados = ordenarTrimestres(trimestres);
    const soloNumeros = ordenados.filter(
      (t): t is Exclude<TrimestreSegmentacion, 'EGRESADO'> => t !== 'EGRESADO',
    );
    const conEgresados = ordenados.includes('EGRESADO');
    if (soloNumeros.length === 0 && conEgresados) {
      partes.push('Egresados');
    } else if (soloNumeros.length === 1 && soloNumeros[0] && !conEgresados) {
      partes.push(`Trimestre ${trimestreARomano(soloNumeros[0])}`);
    } else {
      const numsTexto = `Trim. ${soloNumeros.map(trimestreARomano).join(', ')}`;
      partes.push(conEgresados ? `${numsTexto} y Egresados` : numsTexto);
    }
  }

  return partes.join(' · ');
}

/**
 * Chip de estado, solo visible si el comunicado no está PUBLICADO (decisión
 * de diseño del 3b: un chip PUBLICADO en el feed público sería ruido).
 * Devuelve null para indicar "no renderizar chip".
 */

export function chipEstado(estado: EstadoComunicado): string | null {
  switch (estado) {
    case 'BORRADOR':
      return 'Borrador';
    case 'PENDIENTE':
      return 'En revisión';
    case 'ARCHIVADO':
      return 'Archivado';
    case 'PUBLICADO':
      return null;
  }
}

/**
 * El "rechazado" de la máquina editorial DERIVADO del wire real: el BFF
 * no tiene estado RECHAZADO — rechazar devuelve a BORRADOR con motivo.
 * True solo si el BORRADOR lleva motivoRechazo: en la consola se muestra
 * con el badge "Devuelto" y entra en su propia cola.
 */
export function esDevuelto(comunicado: {
  estado: EstadoComunicado;
  motivoRechazo: string | null;
}): boolean {
  return comunicado.estado === 'BORRADOR' && comunicado.motivoRechazo !== null;
}

/**
 * Visibilidad en la cola de gestión:
 * - Los borradores pertenecen solo a su autor; ningún otro rol (incluido
 *   ADMIN) debe ver borradores ajenos en la cola hasta que estén en revisión.
 * - Los avisos de decanato están reservados al decanato emisor: ADMIN no
 *   los ve ni los gestiona en su consola ni en su feed.
 */
export function visibleEnColaGestion(
  comunicado: { estado: EstadoComunicado; autorId: string; tipo?: TipoComunicado },
  usuarioId: string | null | undefined,
  rol?: Rol | null,
): boolean {
  if (rol === 'ADMIN' && comunicado.tipo === 'AVISO_DECANATO') return false;
  return comunicado.estado !== 'BORRADOR' || comunicado.autorId === usuarioId;
}


/**
 * Etiqueta del eyebrow de categoría de una noticia. La categoría es
 * obligatoria en el modelo (migración 20261119), así que NO se cae a la
 * audiencia: si llegara una clave desconocida se usa el genérico.
 */
export function etiquetaCategoria(comunicado: { categoria: string }): string {
  return etiquetaCategoriaComunicado(comunicado.categoria) ?? 'Comunicado';
}

export type EstadoCargaPortada = 'imagen' | 'cargando' | 'vacia';

/**
 * Estado del slot de portada. La URL firmada llega después del comunicado:
 * mientras no existe se pinta un skeleton, nunca el placeholder de "sin
 * imagen" (mentiría). Con URL cacheada un refetch no vuelve al skeleton.
 * `fallo` es el onError de la propia Image: si falla, se cae al placeholder.
 */
export function estadoCargaPortada({
  url,
  cargando,
  fallo = false,
}: {
  url?: string;
  cargando: boolean;
  fallo?: boolean;
}): EstadoCargaPortada {
  if (url && !fallo) return 'imagen';
  if (cargando) return 'cargando';
  return 'vacia';
}