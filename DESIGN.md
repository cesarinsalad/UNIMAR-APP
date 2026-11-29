---
name: UNIMAR Campus
description: >-
  App académica de la Universidad de Margarita — documentos sobre papel bond
  con sello azul único: tarjetas blancas, Montserrat institucional, sombra
  estructural, naranja reservado a advertencias.
colors:
  primary: "#0D4D98"
  on-primary: "#FFFFFF"
  surface-tint-blue: "#EBF2FA"
  neutral-bg: "#F8F9FA"
  neutral-surface: "#FFFFFF"
  neutral-border: "#E8E8E8"
  neutral-border-strong: "#D1D1D4"
  neutral-text-primary: "#413D3C"
  neutral-text-secondary: "#7A7574"
  neutral-text-secondary-strong: "#6B6665"
  accent-urgent: "#FF7A00"
  success: "#2E7D32"
  warning: "#FF7A00"
  danger: "#C62828"
  alerta-tint: "#FFF3E6"
  alerta-border: "#FFD3A6"
  alerta-pill: "#FFDCC0"
  alerta-ink: "#A6420C"
  alerta-solid: "#C2410C"
typography:
  headline:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "34px"
  title:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "22px"
    fontWeight: 600
    lineHeight: "28px"
  subtitle:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: "24px"
  body:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: "24px"
  label:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "20px"
  caption:
    fontFamily: "Montserrat, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "16px"
rounded:
  sm: "4px"
  md: "8px"
  lg: "12px"
  xl: "16px"
  button: "16px"
  input: "12px"
  card: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  button-secondary:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.primary}"
    rounded: "{rounded.button}"
    padding: "12px 16px"
  card:
    backgroundColor: "{colors.neutral-surface}"
    rounded: "{rounded.card}"
    padding: "16px"
  input:
    backgroundColor: "{colors.neutral-surface}"
    textColor: "{colors.neutral-text-primary}"
    rounded: "{rounded.input}"
    padding: "12px 16px"
  chip-selected:
    backgroundColor: "{colors.surface-tint-blue}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "8px 12px"
  badge:
    backgroundColor: "{colors.surface-tint-blue}"
    textColor: "{colors.primary}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
---

# Design System: UNIMAR Campus

## Overview

**Creative North Star: "El Registro Institucional"**

UNIMAR Campus se percibe como el escritorio de registro académico del estudiante:
el fondo de pantalla es papel bond (`{colors.neutral-bg}`), cada bloque de
información es un documento —tarjeta blanca con sombra estructural y un
resplandor sutil en su borde superior— y toda acción que modifique o confirme
lleva el sello institucional, el azul UNIMAR (`{colors.primary}`). El sistema
es **Operate** puro: la estudiante escanea, encuentra su clase y actúa; el
diseño nunca compite por la atención.

La personalidad es **institucional serena**: transferible a notario más que a
red social. La densidad es media (tarjetas con aire, listas de historial
apretadas solo en datos), la tipografía sube la voz con peso, no con decoración,
y el color es un semáforo — azul institucional solo identifica dónde interactuar.

Los datos que se muestran vienen de la API institucional vía BFF; el diseño
refleja estados reales (cortes sin nota en gris, nota reprobada en rojo) en vez
de estados aspiracionales.

**Key Characteristics:**

- Tarjeta blanca `20px` sobre canvas `#F8F9FA` con sombra compuesta + resplandor superior.
- Azul `#0D4D98` exclusivo de acción, identidad y selección (≈10% de cada pantalla).
- Naranja `#FF7A00` solo en puntos de notificación/estado de calendario.
- Montserrat única, escala 2-en-2 desde 12px; jerarquía por peso.
- Tab bar flotante tipo pill, siempre blanca con 5 iconos duotone.
- Headers de pantalla vivos en el contenido (headline; campana global en la barra), sin headers nativos.
- Estados vacíos y errores con texto sereno, sin dramatismo rojo salvo reprobadas.

## Colors

Paleta sobria de una sola voz azul, neutros cálidos y tres semáforos de estado.

### Primary

- **Azul Sello Institucional** (`{colors.primary}` `#0D4D98`): botón primario,
  chevrons/enlaces interactivos, cifras de nota aprobada, día seleccionado del
  calendario, avatares de iniciales, franja superior del carnet. Toda
  interactividad primaria pasa por aquí.
