import type { Lugar, TipoLugar } from '../types';

/**
 * Sistema de coordenadas derecho de Three.js derivado del plano (1024×737):
 * +X = Este, +Z = Sur, -Z = Norte, +Y = Arriba.
 */
export const ORIGEN_X = 512;
export const ORIGEN_Y = 368.5;
export const ESCALA = 0.28;
export const METROS_POR_PISO = 4.2;

export function aMundo(x: number, y: number): [number, number] {
  return [(x - ORIGEN_X) * ESCALA, (y - ORIGEN_Y) * ESCALA];
}

export function alturaMetros3D(lugar: Lugar): number {
  if (lugar.pisos === 0) return 0;
  return (lugar.pisos ?? 1) * METROS_POR_PISO;
}

/**
 * Convierte un arrastre en píxeles `(dx, dy)` (donde `+dx` = derecha y `+dy` = abajo)
 * al desplazamiento `[mundoDx, mundoDz]` del objetivo de cámara para que el mapa
 * siga el dedo como un arrastre natural.
 */
export function calcularDeltaPanMundo(
  dx: number,
  dy: number,
  yaw: number,
  distancia: number,
  pitch: number,
): [number, number] {
  const fx = distancia * 0.0018;
  const fy = fx / Math.max(0.55, Math.cos(pitch));
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  return [-dx * cosY * fx + dy * sinY * fy, -dx * sinY * fx - dy * cosY * fy];
}

/** Paleta caribeña cálida, limpia y viva para diorama low-poly UNIMAR. */
export const COLOR_FONDO_ESCENA = '#ECF4E8';
export const COLOR_TERRENO = '#BBE09A';
export const COLOR_BOSQUE = '#9ED182';
export const COLOR_ZOCALO_UNIMAR = '#1856B0';
export const COLOR_ESTUCO = '#FFFBF4';
export const COLOR_ESTUCO_SOMBRA = '#F3ECE0';
export const COLOR_TEJA_HITO = '#DF643B';
export const COLOR_TEJA_CUMBRERA = '#EE7F54';
export const COLOR_TEJA_SEC = '#E58A60';
export const COLOR_MADERA_OSCURA = '#6B452C';
export const COLOR_HIERRO_NEGRO = '#2A3441';
export const COLOR_VIDRIO_OSCURO = '#2C4968';
export const COLOR_LOSA_OSCURA = '#5C7088';
export const COLOR_LOSA_ROJA = '#DF6C57';
export const COLOR_PARAPETO = '#FFFBF2';
export const COLOR_GRAVILLA = '#EFE8D8';
export const COLOR_ASFALTO = '#6F7D91';
export const COLOR_CAICO = '#D66D4B';
export const COLOR_PUNTO_ENCUENTRO = '#CF4D43';
export const COLOR_AMARILLO_VIAL = '#F5C846';
export const COLOR_SELECCION = '#0D4D98';
export const COLOR_ATENUADO = '#DCE2E8';

export const COLOR_CATEGORIA: Record<TipoLugar, string> = {
  AULA: '#6A9BE0',
  LABORATORIO: '#9680DC',
  SALA: '#49B0A4',
  ADMINISTRATIVO: '#788CA6',
  SERVICIOS: '#54B089',
  COMIDA: '#DDA94B',
  BANOS: '#5CAEC9',
  DEPORTES: '#4B8E5C',
  ESTACIONAMIENTO: '#9AA5B1',
};

export const IDS_TIER_1 = new Set([
  'biblioteca',
  'aula-abierta',
  'a-30-39',
  'a-01-04',
  'cafetin-sur',
  'canchas',
  'estacionamiento',
  'estacionamiento-estudiantes',
  'administracion',
]);

export const IDS_TIER_2 = new Set([
  'aula-extension',
  'sala-conferencias-2',
  'bienestar-estudiantil',
  'control-estudios',
  'postgrado',
  'contabilidad',
  'caja',
  'seguridad',
  'centro-copiado',
  'comedor',
  'rectorado',
  'centro-idiomas',
  'sala-juicios',
  'vicerrectorado-academico',
  'recursos-humanos',
  'secretaria-general',
  'decanato-derecho',
  'consejo-superior',
  'ceu',
  'servicios-generales',
  'lab-1',
  'lab-2',
  'lab-3',
  'lab-4',
  'lab-5-6',
  'salon-dibujo',
  'sala-conferencias-1',
  'cafetin-este',
  'aula-magna',
]);

export const ETIQUETA_CLARA: Readonly<Record<string, string>> = {
  'sala-conferencias-2': 'Sala Conf. 2',
  'bienestar-estudiantil': 'Bienestar\nEstudiantil',
  'control-estudios': 'Control de\nEstudios',
  'servicio-comunitario': 'Servicio\nComunitario',
  'centro-idiomas': 'Centro de\nIdiomas',
  'centro-copiado': 'Centro de\nCopiado',
  'sala-juicios': 'Sala de\nJuicios',
  'salon-dibujo': 'Salón de\nDibujo',
  'sala-conferencias-1': 'Sala Conf. 1',
  'vicerrectorado-academico': 'Vicerrectorado\nAcadémico',
  'decanato-estudios-generales': 'Decanato de\nEstudios Gen.',
  'decanato-ingenieria': 'Decanato de\nIngeniería',
  'vicerrectorado-extension': 'Vicerrectorado\nExtensión',
  'decanato-humanidades': 'Decanato de\nHumanidades',
  'recursos-humanos': 'Recursos\nHumanos',
  'secretaria-general': 'Secretaría\nGeneral',
  'decanato-derecho': 'Decanato de\nDerecho',
  'servicios-generales': 'Servicios\nGenerales',
  estacionamiento: 'Estac.\nProfesores',
  'estacionamiento-estudiantes': 'Estac.\nEstudiantes',
  'a-21': 'A-21',
};

export function etiqueta3DDe(lugar: Lugar): string {
  return ETIQUETA_CLARA[lugar.id] ?? lugar.nombre;
}

export function tier3DDe(lugar: Lugar): 1 | 2 | 3 {
  if (IDS_TIER_1.has(lugar.id)) return 1;
  if (IDS_TIER_2.has(lugar.id)) return 2;
  return 3;
}

export const ANCLA_ENTRADA = {
  id: '__entrada__',
  x: 936,
  y: 378,
  yAltura: 4.5,
  tier: 1 as const,
  prioridad: 0,
  etiqueta: 'Entrada\nprincipal',
} as const;

export type ComandoMapa3D =
  | { type: 'enfocar'; id: string }
  | { type: 'seleccionar'; id: string | null }
  | { type: 'filtrar'; tipos: TipoLugar[] | null }
  | { type: 'recentrar' }
  | { type: 'acercar' }
  | { type: 'alejar' }
  | { type: 'alternarVista3D'; vista3D: boolean }
  | { type: 'restablecerNorte' }
  | { type: 'reducirMovimiento'; reducido: boolean };

export type EventoMapa3D =
  | { type: 'ready' }
  | { type: 'select'; id: string | null }
  | { type: 'camera'; bearing: number; vista3D: boolean };
