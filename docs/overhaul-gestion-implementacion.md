# Registro de implementación de la revisión del módulo de gestión (2026-11-04)

> **Registro histórico.** Este documento describe las decisiones y los resultados consignados en las pasadas del 4 y el 5 de noviembre de 2026. Las cifras de pruebas, las fallas preexistentes y las particularidades operativas se conservan como instantáneas de esas fechas; no representan una nueva validación ni una descripción actualizada del sistema.

Este registro documenta la implementación de la [especificación inicial](overhaul-gestion.md), adaptada al monorepo real. Los supuestos de «datos simulados y simulador de roles» se resolvieron mediante la **API real del BFF**. Los requisitos que el backend no soportaba se materializaron como **extensiones puntuales**.

Las decisiones acordadas fueron las siguientes:

| Tema | Decisión registrada |
|---|---|
| Fuente de datos | BFF real con `react-query` y RLS, sin simulaciones ni simulador de roles. Las pruebas se realizaron con `ana.admin` y `flavio.rosales`; contraseña: `unimar123` |
| Backend | Extensiones puntuales. Los eventos no tienen máquina de estados: se publican al instante |
| Estados | Contrato real: `BORRADOR/PENDIENTE/PUBLICADO/ARCHIVADO`. «Devuelto» es un estado derivado (`BORRADOR` + `motivoRechazo`), y `PENDIENTE` se muestra como «En revisión» |
| Escritorio | Rutas con disposición modal, en lugar de un modal o panel lateral real; URL y enlaces profundos intactos |

## 1. Extensiones del backend

No se añadieron migraciones: todo reutilizó las tablas y las políticas RLS existentes.

- **`desarchivarComunicado`** (`application/desarchivarComunicado.ts`): transición `ARCHIVADO → BORRADOR`, disponible para el autor o `ADMIN`, con limpieza de `aprobadoPor` y `publicadoAt`. Se añadió la ruta `POST /comunicados/:id/desarchivar` con el rol jerárquico `COMUNICADOR`.
- **`lecturasCount` en el listado y el detalle:** subconsulta escalar de `comunicado_lecturas` en el `BASE_SELECT` de `postgresComunicadoRepository.ts`, además de un campo opcional en el dominio. Se conservó una particularidad: la RLS de lecturas devuelve 0 al comunicador que no es autor, igual que `GET /:id/estadisticas`.
- **Filtro `decanato_id` en `GET /comunicados`:** parámetro de consulta validado con Zod y cláusula `WHERE` con `EXISTS` sobre `comunicado_audiencias`. Los comunicados `GLOBAL` también «alcanzan» al decanato elegido.
- **Ampliación de `GET /comunicados/conteos`:** respuesta `{ BORRADOR, PENDIENTE, PUBLICADO, ARCHIVADO, lecturasTotales }` para el indicador «Alcance acumulado». Para `ADMIN`, la suma es total; para el comunicador, queda limitada por la misma RLS.
- **Ampliación de `GET /eventos`:** incorporación de `tipo` (enum) y `q` (`ILIKE` sobre el título **o** el lugar) para los filtros del camino B, sin reducir el `total` en el cliente.
- **Datos iniciales** (`supabase/seed.sql`): comunicados en `BORRADOR` —uno con `motivo_rechazo`, presentado como «devuelto»—, uno `PENDIENTE` y `Semana de la Salud Mental` en `ARCHIVADO`, con audiencias de Flavio (decanato 5). Los datos iniciales no actualizan la base de datos en caliente: se aplican después de un `db reset`.

## 2. Aplicación móvil

- **Primitivos nuevos** (`mobile/src/shared/ui/`):
  - `useBreakpoint`: tres niveles, móvil `<768`, tableta `768–1023` y escritorio `>=1024`.
  - `BadgeEstado`: utiliza la paleta `PALETA_ESTADO_PUBLICACION` del tema.
  - `TablaDatos` y `Celda`: tabla de datos web con respuesta visual al pasar el cursor.
  - `MenuAcciones`: menú desplegable para escritorio.
  - `HojaMenuAcciones`: una única hoja táctil por sección en móvil.
  - `useEsDesktop` (`≥768`) siguió disponible para el resto de la aplicación.
- **Consola** (`mobile/app/(app)/gestion/`): el contenedor siguió siendo una sola pantalla con tres secciones:
  - `ResumenSeccion`: indicadores en disposición 2×2 o fila de cuatro, acciones rápidas, próximo evento, cuatro elementos destacados y enlace «Ver todos →».
  - `ComunicadosSeccion`: camino A con filtros `Todos/Borradores/En revisión/Publicados/Devueltos/Archivados`, decanato para `ADMIN`, lecturas con icono de ojo por fila y menú de acciones por rol y estado.
  - `EventosSeccion`: camino B con búsqueda en el servidor, filtros de las categorías oficiales `INSTITUCIONAL/CAMPUS/DECANATO/FERIADO` con la paleta del calendario y acciones para ver, editar y eliminar.
  - Se conservaron los enlaces profundos: `?seccion=colas&estado=` siguió resolviendo, y `colas` continuó como alias de `comunicados`.
- **Transiciones optimistas:** las secciones reutilizaron `useTransicionComunicado`, que retira la fila al instante y revierte exactamente el cambio si el BFF lo rechaza. El hook se empleó para `VER/EDITAR/ENVIAR/APROBAR/RECHAZAR/PUBLICAR/ARCHIVAR/DESARCHIVAR`. En móvil, el menú `⋮` abre una única `HojaMenuAcciones` por sección, no una `TrueSheet` por fila.
- **Detalles:** `DESARCHIVAR` también se incorporó a `/comunicados/[id]`. Eventos siguió excluyendo `PERSONAL` en el cliente, tanto en el filtro «Todas» como en el valor predeterminado del formulario de la consola.