- **Sobre-azul** (`{colors.on-primary}` `#FFFFFF`): texto e iconos sobre el
  azul. Prohibido naranja sobre azul (vibración visual).

### Secondary

- **Tinta Activa** (`{colors.surface-tint-blue}` `#EBF2FA`): la variante de
  luz del azul para fondos de pills/badges activos, días "hoy" del calendario
  y cuadros leading tintados de settings. Es descanso del ojo, no decoración.

### Neutral

- **Papel Bond** (`{colors.neutral-bg}` `#F8F9FA`): fondo de pantalla;
  ligeramente perla para que las tarjetas destaquen por tono, no por borde.
- **Blanco Documento** (`{colors.neutral-surface}` `#FFFFFF`): tarjetas,
  inputs, modales, tab bar flotante.
- **Gris Institucional** (`{colors.neutral-text-primary}` `#413D3C`):
  títulos y datos principales.
- **Gris Metadato** (`{colors.neutral-text-secondary}` `#7A7574`): subtítulos,
  aulas, profesores, timestamps. La atenuación se logra con luminosidad,
  nunca reduciendo tamaño de fuente. Solo sobre blanco (4,54:1); sobre el
  canvas o el tinte azul no alcanza AA y no se usa para cuerpo de lectura.
- **Gris Metadato Fuerte** (`{colors.neutral-text-secondary-strong}` `#6B6665`):
  cuerpo de lectura sobre papel bond o tinte azul (5,36:1 y 5,01:1, AA).
  Pasos, párrafos, listas y notas; el metadato sobre blanco conserva
  `neutral-text-secondary`.
- **Borde Sutil** (`{colors.neutral-border}` `#E8E8E8`): divisores
  hairline y delimitación sin líneas duras.
- **Borde Fuerte** (`{colors.neutral-border-strong}` `#D1D1D4`): contornos de
  selects que deben ser visibles (selector de período).

### Semáforo (estado de datos)

- **Success** (`{colors.success}` `#2E7D32`), **Warning** (`{colors.warning}`
  `#FF7A00`), **Danger** (`{colors.danger}` `#C62828`): notas de estado,
  badges Aprobada/Reprobada, cierre de sesión. En notas aprobadas la UI de
  Clases/Historial usa el azul sello (`{colors.primary}`) en vez del verde:
  el verde queda para estados de sistema (badge, helpers).

### Aviso urgente (familia propia)

La alerta urgente **no es un error**: es un aviso institucional. Por eso no
usa `{colors.danger}` (reservado a lo destructivo y a los datos reprobados),
y por eso lleva el naranja del lineamiento en su rampa. El naranja puro
`#FF7A00` no sostiene texto —blanco encima da 2.61:1 y tinta oscura 4.11:1—
así que queda para el punto de urgencia (`{colors.accent-urgent}`) y la
familia usa naranja profundo. Todo AA:

| Rol | Token | Valor | Uso |
| --- | --- | --- | --- |
| Tinte | `colors.alerta.tint` | `#FFF3E6` | Fondo de la tarjeta y de la franja |
| Borde | `colors.alerta.border` | `#FFD3A6` | Contorno decorativo de la tarjeta |
| Cápsula | `colors.alerta.pill` | `#FFDCC0` | Píldoras sobre la banda sólida ("N pendientes") |
| Tinta | `colors.alerta.ink` | `#A6420C` | Texto y cifras (5.64:1 sobre tinte · 4.77:1 sobre cápsula · 6.17:1 sobre blanco) |
| Sólido | `colors.alerta.solid` | `#C2410C` | Cápsula de identidad, botones, banda bloqueante y **contorno de chips** (5.18:1 con blanco) |
| Sobre sólido | `colors.alerta.onSolid` | `#FFFFFF` | Texto sobre `solid` (5.18:1) |

**La Regla del Indicador.** El naranja `#FF7A00` se usa solo donde no hay
letra encima: punto, realce. Un control con texto usa `solid`, y un texto
sobre tinte o cápsula usa `ink`. Forzar el naranja puro detrás de una
etiqueta rompe AA, no la refuerza.

### Named Rules

**La Regla del Sello Único.** El azul de acción aparece en ≤10% de cada
pantalla: se usa para aquello sobre lo que la estudiante puede actuar o lo que
confirma su identidad; su rareza es la que hace que se vea.

