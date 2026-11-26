/**
 * Design tokens UNIMAR Campus.
 * Implementación ejecutable de /STYLE.md en la raíz del repo.
 * La guía de diseño es la fuente de verdad; este archivo la materializa.
 *
 * Estructura semántica espejo de los estilos de Figma:
 * - brand: color corporativo y sus acompañantes
 * - bg / border / text: superficies, neutros y tipografía
 * - accent: uso restringido a urgencias
 * - status: estados de datos (no de marca)
 *
 * Los alias legacy (background, grayLight, etc.) se mantienen para
 * consumidores existentes y se migrarán pantalla por pantalla.
 */

/**
 * Naranja del lineamiento (STYLE.md §1.3). Es un color de INDICADOR: no
 * sostiene texto (blanco encima = 2.61:1; tinta oscura = 4.11:1). Todo lo
 * que lleva letra usa `colors.alerta.ink` o `colors.alerta.solid`.
 */
const NARANJA_URGENTE = '#FF7A00';

export const colors = {
  brand: {
    primary: '#0D4D98',
    /** Variante aclarada del azul de marca para textos secundarios de marca
     *  (p. ej. pasos ya completados). Contraste 5.12:1 sobre blanco (AA). */
    primarySoft: '#3F6FAF',
    onPrimary: '#FFFFFF',
    surfaceBlue: '#EBF2FA',
  },
  bg: {
    canvas: '#F8F9FA',
    surface: '#FFFFFF',
    /** Superficie hundida (Select, GridMes, segmentos activos). */
    sunken: '#EEEEF1',
  },
  border: {
    subtle: '#E8E8E8',
    strong: '#D1D1D4',
  },
  text: {
    primary: '#413D3C',
    secondary: '#7A7574',
    /** Variante oscura de `secondary` para cuerpo de lectura sobre canvas o
     *  tinte azul: 5.36:1 sobre #F8F9FA y 5.01:1 sobre #EBF2FA (AA). */
    secondaryStrong: '#6B6665',
    /** Texto de ejemplo/guía dentro de campos de texto vacíos. */
    placeholder: '#A6A2A1',
    onPrimary: '#FFFFFF',
  },
  accent: {
    urgent: NARANJA_URGENTE,
  },
  /**
   * Familia del aviso urgente, anclada en el naranja del lineamiento. NO es
   * `status.danger`: el rojo queda para lo destructivo (eliminar, cerrar
   * sesión) y para datos reprobados; el aviso es naranja. La rampa existe
   * porque el naranja puro (`accent.urgent`) no sostiene texto: queda para
   * el punto de urgencia, y toda superficie con letra usa `ink` o `solid`.
   * Contrastes medidos: ink/tint 5.64 · ink/pill 4.77 · blanco/solid 5.18
   * · ink/blanco 6.17 (todos AA).
   */
  alerta: {
    /** Superficie de la tarjeta y de la franja. */
    tint: '#FFF3E6',
    /** Borde y separadores de la familia. */
    border: '#FFD3A6',
    /** Relleno de cápsulas sobre la banda sólida. */
    pill: '#FFDCC0',
    /** Tinta de texto y cifras sobre `tint`, `pill` o blanco. */
    ink: '#A6420C',
    /** Relleno sólido: cápsula de identidad, botones, banda y contorno de chips. */
    solid: '#C2410C',
    /** Texto sobre `solid`. */
    onSolid: '#FFFFFF',
  },
  status: {
    success: '#2E7D32',
    warning: NARANJA_URGENTE,
    danger: '#C62828',
  },
  white: '#FFFFFF',
} as const;

/**
 * Paleta del calendario (agenda) por naturaleza del evento. Traduce la
 * taxonomía del wire (OFICIAL/PERSONAL/INSTITUCIONAL/FERIADO) a 5 etiquetas
 * visuales: los OFICIALES se despliegan según audiencia (global → CAMPUS;
 * por decanatos → DECANATO). Cada entrada trae el color fuerte, el tinte
 * pálido (bgLight), el borde (border) y el par AA+ de resaltado en el grid
 * (bgResaltado + textoResaltado) que la UI consume por separado: el tinte
 * existe para fondos con texto legible sin usar color puro detrás de texto
 * pequeño (regla AA).
 */
export const PALETA_CALENDARIO_UNIMAR = {
  INSTITUCIONAL: {
    nombre: 'Institucional',
    color: '#0D4D98', // Azul UNIMAR / Manto de la Virgen
    bgLight: '#EEF4FF',
    border: '#BFDBFE',
    bgResaltado: '#DBEAFE',
    textoResaltado: '#0D4D98',
  },
  CAMPUS: {
    nombre: 'Campus',
    color: '#059669', // Verde Cerro El Copey
    bgLight: '#ECFDF5',
    border: '#A7F3D0',
    bgResaltado: '#D1FAE5',
    textoResaltado: '#065F46',
  },
  DECANATO: {
    nombre: 'Decanato',
    color: '#D97706', // Dorado Perla
    bgLight: '#FFFBEB',
    border: '#FDE68A',
    bgResaltado: '#FEF3C7',
    textoResaltado: '#92400E',
  },
  FERIADO: {
    nombre: 'Feriado',
    color: '#C2410C', // Terracota Colonial
    bgLight: '#FEF2F2',
    border: '#FECACA',
    bgResaltado: '#FEE2E2',
    textoResaltado: '#9A3412',
  },
  PERSONAL: {
    nombre: 'Personal',
    color: '#7C3AED', // Violeta Trinitaria
    bgLight: '#F5F3FF',
    border: '#DDD6FE',
    bgResaltado: '#E9D5FF',
    textoResaltado: '#5B21B6',
  },
} as const;