## 3. Alcance no implementado y sus motivos

- **Máquina de estados de eventos:** la especificación inicial la exigía, pero habría requerido una migración de `eventos`, nuevos casos de uso, cambios de RLS y notificaciones nuevas. El ciclo real de eventos —`OFICIAL/INSTITUCIONAL/FERIADO` visibles al crearse— ya existía en toda la aplicación. El camino B quedó adaptado a crear de forma inmediata, editar y eliminar.
- **Estado `RECHAZADO` real:** se conservó el semáforo del BFF y se presentó «Devuelto» como una derivación de `motivoRechazo`, mediante la función pura `esDevuelto`.
- **`FERIADO` en `#DC2626`, según el documento inicial:** se mantuvo el terracota `#C2410C` de `PALETA_CALENDARIO_UNIMAR`, que ya se utilizaba en toda la aplicación, por consistencia con `STYLE.md`.

## 4. Validación registrada

La tabla reproduce los resultados consignados originalmente. No constituye una ejecución nueva de las comprobaciones.

| Ámbito | Comprobación | Resultado histórico |
|---|---|---|
| Raíz | `typecheck` | Satisfactorio |
| Raíz | `lint` | Satisfactorio |
| Raíz | `test` | Satisfactorio (239) |
| Raíz | `test:db` | Satisfactorio (336, integración RLS) |
| Móvil | `typecheck` | Satisfactorio |
| Móvil | `lint` | Satisfactorio |
| Móvil | `test` | El resto fue satisfactorio, con 6 pruebas fallidas preexistentes en `EditorCuerpoEnriquecido.test.tsx` que también fallaban sin este cambio |
| Compilaciones | `expo export` | Web (`unimarapp/pages ready`) y Android satisfactorios |

## 5. Particularidades operativas conservadas

- En `comunicadosRoutes.ts`, los endpoints fijos deben aparecer **antes** de `/:id`.
- Las solicitudes utilizan `snake_case` y las respuestas, `camelCase`. El contrato nuevo añade `decanato_id` en la consulta, `lecturasCount` en la respuesta y `lecturasTotales` en `/conteos`.
- Después de `npx supabase db reset`, se debe volver a aplicar el `GRANT` del esquema `auth` a `app_bff`, como se documenta en `docs/e2e-notificaciones.md`, y esperar a que las sesiones antiguas se reciclen (`401 → logout`).
- Con `db reset`, los datos iniciales crean el comunicado devuelto con estado `BORRADOR` y motivo. Esto resulta útil para la demostración del camino A con Flavio.

## 6. Pasada posterior a la auditoría de diseño (2026-11-05)

Se registró una auditoría `impeccable critique` con resultado 28/40 y `detect` limpio; la instantánea quedó en `.impeccable/critique/`. La primera pasada del auditor —encabezados, márgenes internos y recortes— ya estaba aplicada. Esta pasada de cierre añadió lo siguiente:

1. **Anomalía de indicadores en el resumen (hallazgo P1 en dispositivo).** La causa raíz se identificó en el código: la retícula (`flex:1, minWidth:'45%'`) residía en la `ThemedView` interna, mientras que el hijo del contenedor `flexWrap` era el `PressableScale` sin tamaño. El porcentaje se resolvía contra un ancestro de ancho circular, y Yoga lo resolvía de forma distinta a la web, lo que rompía las tarjetas. La corrección trasladó la retícula al contenedor externo (`kpiCelda` y `kpiCeldaDesktop` en `ResumenSeccion`).
2. **Ruta huérfana eliminada.** `/academico/historial` —historial médico— no tenía ningún punto de entrada en la aplicación. Se retiraron la pantalla, su hook, su sección y la función de API. El endpoint del BFF siguió existiendo y el contrato quedó intacto.
3. **Contraste y recortes.** La insignia de la campana de notificaciones pasó de 10 px a 12 px, con píldora de 19 px y un hallazgo de contraste aproximado de 2.1:1. `NoticiaCard` pasó de 2:1 a 3:2 y quedó como el único recorte de portada del sistema. Los componentes locales `Centrado` y `Centrada` de cuatro pantallas se unificaron en `EstadoCentrado` de `shared/ui`, ahora con `a11yLabel`.
4. **Migración de alias antiguos del tema.** Se migraron aproximadamente 190 ocurrencias: `colors.primary` → `brand.primary`; `grayDark` → `text.primary`; `background.base/elevated/sunken` → `bg.surface/brand.surfaceBlue/bg.sunken`, con un token nuevo; `text.tertiary` → `text.secondary`; y los alias numéricos de `spacing` (`one/two/three/four/six/eight` → `xs–xxl`). Los alias `half/five/twelve` se sustituyeron por los literales 2/20/64 porque no existía un token equivalente. La tipografía no se modificó: los alias `bodyLg` y `lineHeight` siguieron vigentes.
5. **Textos sin jerga interna.** «en esta cola» se sustituyó por «N comunicados», y «Bandeja», por «Notificaciones» en la etiqueta de accesibilidad y los mensajes de carga y error. `impeccable` quedó configurado en modo **code-first** (`.impeccable/config.json`).
6. **Trabajo pendiente fuera de alcance.** Modo oscuro, búsqueda en listados estudiantiles y acciones en lote en las colas.

La validación de esta pasada quedó registrada de la siguiente manera:

- **Raíz:** `typecheck`, `lint` y `test` satisfactorios (239).
- **Móvil:** `typecheck` y `lint` satisfactorios. En `test` se consignaron 284 pruebas y 6 fallas preexistentes en el `HEAD` del editor, diferenciadas de los cambios de esta pasada; el resto de las comprobaciones quedó registrado como satisfactorio.
- **Web:** exportación satisfactoria.