**La Regla Naranja Exclusiva.** `#FF7A00` es solo para puntos de
notificación e indicadores urgentes — nunca tipografía, iconos de
navegación, rellenos decorativos ni el grid del calendario (que carga los
tipos con la paleta UNIMAR de puntos).

**La Regla del Aviso, no del Error.** El rojo `{colors.danger}` significa
"esto destruye o está mal" (Eliminar, Cerrar sesión, Reprobada, un error de
validación). Un aviso urgente usa `colors.alerta.*` aunque sea irreversible:
el rojo de error en un anuncio de la universidad lo hace leer como falla del
sistema. El indicador de la campana y el de la pestaña Alertas viven en la
familia naranja; la cifra del badge usa `{colors.alerta.solid}` con texto
blanco (5.18:1, AA), porque el naranja puro no sostiene texto.

## Typography

**Única fuente:** Montserrat (400 Regular · 500 Medium · 600 SemiBold · 700
Bold, cargada con `useFonts` de `expo-font` desde `mobile/assets/fonts/`).

**Character:** geométrica, administrativa y amable — la fuente de una
universidad que firma, no la de una startup que grita.

### Hierarchy

- **Headline** (600 · 28/34): título de pantalla ("Clases", "Agenda",
  "Perfil") en el header de contenido; cifras puntuales con 700.
- **Title** (600-700 · 22/28): títulos de detalle, cifras grandes de
  "Acumulada", fecha del carnet.
- **Subtitle** (600 · 18/24): títulos de sección ("Materias en curso") y
  selectores de mes.
- **Body** (400, medium 500 para nombres de materia · 16/24): datos
  principales, párrafos de descripción.
- **Label** (400/500 · 14/20): labels de inputs, texto denso secundario.
- **Caption** (400-600 · 12/16): códigos de materia (`MAT-301`), horarios,
  aulas, timestamps y todo metadato.

La escala avanza en pares de 2px (o múltiplos de 4 en interlineado); 12px es
el piso absoluto, solo para metadatos.

### Named Rules

**La Regla del Peso Reservado.** Montserrat Bold en mayúsculas sostenidas es
del logotipo institucional y de nada más; los títulos se escriben en
Title/Sentence Case para conservar la calma del registro.

## Layout

Sistema de 4px con progresión nombrada (xs 4 → xxl 32). **Regla de
proximidad**: el espacio entre elementos de un grupo es menor que el que
separa grupos (cards separadas por `{spacing.md}`–`{spacing.lg}` y
`{spacing.xl}` entre secciones). **Regla de peso óptico**: en
tarjetas/botones, el padding vertical es siempre menor que el horizontal.

- **Canva:** móvil (teléfono) como target principal y web de escritorio como
  target real, no preview. Breakpoints: `movil` < 768 (tarjetas, bottom
  sheets), `tablet` 768–1023 (tablas con chrome compacto, sin sidebar),
  `escritorio` ≥ 1024 (sidebar, tablas con cabecera fija y tope de 1240 px).
- **Consola `/admin`:** shell propio con sidebar ≥ 1024 y segmento debajo del
  encabezado en móvil/tablet; secciones y formulario son rutas reales, así que
  Back, F5 y los enlaces compartidos funcionan. La chapa institucional se
  omite dentro de la consola: su encabezado es la única fuente de contexto.
- **Pantalla:** padding lateral `{spacing.lg}` (16); header de contenido con
  `paddingTop: spacing.lg` (los tabs usan `headerShown: false` y dibujan
  su propio header claro — solo headline; el inset lo absorbe la barra).
- **Bottom:** ninguna lista termina en el borde; el contenido respeta
  `layout.bottomTabInset` (88px) para la tab bar flotante.
- **Densidad:** naturaleza lista = filas con separadores hairline dentro de
  UNA tarjeta (historial); naturaleza catálogo = tarjetas apiladas con gap
  (materias en curso, próximos eventos).

## Elevation & Depth

**Lifted estructural.** La profundidad se construye con tres voces: contraste
tonal (blanco sobre papel bond), sombra neutra compuesta y el resplandor claro
del borde superior. La sombra es estructura —dice "esto es un documento"—, no
efecto flotante dramático.

### Shadow Vocabulary