export type TipoEventoCalendario = keyof typeof PALETA_CALENDARIO_UNIMAR;

/**
 * Paleta semántica de estados de publicación (consola de gestión). Cada
 * estado trae el texto fuerte, el tinte pálido (bgLight) y el borde, con
 * contraste AA — el color puro nunca es fondo de texto (regla STYLE.md).
 * `PENDIENTE` comparte la familia azul-institucional (distinta del ámbar
 * del borrador para que "en revisión" se lea como paso distinto) y
 * `DEVUELTO` es el derivado de BORRADOR+motivoRechazo. La variante de
 * calendario usa PALETA_CALENDARIO_UNIMAR.
 */
export const PALETA_ESTADO_PUBLICACION = {
  PUBLICADO: {
    nombre: 'Publicado',
    color: '#065F46', // Verde esmeralda oscuro (status.success de la casa)
    bgLight: '#D1FAE5',
    border: '#A7F3D0',
  },
  PENDIENTE: {
    nombre: 'En revisión',
    color: '#0D4D98', // Azul UNIMAR: en camino, esperando decisión
    bgLight: '#EEF4FF',
    border: '#BFDBFE',
  },
  BORRADOR: {
    nombre: 'Borrador',
    color: '#92400E', // Ámbar oscuro
    bgLight: '#FEF3C7',
    border: '#FDE68A',
  },
  DEVUELTO: {
    nombre: 'Devuelto',
    color: '#991B1B', // Rojo coral oscuro: el rechazo con motivo
    bgLight: '#FEE2E2',
    border: '#FECACA',
  },
  ARCHIVADO: {
    nombre: 'Archivado',
    color: '#475569', // Slate (inactivo, historial)
    bgLight: '#F1F5F9',
    border: '#CBD5E1',
  },
} as const;

/** Claves visuales de estado de publicación (badge de la consola). */
export type EstadoPublicacionVisual = keyof typeof PALETA_ESTADO_PUBLICACION;

export const spacing = {
  zero: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  /** Botones e interactivos (regla STYLE.md: múltiplos de 4). */
  button: 16,
  /** Campos de texto. */
  input: 12,
  /** Tarjetas. */
  card: 20,
  pill: 999,
} as const;

/**
 * Nombres de fuente Montserrat (cargadas en mobile/app/_layout.tsx con
 * `useFonts` de `expo-font` desde mobile/assets/fonts/). Si la carga
 * falla, RN cae a la fuente por defecto.
 */
export const fontFamily = {
  /** Montserrat Light 300: solo para etiquetas livianas (categorías de
   *  noticias). TTF con subconjunto latin — cubre é/í/ó/ú/ñ/¿¡ pero no
   *  caracteres fuera de U+0000-00FF: ampliación = reemplazar el .ttf. */
  light: 'Montserrat_300Light',
  regular: 'Montserrat_400Regular',
  medium: 'Montserrat_500Medium',
  semibold: 'Montserrat_600SemiBold',
  bold: 'Montserrat_700Bold',
  /** Variantes itálicas: sin su TTF propio Android cae a la fuente del sistema. */
  regularItalic: 'Montserrat_400Regular_Italic',
  semiboldItalic: 'Montserrat_600SemiBold_Italic',
} as const;

export const typography = {
  family: {
    heading: fontFamily.semibold,
    body: fontFamily.regular,
  },
  size: {
    caption: 12,
    bodySm: 14,
    body: 16,
    subtitle: 18,
    title: 22,
    headline: 28,

    // Alias legacy
    bodyLg: 16,
  },
  /** Interlineado explícito por variante (px), según STYLE.md §2.1. */
  lineHeight: {
    caption: 16,
    bodySm: 20,
    body: 24,
    subtitle: 24,
    title: 28,
    headline: 34,

    // Alias legacy (multiplicadores usados antes de este cambio)
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
  weight: {
    light: '300',
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
} as const;

/**
 * Sombras neutras (negro), aproximación RN de los estilos de Figma
 * (STYLE.md §4). El inner shadow de iluminación se simula en los
 * componentes con un borde/desfase superior claro.
 */
export const elevation = {
  sm: {
    shadowColor: '#000000',
    shadowOpacity: 0.14,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  lg: {
    shadowColor: '#000000',
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 10,
  },
} as const;

/** Desfase de iluminación superior que acompaña a cada nivel de sombra. */
export const highlight = {
  sm: { borderColor: '#FFFFFF4D', borderTopWidth: 1 },
  md: { borderColor: '#FFFFFF73', borderTopWidth: 1 },
  lg: { borderColor: '#FFFFFFA6', borderTopWidth: 1 },
} as const;

export const touchTarget = { min: 44 } as const;

/**
 * Apaga el focus ring nativo del `<input>` en web. Ojo: `outlineWidth: 0`
 * SOLO no basta — Chrome dibuja igual el anillo de `outline-style: auto`;
 * con `solid + width 0` no pinta nada. Se usa en los inputs de la app para
 * que enfocar no cambie el aspecto del campo (petición de diseño).
 */
export const sinAnilloNativo = { outlineWidth: 0, outlineStyle: 'solid' } as const;

export const layout = {
  bottomTabInset: 72,
  maxContentWidth: 800,
  screenPadding: spacing.lg,
} as const;

export const theme = {
  colors,
  spacing,
  radius,
  fontFamily,
  typography,
  elevation,
  highlight,
  touchTarget,
  layout,
} as const;

export type Theme = typeof theme;
