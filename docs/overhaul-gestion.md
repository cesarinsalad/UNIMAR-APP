# Prompt maestro para la implementación del módulo de gestión en web y móvil

> **Contexto histórico.** Este documento conserva la especificación y el prompt iniciales del módulo de gestión. No describe la implementación final ni el estado actual del sistema. Las adaptaciones realizadas durante el desarrollo, las diferencias respecto de esta especificación y los resultados de validación se documentan en el [registro de implementación](overhaul-gestion-implementacion.md).
>
> **Carácter del proyecto.** UNIMAR Campus es un proyecto no oficial, desarrollado como tesis de Ingeniería de Sistemas para la Universidad de Margarita.

Actúa como un arquitecto frontend sénior experto en **React Native**, **Expo (móvil y web)**, **TypeScript** y diseño de interfaces adaptativas.

Necesito que construyas el **módulo de gestión institucional** de **UNIMAR Campus**, un proyecto no oficial de la Universidad de Margarita. El módulo debe funcionar a partir de una única base de código tanto en **navegadores de escritorio** como en **dispositivos móviles (iOS y Android)**. Debe adaptar dinámicamente su disposición, sus componentes de listado y sus menús de acciones según el tamaño de la pantalla (`useWindowDimensions`).

## 1. Reglas de negocio, roles y visibilidad (RBAC)

El módulo es accesible únicamente para dos roles institucionales autenticados: `ADMIN` y `COMUNICADOR`. El alcance de los datos y las acciones permitidas depende estrictamente del rol del usuario activo.

### A. Visibilidad de datos

1. **Rol `COMUNICADOR` (emisor decanal):**
   - Solo puede visualizar y gestionar los **comunicados** y **eventos** asociados exclusivamente a su propio decanato (`decanato_id` del usuario).
2. **Rol `ADMIN` (administrador general):**
   - Visualiza y gestiona **todos los comunicados** de todos los decanatos y los de alcance global.
   - Visualiza y gestiona **todos los eventos institucionales** (`INSTITUCIONAL`, `CAMPUS`, `DECANATO` y `FERIADO`), con exclusión estricta de los eventos de categoría `PERSONAL`. Estos últimos son privados de cada usuario y jamás deben aparecer en el módulo de gestión.

### B. Máquina de estados de comunicados y eventos

En esta especificación inicial, tanto los comunicados como los eventos comparten el mismo flujo de ciclo de vida y los siguientes estados:

- `BORRADOR`: creado por un `COMUNICADOR` o un `ADMIN`, pendiente de revisión o publicación.
- `PUBLICADO`: aprobado y visible para la comunidad estudiantil.
- `RECHAZADO`: devuelto por el `ADMIN` con observaciones.
- `ARCHIVADO`: oculto del listado principal, pero conservado en el historial.

### C. Matriz de acciones permitidas por rol

Ambos flujos —**camino A: comunicados** y **camino B: eventos**— deben implementar exactamente la misma lógica de permisos.

**Acciones del `COMUNICADOR`:**

- **Crear o enviar como borrador.** Todo comunicado o evento nuevo creado por un comunicador se guarda y se envía en estado `BORRADOR` para revisión del administrador.
- **Observar o ver detalle.** Puede abrir cualquier comunicado o evento de su decanato para previsualizar su contenido, su estado actual y sus métricas.
- **Editar.** Solo puede editar borradores propios que aún no hayan sido publicados o que hayan sido rechazados.
- **Ver el contador de lecturas.** Puede visualizar el contador de lecturas confirmadas (`lecturas_count`) en los comunicados de su decanato.

**Acciones del `ADMIN`:**

- **Crear.** Puede crear comunicados o eventos como `BORRADOR` o publicarlos directamente.
- **Editar (`EDITAR`).** Puede modificar el contenido, los metadatos o la audiencia de cualquier comunicado o evento.
- **Aprobar un borrador (`APROBAR_BORRADOR`).** Aprueba un borrador enviado por un comunicador.
- **Rechazar un borrador (`RECHAZAR_BORRADOR`).** Rechaza un borrador y permite incluir un motivo opcional.
- **Publicar un borrador (`PUBLICAR_BORRADOR`).** Cambia el estado de un borrador a `PUBLICADO` y dispara la difusión o notificación.
- **Archivar (`ARCHIVAR`).** Pasa un registro publicado o inactivo al estado `ARCHIVADO`.
- **Desarchivar (`DESARCHIVAR`).** Restaura un registro archivado al estado `BORRADOR` o `PUBLICADO`.
- **Ver el contador de lecturas.** Visualiza el contador de lecturas (`lecturas_count`) de todos los comunicados.