La RN compone las dos drop shadows del spec Figma en una sola sombra neutral
`#000000`; el resplandor superior es un borde blanco translúcido de 1px
(`highlight` del theme, α 19–44% según nivel):

- **`elevation.sm`** (opacity .14 · blur 4 · y2 · native 2): tarjetas al
  reposo, botones circulares de back/share.
- **`elevation.md`** (opacity .18 · blur 8 · y4 · native 6): tab bar
  flotante, pills activos.
- **`elevation.lg`** (opacity .22 · blur 12 · y6 · native 10): modales y el
  carnet.

### Named Rules

**La Regla Sin Línea Negra.** Ninguna línea negra ni borde sólido delimita
grupos: la separación es contraste tonal y sombra; los hairlines existen solo
DENTRO de una tarjeta (divisor entre filas) y son `#E8E8E8` de 1px lógico.

## Shapes

Esquinas vivas pero contenidas: tarjetas `{rounded.card}` (20), botones
`{rounded.button}` (16), inputs `{rounded.input}` (12), e íconos tintados de
leading `{rounded.lg}` (12) `{rounded.md}` (8). Todo lo que es identidad
compacta (badges de código de materia, chips, punto de notificación) es pill
(`{rounded.pill}`). Las cajas de datos del carnet y las columnas de cortes no
aplanan elementos; la geometría repetida es la del documento: rectángulos
blancos con esquinas suaves y división por barra vertical color-estado (barra
lateral 3px).

**Tokens ↔ código.** El frontmatter es normativo; su materialización vive en
`mobile/src/shared/ui/theme.ts`:

| Token del doc | En el theme |
| --- | --- |
| `{rounded.*}` | `radius.*` (`sm` `md` `lg` `xl` `button` `input` `card` `pill`) |
| `{spacing.*}` | `spacing.*` (mismos nombres y valores) |
| `{colors.primary}` · `{colors.on-primary}` · `{colors.surface-tint-blue}` | `colors.brand.primary` · `.onPrimary` · `.surfaceBlue` |
| `{colors.neutral-bg}` · `{colors.neutral-surface}` | `colors.bg.canvas` · `bg.surface` (`bg.sunken` #EEEEF1 no tiene token propio) |
| `{colors.neutral-border}` · `{colors.neutral-border-strong}` | `colors.border.subtle` · `border.strong` |
| `{colors.neutral-text-primary}` · `{colors.neutral-text-secondary}` | `colors.text.primary` · `text.secondary` |
| `{colors.neutral-text-secondary-strong}` | `colors.text.secondaryStrong` |
| `{colors.accent-urgent}` | `colors.accent.urgent` |
| `{colors.success}` · `{colors.warning}` · `{colors.danger}` | `colors.status.success` · `.warning` · `.danger` |
| `{colors.alerta.*}` | `colors.alerta.tint` · `.border` · `.pill` · `.ink` · `.solid` · `.onSolid` |
| — | `elevation.*`, `highlight`, `touchTarget.min`, `layout.*`: solo en código (sidecar) |

## Components

### Buttons (ThemedButton)

- **Shape:** radius `{rounded.button}` (16); alturas sm 40 · md 48 · lg 56.
- **Primary:** fondo `{colors.primary}`, texto `{colors.on-primary}`, peso
  medium; spinner nativo en `isPending`.
- **Secondary:** fondo blanco, texto azul, mismo shape; para acciones de
  apoyo (Editar, Reintentar).
- **Ghost:** transparente; solo en contextos de apoyo no críticos.
- **Alerta:** blanco + contorno 1px `{colors.alerta.solid}` + etiqueta
  `{colors.alerta.ink}`. Es la acción de apoyo *dentro* de una superficie de
  aviso ("Editar", "Cerrar" del modal): mantiene la zona en naranja sin
  meter el azul de marca. El contorno es frontera real (5.18:1), no adorno.

### Chips

- **Style:** pill; seleccionada = `{colors.surface-tint-blue}` + texto azul
  semibold (variant `sunken`); sin seleccionar = tarjeta blanca (variant
  `elevated`).
- **State:** el cambio de variante tonal ES el estado; sin bordes de
  activación.
- **Tono `alerta`:** cuando la selección ES la urgencia (vigencia de una
  alerta), ambas variantes llevan contorno 1px `{colors.alerta.solid}`:
  inactiva = blanco + texto primario (sin contorno desaparecía sobre la
  tarjeta blanca); activa = `colors.alerta.pill` + `colors.alerta.ink`
  semibold. El contorno solo aplica a este tono; el resto de chips de la app
  conserva la receta tonal.

### Selector segmentado (SelectorSegmentado)

- **Track:** pill `{colors.neutral-surface}` con borde hairline
  `{colors.neutral-border}`, `elevation.sm` + `highlight.sm`, padding 4 y
  gap 4.
- **Piezas:** `flex: 1`, alto mínimo 44; activa `{colors.surface-tint-blue}` +
  texto `{colors.primary}` semibold; inactiva blanca + texto primario medium.
  Sin borde por pieza: el tinte es el estado.
- **Semántica:** `role="tablist"` con `tab` y `selected`; el grupo lleva
  `accessibilityLabel`.
- **Usos:** Clases (Horario · Notas · Calculadora) y modalidad de trámites
  (Presencial · En línea). Para 2–3 opciones; los filtros sueltos siguen
  usando `Chip`.

### Aviso urgente (BannerAlertaUrgente · ModalAlertaUrgente)

Un solo objeto, cuatro presentaciones; todas comparten `colors.alerta.*` y
el mismo orden de lectura.

- **Banner (Inicio y vista previa):** tarjeta `alerta.tint` + borde
  `alerta.border`, **sin barra lateral** (la identidad la llevan la cápsula
  y el tinte; la tarjeta conserva su radio completo). Orden fijo: cápsula
  "Alerta urgente" **sólida con texto blanco** + chevron · título
  `subtitle` 600 (2 líneas) · mensaje `bodySm`
  secundario (2 líneas) · pie con la vigencia en `alerta.ink` (12px) y, si
  `confirmada`, "Lectura confirmada" en `alerta.ink` (sin verde: dentro de
  la tarjeta todo es familia de aviso). **Nunca** una cuarta línea tipo
  "Toca para leer completo": el chevron ya anuncia que abre.
- **Modal:** banda superior `alerta.solid` con icono + "Alerta urgente" y,
  en modo bloqueante, la razón ("Confirma que la leíste para continuar").
  Cuerpo completo en scroll con el botón **fijo** abajo; el mensaje nunca se
  recorta a un alto fijo. El contador es `N pendientes`, no un índice
  ("1 de N") que no avanza.
- **Acciones:** "Entendido" (bloqueante, `alerta.solid`) /
  "Cerrar" (lectura, variante `alerta`). El aviso bloquea una vez; después
  queda consultable.
- **Datos del wire:** autor y vigencia solo se pintan si vienen de la
  alerta. No se inventa emisor ni fecha.
- **Consola:** tarjeta activa con cápsula "Activa" sólida + vigencia;
  métrica "N de M confirmaron lectura" + porcentaje tabular y barra de 8px
  (0% = pista vacía). "Editar" usa la variante `alerta` y "Resolver ahora"
  el `alerta.solid` (termina el aviso; no es un borrado). Historial neutro:
  "Resuelta/Expirada" en `bg.sunken` + texto primario — el naranja queda
  para lo que sigue vivo —, con autor real y confirmaciones, nunca una
  cifra parcial sin "+".
- **Bandeja:** la fila de notificación de alerta usa tile `alerta.tint` +
  icono `alerta.ink`; el comunicado rechazado conserva el rojo `DEVUELTO`.
- **Emisión:** la vista previa es la MISMA pieza del banner con
  `interactiva={false}`; los chips de vigencia usan `tono="alerta"`; el CTA
  y la confirmación usan `alerta.solid` (irreversible ≠ destructivo); el
  formulario declara el alcance antes de enviar.

### Cards / Containers (Card / PressableCard)

- **Corner Style:** `{rounded.card}` (20).
- **Background:** `{colors.neutral-surface}` (blanco).
- **Shadow Strategy:** `elevation.sm` + `highlight` superior blanco (ver
  Elevation).
- **Border:** ninguno por defecto; selects usan hairline
  `{colors.neutral-border}` y estado de error/éxito cambia el borde.
- **Internal Padding:** `{spacing.lg}` (16), vertical `{spacing.md}`–`{spacing.lg}`
  (regla de peso óptico).

### Inputs / Fields (TextField)

- **Style:** fondo blanco, borde hairline `{colors.neutral-border}`, radius
  `{rounded.input}`, altura mínima 44.
- **Focus:** el borde pasa a `{colors.primary}` (sin glow).
- **Error:** el borde pasa a `{colors.danger}` y aparece caption rojo bajo el
  campo; hint en caption `{colors.neutral-text-secondary}`.

### Navigation

- **Tab bar flotante (firmas):** pill blanca absoluta (alto 72,
  `{rounded.pill}`, `elevation.md`, márgenes 8–24 según plataforma) con 5
  items para ESTUDIANTE (Inicio · Noticias · Clases · Agenda · Perfil) y 4
  para COMUNICADOR/ADMIN (Inicio · Noticias · Agenda · Perfil): icono Phosphor
  duotone 26 + caption Montserrat; activo = azul sello + semibold, inactivo =
  `{colors.neutral-text-primary}`. El Inicio editorial es una portada de
  bienvenida: saludo, card de impacto de la última publicación y noticias de la
  audiencia; los eventos tienen su propia sección y los controles operativos
  viven en `/gestion`.
- **Barra institucional:** chapa azul `{colors.primary}` fija sobre el
  Stack en toda la app autenticada (fuera de `/admin` y del editor de
  comunicados): lockup horizontal blanco a la izquierda y acciones a la
  derecha (mapa solo móvil + campana global). La campana usa
  `CampanaConBadge` compacto: cifra de no leídas en pill `{colors.alerta.solid}`
  con texto blanco (5.18:1) — nunca texto sobre el naranja puro. La chapa
  absorbe `insets.top` y los insets laterales.
- **Headers de tab:** en contenido; solo `headline` 600 "Papel Bond" (la
  campana es global en la barra, no por tab). **Detalles:** el título vive
  EN CONTENIDO — nunca en barra centrada — sobre el back circular blanco
  flotante (40px,
  `elevation.sm`, icono `ArrowLeft` azul institucional con fallback a la
  tab de origen en deep-links fríos): `headline` 28 como cabecera del
  documento (detalle de materia) o `subtitle` 600 dentro del documento
  (detalle de evento).
- **Header de mes (Agenda):** badge azul sello 44px (`{rounded.button}`) con el
  número de mes a 2 dígitos en `subtitle` 600 blanco + nombre del mes en
  MAYÚSCULAS `title` 600 azul institucional (tracking 0.5) y año en
  `caption` gris metadato debajo; chevrones de navegación y botón de crear
  a la derecha. Mayúsculas con peso 600 — El Bold 700 sostenido sigue
  reservado al logotipo institucional.
- **Header de día (Agenda):** el mismo motivo escalado al día — badge azul
  44px con el número del día a 2 dígitos, día de la semana en MAYÚSCULAS
  `title` 600 azul y "Mes de Año" en `caption` gris. Corona la lista del
  día seleccionado DIRECTAMENTE sobre canvas (nunca una tarjeta envolvente:
  card anidando cards está prohibido); cuando el día es hoy lleva la
  píldora "Hoy" (fondo `{colors.surface-tint-blue}`, texto azul `caption` 600, la
  firma de la píldora "Ahora" de AgendaDia). En consecuencia, las tarjetas
  de la lista del día van en modo `compacta`: la columna fecha se vuelve
  la receta de columna dura de `AgendaDia` (hora inicio `bodySm` 600 +
  hora fin `caption` debajo, min-width 52) y la meta conserva solo el
  lugar — el bloque "19 · SEP" sería redundante bajo un header que ya
  nombra el día.

### Signatures

- **Aviso de procedencia:** caption de dos líneas con `InfoIcon` de 14 px,
  sin superficie ni sombra: fuente (`unimar.edu.ve`), rol de la app y fecha de
  revisión. Va bajo el título en índices de referencia y al pie, después del
  CTA, en fichas de detalle. La procedencia nunca compite con la tarea.
- **Enlace externo:** `ArrowSquareOutIcon` en el trailing de la fila o botón;
  el `accessibilityLabel` añade "Abre en el navegador". El chevron queda
  reservado a navegación interna.
- **Íconos de decanato:** mapping por palabra clave compartido entre el
  selector de audiencia y el directorio (`Books`, `Palette`, `ChartLineUp`,
  `Scales`, `GearSix`, `Flask`, `Certificate`, `Handshake`, fallback
  `Buildings`). En el directorio sustituyen las siglas; las autoridades
  conservan iniciales.

- **CampanaConBadge:** campana Phosphor 24 sobre contenido claro (tono
  `claro`) o sobre azul (blanca; 21 en la barra); cifra en pill
  `{colors.alerta.solid}` con texto blanco cuando hay no leídas — compacta
  en la BarraInstitucional, píldora estándar en contenido.
- **Tarjetas de estado (Materia/Evento):** fila precedida de barra lateral
  vertical 3px color de estado (azul OFICIAL / azul en curso / gris
  PERSONAL / rojo…) — la firma visual de "esto es un documento con estado".
  El evento añade el bloque de fecha (día en cifras 22 bold + mes caption);
  la materia en curso es cuerpo tipográfico puro — nombre `subtitle` 600,
  profesor `bodySm` y horario `caption` en gris metadato, sin badge de
  código ni cortes (el código, las notas y la acumulada viven en el
  detalle). Por ser todas "en curso", su barra es semántica de
  proximidad: azul sólido si la materia tiene clase hoy, azul sello al
  30% en lo contrario (sin franjas, azul sólido por defecto).
  Con franjas estructuradas el horario es una mini-tabla: una
  fila `caption` por franja con columna de día fija (40, semibold, "MIÉ")
  + hora (columna `minWidth: 92` — los dígitos proporcionales de
  Montserrat desalinean el aula de otro modo) + aula en gris — la
  receta de columnas duras de `AgendaDia`
  (`hora: width 52`) y del bloque de fecha del evento; el día de HOY se
  distingue en azul semibold (el vocabulario de la cifra "hoy" del grid).
  Sin franjas hace fallback al `horario` plano de la wire. En el tab
  Clases el grupo se corona con el sobretítulo `MATERIAS EN CURSO` — la
  receta eyebrow de la casa (`EtiquetaCategoria.mayusculas`: caption +
  MAYÚSCULAS + tracking 0.8) en gris metadato, que reemplaza al
  `SectionHeader` completo.
- **Sello de referencia (uso personal):** "PARA USO PERSONAL" en `title`
  700 (el sello es un SELLO, no un título — la excepción al Bold
  reservado a mayúsculas sostenidas, junto al logotipo), tracking 1.5,
  `{colors.status.danger}` al 15% de alpha, rotado
  −15° y centrado sobre el contenido de notas (acordeón de historial
  abierto, acta del detalle de materia) — la traducción al sistema del
  artefacto institucional de los corte de notas. Estado del DOCUMENTO,
  no de los datos: clase visual distinta al rojo de reprobadas (bloque
  grande translúcido vs cifra sólida en celda); Regla Naranja y
  presupuesto azul intactos. `pointerEvents: none`; oculto a lectores de
  pantalla. Se recorta en un wrapper interior (overflow
  hidden + radios inferiores), nunca en la tarjeta con sombra.
- **Grid de calendario (GridMes):** voz del calendario académico publicado.
  Membrete LUN–DOM en cápsula gris suave (`colors.bg.sunken`, pill) con
  abreviaturas caption semibold (tracking 0.5) centradas por columna; celdas
  cuadradas flex (aspectRatio 1, margen 2), bloque interior circular CONTENIDO
  (air interior de 4px: anillo/tinte viven en ~70% de la celda — nunca
  empujan a las cifras vecinas), radio `{rounded.pill}`.
  **Semántica infográfica: el tipo habla por PUNTO, el contorno es la
  acción.** Los días del mes llevan cifra **bold** uniforme en tinta
  (`{colors.neutral-text-primary}`) — el estatus lo cargan los puntos, no el
  peso; bajo el dígito, una fila de puntos redondos de 4px (uno por
  naturaleza presente, sin mezclas ni prioridad entre tipos) con los colores
  de `PALETA_CALENDARIO_UNIMAR` (`mobile/src/shared/ui/theme.ts`): Institucional azul
  `#0D4D98` · Campus verde `#059669` · Decanato dorado `#D97706` · Feriado
  terracota `#C2410C` · Personal violeta `#7C3AED`. El círculo es el HALO
  del dígito (~88% de la celda) y los puntos viven en la banda inferior de
  la celda, FUERA de la circunferencia. Los eventos OFICIALES se
  despliegan por audiencia (global → Campus, por decanatos → Decanato);
  "hoy" conserva el círculo tintado `{colors.surface-tint-blue}` con cifra
  azul; la selección es el BORDE del propio círculo (un solo elemento, sin
  capas que alinear): día solamente con borde, "hoy" con su tinte + borde
  encima. Las celdas llevan BASE BLANCA real (invisible sobre el card):
  Android solo dibuja el borde por la ruta redonda cuando la vista tiene
  color de fondo — sin drawable lo recorta cuadrado; días
  de otro
  mes = cifra regular en `{colors.border.strong}` (gris claro), tocables
  igual que cualquier día: tocarlos salta al calendario de ese mes y los
  deja seleccionados. Leyenda con puntos redondos de 4px por naturaleza
  (banda flotante bajo la cifra: los puntos nunca participan del layout de
  la celda — el cuadrado se mantiene).
- **Registro de novedades (bandeja):** la bandeja es un registro
  cronológico, no una pila de tarjetas idénticas. Una superficie blanca
  plana por día, sin sombra ni resplandor, con la fecha como membrete
  suelto — sin cápsula: "HOY" · "AYER" · "JUE 12 NOV" en caption semibold,
  MAYÚSCULAS, tracking 0.5, `{colors.neutral-text-primary}` (es el eje del registro, no se
  atenúa). Dentro, filas separadas por
  hairline (`SeparadorFino`): icono del tipo en tile
  `{colors.surface-tint-blue}` de 40/radius 12 (el rechazo usa la tríada
  DEVUELTO), titular `caption` semibold si no se leyó, cuerpo `caption`
  en una línea y metadato `clasificación · hora` también `caption`. La
  jerarquía no viene del tamaño —el sistema no baja de 12px— sino del
  peso (semibold) y el tono (`{colors.neutral-text-secondary}`). Las filas usan padding
  vertical 8 y horizontal 16; la superficie no suma aire propio; entre
  días bastan 16.
  La no-leída se firma con el punto naranja de 10px sobre el tile
  (anillo blanco de 2px) — nunca con barra lateral de color ni repitiendo
  el tipo como eyebrow. "Marcar todo leído" es texto quieto `bodySm`
  semibold azul con check: no compite con el headline.

## Do's and Don'ts

### Do:

- **Do** dibujar headers de tab en contenido (headline; la campana global
  vive en la `BarraInstitucional`) con `headerShown: false` y
  `paddingTop: spacing.lg` — el inset superior lo absorbe la barra.
- **Do** usar los tokens de `mobile/src/shared/ui/theme.ts` siempre; valor
  exacto → token → componente, en ese orden de reuso.
- **Do** colorear notas de datos con el semáforo real: aprobada (azul sello
  en Clases/Historial) · reprobada/sin permiso (rojo) · sin calificar (gris
  metadato).
- **Do** separar grupos con gap del sistema (12/16/24) y nunca apilar más de
  una tarjeta por fila de datos.
- **Do** mantener targets ≥ 44pt (`touchTarget.min`) y
  `accessibilityRole`/`accessibilityLabel` en cada botón de icono.

### Don't:

- **Don't** usar el naranja `{colors.accent-urgent}` fuera de badges de
  notificación y puntos de calendario (Regla Naranja Exclusiva).
- **Don't** usar `{colors.danger}` para un aviso urgente ni `colors.alerta.*`
  para acciones destructivas (Regla del Aviso, no del Error).
- **Don't** poner `#FF7A00` detrás de texto ni usarlo como relleno de botón:
  es indicador (Regla del Indicador).
- **Don't** usar Montserrat Bold en mayúsculas sostenidas fuera del logo
  institucional.
- **Don't** inventar datos visuales sin respaldo del API (asistentes/RSVP de
  eventos, feriados, fotos de perfil) — el producto es un proxy de verdad.
- **Don't** construir sombras ad-hoc fuera del vocabulario
  `elevation.sm`, `elevation.md` y `elevation.lg` + `highlight` del theme.
- **Don't** borrar los guards `Platform.OS === 'web'` ni diseñar pantallas
  que dependan de persistencia o push en la pestaña web.
- **Don't** crear headers nativos azules en las tabs (el header claro del
  contenido es la convención aprobada).