## 2. Estructura de navegación y flujo de usuario

El módulo se divide en **tres vistas principales**, interconectadas mediante un selector de navegación superior o una barra lateral, según el dispositivo.

### Vista 1: inicio del módulo de gestión (`Dashboard / Resumen`)

Es la pantalla de aterrizaje del módulo y debe contener:

1. **Encabezado contextual:**
   - Muestra el título del módulo, el rol activo y el alcance. Por ejemplo: *«Gestión Decanal — Decanato de Ingeniería y Afines»* para `COMUNICADOR`, o *«Consola Central de Gestión — UNIMAR»* para `ADMIN`.
2. **Botones de acción rápida destacados:**
   - Botón primario: **`+ Nuevo Comunicado`**, que abre el modal o formulario de creación de comunicados.
   - Botón secundario: **`+ Nuevo Evento`**, que abre el modal o formulario de creación de eventos.
3. **Tarjetas de resumen con indicadores útiles para el usuario:**
   - **Borradores pendientes:** cantidad de comunicados y eventos en estado `BORRADOR` que esperan aprobación o publicación.
   - **Publicaciones activas:** total de comunicados y eventos vigentes en estado `PUBLICADO`.
   - **Alcance acumulado (lecturas):** suma total de lecturas confirmadas de los comunicados visibles para el rol, acompañada por un icono de ojo.
   - **Próximo evento oficial:** fecha y título del evento institucional más cercano.
4. **Secciones de acceso rápido con actividad reciente:**
   - **Últimos comunicados (cuatro registros):** lista compacta con título, insignia de estado, decanato, contador de lecturas con icono de ojo (`👁 N`) y un botón claro, **«Ver todos los comunicados →»**, que navega al **camino A**.
   - **Últimos eventos (cuatro registros):** lista compacta con fecha, título, categoría, insignia de estado y un botón claro, **«Ver todos los eventos →»**, que navega al **camino B**.

### Vista 2: camino A — listado y gestión de comunicados

Es accesible desde la pestaña `Comunicados` o desde el botón *«Ver todos los comunicados»* del resumen.

1. **Barra de controles y filtros:**
   - Buscador por texto que filtre por título o resumen.
   - Controles de filtro (*chips*) por estado: `Todos`, `Borradores`, `Publicados`, `Rechazados` y `Archivados`.
   - Filtro por decanato, visible únicamente si el rol es `ADMIN`.
   - Botón `+ Nuevo Comunicado`.
2. **Información de cada comunicado en el listado:**
   - Insignia semántica de estado: `BORRADOR`, `PUBLICADO`, `RECHAZADO` o `ARCHIVADO`.
   - Título del comunicado y extracto o categoría.
   - Decanato emisor, audiencia objetivo y autor.
   - Fecha de creación o publicación.
   - **Contador de lecturas destacado:** icono de ojo con número formateado, por ejemplo, `👁 342 lecturas`.
3. **Ejecución de acciones:**
   - Al hacer clic en un comunicado, se abre la vista de detalle u observación.
   - Los botones de acción son dinámicos según el rol (`ADMIN` o `COMUNICADOR`) y el estado actual del registro: `EDITAR`, `APROBAR BORRADOR`, `PUBLICAR BORRADOR`, `RECHAZAR BORRADOR`, `ARCHIVAR` y `DESARCHIVAR`.

### Vista 3: camino B — listado y gestión de eventos

Es accesible desde la pestaña `Eventos` o desde el botón *«Ver todos los eventos»* del resumen. Sigue exactamente la misma lógica y el mismo flujo que los comunicados.

1. **Barra de controles y filtros:**
   - Buscador por título o lugar del evento.
   - Controles de filtro (*chips*) por estado: `Todos`, `Borradores`, `Publicados`, `Rechazados` y `Archivados`.
   - Controles de filtro por categoría oficial: `INSTITUCIONAL`, `CAMPUS`, `DECANATO` y `FERIADO`. **Nunca se debe mostrar ni incluir `PERSONAL`.**
   - Botón `+ Nuevo Evento`.
2. **Información de cada evento en el listado:**
   - Insignia de fecha y hora de inicio y fin, además de la ubicación física en el campus; por ejemplo, *«Aula Abierta»* o *«Sala de Conferencias 1»*.
   - Insignia de categoría con la paleta de colores oficial:
     - `INSTITUCIONAL`: `#0D4D98` (azul UNIMAR).
     - `CAMPUS`: `#059669` (verde esmeralda).
     - `DECANATO`: `#D97706` (ámbar o dorado).
     - `FERIADO`: `#DC2626` (rojo coral).
   - Insignia semántica de estado: `BORRADOR`, `PUBLICADO`, `RECHAZADO` o `ARCHIVADO`.
   - Decanato organizador y audiencia.
3. **Ejecución de acciones:**
   - Se utiliza el mismo flujo que en comunicados: el `COMUNICADOR` envía eventos nuevos como `BORRADOR` y observa su estado; el `ADMIN` dispone de las acciones `EDITAR`, `APROBAR BORRADOR`, `RECHAZAR BORRADOR`, `PUBLICAR BORRADOR`, `ARCHIVAR` y `DESARCHIVAR`.

## 3. Requisitos de diseño adaptativo para web de escritorio y móvil

Implementa un hook o punto de corte adaptable con la siguiente lógica: `isDesktop = width >= 1024`, `isTablet = width >= 768 && width < 1024` e `isMobile = width < 768`.

1. **En escritorio y web (`>= 1024px`):**
   - Utiliza una disposición amplia con encabezados horizontales, tarjetas de indicadores en una fila de cuatro columnas y el resumen dividido en dos columnas paralelas: *Últimos comunicados* a la izquierda y *Últimos eventos* a la derecha.
   - En el **camino A** y el **camino B**, representa los registros como una **tabla de datos** con encabezados de columna claros, filas con respuesta visual al pasar el cursor y botones de acción directos o un menú desplegable limpio en la última columna.
   - Abre los formularios de creación y edición, así como la vista de detalle, en un **modal centrado y amplio** o en un **panel lateral derecho**.
2. **En móvil (`< 768px`):**
   - Permite la navegación entre `Resumen`, `Comunicados` y `Eventos` mediante un **control segmentado** táctil, fijo bajo el encabezado.
   - Dispón las tarjetas de indicadores en una cuadrícula compacta de `2x2`.
   - En el **camino A** y el **camino B**, evita las tablas horizontales que rompan el ancho. Representa cada registro como una **tarjeta vertical** con una jerarquía clara: estado y menú `⋮` arriba, título en el centro y pie de tarjeta con decanato, fecha y contador de lecturas acompañado por un icono de ojo.
   - Al tocar una tarjeta o el botón de opciones `⋮`, despliega una **hoja inferior o modal táctil** con las acciones permitidas para ese rol y estado.

## 4. Identidad visual y estética

- **Colores institucionales de UNIMAR:** azul primario `#0D4D98`, azul oscuro `#071F4E`, fondo claro `#F8FAFC`, superficies `#FFFFFF` y bordes `#E2E8F0`.
- **Colores semánticos de estado:**
  - `PUBLICADO`: texto `#065F46`, fondo `#D1FAE5` y borde `#A7F3D0`.
  - `BORRADOR`: texto `#92400E`, fondo `#FEF3C7` y borde `#FDE68A`.
  - `RECHAZADO`: texto `#991B1B`, fondo `#FEE2E2` y borde `#FECACA`.
  - `ARCHIVADO`: texto `#475569`, fondo `#F1F5F9` y borde `#CBD5E1`.
- Utiliza una tipografía limpia, bordes redondeados (`borderRadius: 12`), sombras sutiles y un contraste de lectura excelente.

## 5. Entregables de código requeridos

Genera una implementación modular, limpia y tipada en TypeScript que incluya:

1. **Tipos e interfaces (`types/gestion.ts`):** modelos para `ComunicadoGestion`, `EventoGestion`, `EstadoPublicacion`, `RolGestion`, `CategoriaEventoOficial` y `AccionGestion`.
2. **Auxiliar de permisos (`utils/permisosGestion.ts`):** funciones puras que reciban `(rol, usuarioDecanatoId, item)` y devuelvan qué elementos son visibles —filtrando `PERSONAL` y otros decanatos para comunicadores— y qué arreglo de acciones (`EDITAR`, `APROBAR_BORRADOR`, `PUBLICAR_BORRADOR`, `RECHAZAR_BORRADOR`, `ARCHIVAR` y `DESARCHIVAR`) está habilitado.
3. **Pantalla o contenedor principal (`screens/ModuloGestionScreen.tsx`):** con estado funcional, datos simulados realistas de la Universidad de Margarita y un selector de simulación en la esquina para alternar en vivo entre `ADMIN` y `COMUNICADOR` durante las pruebas. Debe incluir el panel de resumen, la vista de comunicados (camino A), la vista de eventos (camino B) y los modales de creación, edición y detalle.
