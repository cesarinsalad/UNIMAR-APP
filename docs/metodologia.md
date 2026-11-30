# Metodología: RUP adaptado al proyecto UNIMAR Campus

> **Contexto académico:** tesis de Ingeniería de Sistemas de la Universidad de Margarita (UNIMAR).
>
> **Metodología declarada:** Proceso Unificado de Rational (RUP), adaptado a un contexto de tesis individual.
>
> **Decisión arquitectónica dentro de RUP:** desarrollo basado en componentes (CBSE/DSBC).
>
> **Disciplina interna de cada componente:** Clean Architecture.

## Línea base y alcance del documento

La línea base temporal del análisis es la rama `main` hasta el commit `dbe68d3`, con 117 commits realizados entre el 12 de agosto y el 20 de septiembre de 2026. Las cifras, los hashes, las métricas y los alcances descritos constituyen una instantánea de esa línea base; no se actualizan en este documento con los cambios posteriores del repositorio.

El documento explica cuatro aspectos: qué es RUP y cómo se adaptó; cómo encaja la arquitectura basada en componentes como práctica de RUP; la línea de tiempo reconstruida desde el historial de Git, con fases e iteraciones identificables; y la correspondencia entre las fases de RUP y los artefactos del repositorio.

## 1. Metodología declarada: RUP

RUP es un proceso de desarrollo de software **dirigido por casos de uso, centrado en la arquitectura e iterativo-incremental**. Se organiza en cuatro fases con duración y objetivos definidos (Jacobson, Booch y Rumbaugh, 1999; Kruchten, 2003):

| Fase | Propósito | Hito que la cierra |
|---|---|---|
| **Inicio** (*Inception*) | Definir el alcance y la visión; justificar el proyecto | Visión y alcance estabilizados |
| **Elaboración** (*Elaboration*) | Establecer la arquitectura del sistema con una base **ejecutable** y atacar los riesgos mayores | Arquitectura basal validada |
| **Construcción** (*Construction*) | Construir incrementalmente el producto sobre la arquitectura basal, iteración tras iteración | Beta del producto |
| **Transición** (*Transition*) | Realizar la verificación final, las correcciones, el despliegue y la transferencia | Producto en producción |

Dos rasgos son esenciales para este proyecto:

1. **Cada fase contiene disciplinas de todas las actividades**: requerimientos, diseño, implementación y pruebas. RUP no es un proceso en cascada; lo que cambia entre fases es el énfasis.
2. **Las iteraciones de Construcción se planifican sobre la arquitectura**. Cada iteración toma un conjunto de casos de uso y entrega incrementos verificables que se integran al sistema existente.

Entre las mejores prácticas recomendadas por RUP (Kruchten, 2003) figura explícitamente **«construir basándose en componentes»** (*develop components*): un sistema compuesto por módulos con interfaces bien definidas y reutilizables. Esta práctica es la puerta de entrada del paradigma CBSE/DSBC al proceso.

## 2. Adaptación de RUP al contexto de tesis

RUP se definió para equipos con roles especializados. Una tesis individual requiere una adaptación declarada y honesta:

| Elemento de RUP | Adaptación en este proyecto |
|---|---|
| Roles: analista, diseñador, implementador y verificador | Los cuatro roles los ejerce el mismo autor, secuencialmente, dentro de cada iteración |
| Iteraciones orientadas a entregas | Iteraciones orientadas a **componentes**, una por módulo de negocio, cada una con su miniciclo completo |
| Dirección por casos de uso | Los casos de uso del dominio se materializan **en un archivo por caso de uso** dentro de `application/`: 40 en total, distribuidos en identidad (2), comunicaciones (15), notificaciones (11), calendario (6) y académico (6) |
| Centrado en la arquitectura | `ARCHITECTURE.md` como documento rector desde el primer commit y **arquitectura basal ejecutable** en Elaboración |
| Pruebas por disciplina | Pruebas unitarias por caso de uso, integración de políticas RLS por repositorio y verificación E2E en Transición |
| Disciplinas de gestión | Gestión ligera: historial de Git como registro de configuración y documentación viva en `docs/` |

La adaptación no altera ni elimina ninguna fase canónica de RUP. Solo concentra los roles en una persona y orienta las iteraciones de Construcción por componentes, en lugar de por entregables parciales de producto.

## 3. El desarrollo basado en componentes como práctica de RUP

La arquitectura del proyecto adopta el paradigma **Component-Based Software Engineering** (Heineman y Councill, 2001), conocido internamente como DSBC.

En este trabajo metodológico, DSBC **no es la metodología de proceso, sino la decisión arquitectónica que materializa la práctica de RUP «construir basándose en componentes»**. Sus tres principios cuentan con evidencia verificable:

1. **Encapsulamiento.** Cada componente o módulo de negocio reside en `src/modules/<módulo>/`. Sus capas internas (`domain`, `application`, `infrastructure` y `http`) son invisibles para el exterior.
2. **Contratos por interfaces.** Hay 15 puertos declarados en los dominios (`ports.ts`) y un archivo `index.ts` por módulo como única puerta de entrada. Por ejemplo, `identidad/index.ts` publica 8 símbolos. Los contratos de intercambio se definen con esquemas Zod en la frontera HTTP, y la comunicación entre módulos se realiza mediante el bus de eventos (`shared/kernel/eventos.ts`).
3. **Independencia.** Cada componente se construye, verifica, despliega y sustituye por separado. Esto se apoya en la alternancia entre simulaciones e implementaciones reales mediante inyección de dependencias, las pruebas aisladas por componente y los proveedores de notificaciones push intercambiables por configuración.

La disciplina interna de cada componente corresponde a **Clean Architecture** (Martin, 2017). La regla de dependencia hace que las dependencias apunten hacia el dominio, lo que garantiza estructuralmente el cumplimiento de los contratos de los componentes: el proyecto no compila si se violan.

### Relación de los tres niveles

| Nivel | Qué aporta | Dónde se verifica |
|---|---|---|
| **RUP** (proceso) | Fases, iteraciones y énfasis de las disciplinas | Matriz de la sección 5 y línea de tiempo de la sección 4 |
| **CBSE/DSBC** (arquitectura) | Fronteras entre componentes, contratos y eventos | `src/modules/`, `index.ts` y puertos |
| **Clean Architecture** (disciplina interna) | Capas y regla de dependencia dentro de cada componente | Las cuatro subcarpetas idénticas por módulo |

## 4. Línea de tiempo del desarrollo según la evidencia de Git

La rama única `main` reunía 117 commits entre el 12 de agosto y el 20 de septiembre de 2026: 85 en agosto y 32 en septiembre. La distribución por fases se reconstruyó a partir de los umbrales temporales de los commits. Los hashes permiten auditar cada bloque mediante los comandos de la sección 7.

```mermaid
gantt
    title Línea de tiempo por fases RUP (rama main, 117 commits)
    dateFormat YYYY-MM-DD
    section Fases
    Inicio (visión y alcance)            :milestone, 2026-08-12, 0d
    Elaboración (kernel + identidad)     :e, 2026-08-13, 1d
    section Construcción
    C1 Comunicaciones (17)               :c1, 2026-08-14, 6d
    C2 Notificaciones (28)               :c2, 2026-08-19, 11d
    C3 Calendario (15)                   :c3, 2026-08-30, 1d
    C4 Académico + cierre BFF (15)       :c4, 2026-08-31, 1d
    C5a Móvil núcleo (6)                 :c5a, 2026-09-01, 1d
    C5b Móvil features (22)              :c5b, 2026-09-15, 2d
    section Transición
    E2E, compat. web y documentación     :t, 2026-09-16, 5d
```

Las iteraciones se solapan levemente: C2 inicia el mismo día en que cierra C1. Esto es habitual en RUP, donde varias disciplinas avanzan en paralelo y el énfasis cambia de un componente al siguiente.

### 4.1 Bloques y hashes de auditoría

La tabla resume las fechas y los rangos. El contenido verificable se desarrolla después para evitar celdas excesivamente densas, sin omitir los hashes ni la secuencia original.

| Bloque | Fecha | Commits (rango inclusivo) |
|---|---|---|
| **Inicio** | 2026-08-12 | 1 — `2ddf47e` |
| **Elaboración** | 2026-08-13 | 7 — `2ddf47e..cfa10fd` |
| **C1 — Comunicaciones** | 08-14 → 08-19 | 17 — `2201037^..a76175d` |
| **C2 — Notificaciones** | 08-19 → 08-29 | 28 — `5bd1245^..725a0fb` |
| **C3 — Calendario** | 2026-08-30 | 15 — `162f038^..ccff0c7` |
| **C4 — Académico + cierre del BFF** | 2026-08-31 | 15 — `aabd49a^..15c78f4` |
| *Soporte a la siguiente iteración* | 08-31 23:18 → 09-01 00:11 | 4 — `660f2af`, `66a11ea`, `79d3da9`, `9bcbac2` |
| **C5a — Móvil: núcleo** | 2026-09-01 | 6 — `d911998^..2b2e168` |
| **C5b — Móvil: funcionalidades** | 09-15 → 09-16 | 22 — `e1edef8^..04ac82d` |
| **Transición** | 09-16 → 09-20 | 2 — `eabde27`, `dbe68d3` |

#### Contenido verificable de cada bloque

- **Inicio.** `.gitignore` y `ARCHITECTURE.md` establecieron el alcance del BFF, la pila tecnológica, las decisiones de seguridad (RBAC+ABAC) y la visión de componentes. La arquitectura quedó definida **antes** de todo código de negocio.

- **Elaboración.** Comprendió la configuración inicial y la CLI de Supabase (`96ea0e3`, `450b4f4`), además del *shared kernel* ejecutable —`unitOfWork` con claims, JWT y bus de errores— en `fcdbf55`. El **primer componente vertical completo** fue identidad, con puertos, simulación y login en `a012cc0`; después se incorporaron Express (`be44950`), las pruebas unitarias y de RLS (`24aabc8`) y la documentación (`cfa10fd`). La arquitectura basal quedó validada mediante un caso de extremo a extremo.

- **C1 — Comunicaciones.** La secuencia comenzó con la migración de base de datos (`2201037`), el dominio y los puertos (`6d13577`), y los **15 casos de uso** (`c02cfd1`). Continuó con los repositorios Postgres y Supabase Storage (`aefb370`, `c2941c5`), los esquemas y las rutas (`dbbd068`, `8101c93`), y el registro en la raíz de composición (`420a1bc`). El bloque cerró con las pruebas de casos de uso y RLS (`e694545..e1d760b`) y la documentación (`a76175d`).

- **C2 — Notificaciones.** Comprendió la base de datos (`5bd1245`) y la API, el dominio y los repositorios (`25ccf3a..e6c8d05`). Después se incorporaron el **bus de eventos** (`83ec035`), los hooks de Comunicaciones dentro de transacciones (`3775108`), la distribución por aprobación o rechazo (`e32653e`) y las notificaciones push con Expo o simulación (`15c1556`). El cierre incluyó pruebas unitarias y de RLS (`7c86ed8..c8d17c2`) y la **verificación E2E documentada** (`725a0fb`). Así, la notificación quedó integrada y verificada como servicio.

- **C3 — Calendario.** Completó el ciclo en un día: migración, dominio, casos de uso, HTTP y RLS entre las 17:14 y las 18:43. También incluyó correcciones de frontera para mantener contenido el módulo, mediante una reexportación desde el *shared kernel* y sin importar módulos externos (`f8b4fb7..ccff0c7`).

- **C4 — Académico + cierre del BFF.** La secuencia abarcó la caché LRU para la API de UNIMAR (`aabd49a`), los puertos y DTO (`f555794`), y la simulación, las rutas, los casos de uso y la API pública (`4fd7790..741f6ed`). A continuación se añadieron la clave de API para comunicación entre sistemas y la distribución de notas (`be8eb7a..caf2f1a`), la integración final (`db7ddc2`), las pruebas de sistema y RLS (`cb5d522`) y la actualización de `ARCHITECTURE.md` (`15c78f4`). Representó el **cierre arquitectónico del backend** y la fase beta del BFF.

- **Soporte a la siguiente iteración.** Produjo `docs/onboarding-frontend.md` con el contrato de API para el cliente, la guía de diseño `STYLE.md` y la reorganización de `ARCHITECTURE.md`. Estos **artefactos de traspaso del BFF a la iteración móvil** corresponden, en RUP, al traspaso entre iteraciones.

- **C5a — Móvil: núcleo.** Incluyó el esqueleto de Expo, el flujo de autenticación, los clientes HTTP y las notificaciones push (`d911998`), además del registro de dispositivos en el backend (`c10c629..2b2e168`). El móvil **reutilizó los contratos ya publicados por el BFF**, sin reescribir las reglas.

- **C5b — Móvil: funcionalidades.** Añadió la bandeja, los comunicados —incluidos Markdown, adjuntos y estadísticas—, el calendario, el módulo académico y el historial médico restringido. Hubo un commit por funcionalidad (`2282180..f9efa9c`), con iteraciones contra el contrato de intercambio real y correcciones de contratos (`e1edef8`, `c4df357`).

- **Transición.** Comprendió la compatibilidad web del móvil (`04ac82d`, última corrección de compilación), la guía operativa para dispositivo físico con WSL2 (`eabde27`) y `AGENTS.md` como transferencia del conocimiento del repositorio (`dbe68d3`).

La suma por fase es: Inicio, 1; Elaboración, 7; Construcción, 107 (5 iteraciones + 4 de soporte); y Transición, 2. El resultado es **117 commits** en total, con `dbe68d3` como línea base.

### 4.2 Patrón iterativo dentro de cada componente

Cada iteración de Construcción repite el mismo miniciclo, visible en las fechas y en el orden de los mensajes de commit. Este corresponde al ciclo de disciplinas de RUP aplicado al componente:

```text
diseño/construcción BD → dominio+puertos → casos de uso → infraestructura
→ contratos HTTP (Zod+rutas) → composición en el BFF → pruebas (unit+RLS)
→ documentación estable
```

Un ejemplo auditable es C1 (Comunicaciones, 14–19 de agosto), que ejecuta este patrón en 17 commits, como se detalla en la sección 4.1. El mismo patrón reaparece en C2, C3, C4 y C5. Su consistencia evidencia que el proceso se aplicó sistemáticamente y no de forma puntual.

### 4.3 Indicadores del período

| Métrica | Valor |
|---|---|
| Commits totales / rama | 117 / `main` (línea base `dbe68d3`) |
| Commits en Construcción | 107 (91 %), acordes con el énfasis de RUP |
| Componentes entregados en Construcción | 5 de backend y 2 iteraciones de móvil |
| Casos de uso materializados | 40, con un archivo por caso de uso en `application/` |
| Puertos de dominio (contratos) | 15 interfaces `I*` |
| Archivos de prueba | 16 en módulos y 5 en `shared/`, entre pruebas unitarias e integración RLS |

## 5. Matriz de correspondencia entre fases de RUP y artefactos

| Fase de RUP | Actividades aplicadas | Artefacto verificable (hash) |
|---|---|---|
| **Inicio** | Caso de negocio; alcance (BFF + móvil); riesgos (API de UNIMAR inexistente); pila tecnológica | `ARCHITECTURE.md` en `2ddf47e` |
| **Elaboración** | Casos de uso de nivel sistema; arquitectura basal con kernel compartido, seguridad y primer componente de identidad; validación del patrón de extremo a extremo | `fcdbf55` (kernel), `a012cc0` (identidad), `24aabc8` (pruebas) |
| **Construcción** | 7 iteraciones, una o dos por módulo; cada una deja el sistema integrable; un archivo por caso de uso; DIP para alternar simulaciones e implementaciones reales | `2201037^..15c78f4` (BFF), `d911998^..04ac82d` (móvil) |
| **Transición** | Verificación E2E, corrección multiplataforma (web), documentación de despliegue y transferencia | `725a0fb`, `04ac82d`, `eabde27`, `dbe68d3` |

## 6. Ciclo de RUP siguiente previsto en la línea base

El cierre temporal de las iteraciones no cierra el proceso, porque RUP se repite por ciclos. En la línea base analizada, el ciclo `v2` ya tenía un alcance abierto, organizado sobre la misma estructura de fases:

| Fase de `v2` | Alcance previsto | Mecanismo preparado |
|---|---|---|
| **Elaboración (`v2`)** | Sustituir la simulación por la API real de UNIMAR | El contrato `IUniversityAuthService` y el flujo mediante DIP ya permitían cambiar la implementación sin modificar el dominio ni el cliente |
| **Construcción (`v2`)** | Publicar notificaciones push reales con una compilación de desarrollo de EAS; incorporar iteraciones nuevas de módulos si la universidad añadía servicios | `PUSH_PROVIDER=expo` ya estaba soportado; un módulo nuevo equivalía a una carpeta nueva en `modules/`, sin tocar las demás |
| **Transición (`v2`)** | Desplegar el BFF y la aplicación con una compilación de producción | Ya existía documentación operativa en `docs/guia-expo-go.md` y `docs/e2e-notificaciones.md` |

## 7. Procedimiento de auditoría y transparencia metodológica

Los comandos siguientes, conservados como parte del registro histórico, reproducen los datos citados cuando se ejecutan dentro del repositorio:

```bash
# Línea de tiempo completa con hashes y fechas
git log --reverse --date=format:'%Y-%m-%d %H:%M' --pretty='format:%h|%ad|%s'

# Conteo de commits por bloque (rango inclusivo = A^..B)
git rev-list --count 2ddf47e..cfa10fd     # Elaboración          = 7
git rev-list --count 2201037^..a76175d    # C1 Comunicaciones     = 17
git rev-list --count 5bd1245^..725a0fb    # C2 Notificaciones     = 28
git rev-list --count 162f038^..ccff0c7    # C3 Calendario         = 15
git rev-list --count aabd49a^..15c78f4    # C4 Académico          = 15
git rev-list --count d911998^..2b2e168    # C5a Móvil núcleo      = 6
git rev-list --count e1edef8^..04ac82d    # C5b Móvil features    = 22

# Conteos de la fase de desarrollo verificables en el código
find src/modules/*/application -name '*.ts' ! -name '*.test.ts' | wc -l  #   = 40
grep -rh "interface I" src/modules/*/domain src/shared/kernel | wc -l     #  = 15
find src -name '*.test.ts' | wc -l                                        #  = 21
```

## 8. Nota de honestidad metodológica para el jurado

- RUP **es** el marco del proceso. Las fases de este trabajo son canónicas y sus adaptaciones —roles unipersonales e iteración por componente— se declaran en la sección 2, no se ocultan.
- «DSBC» es la denominación local de la práctica arquitectónica del paradigma CBSE. En esta tesis se presenta como **decisión de diseño dentro de la mejor práctica de RUP «desarrollar componentes»**, con Clean Architecture como disciplina interna de implementación de cada componente. La evaluación metodológica se realiza contra las fases y los artefactos de RUP descritos en las secciones 4 a 7.
- Todas las referencias citadas pertenecen a la bibliografía académica estándar. Los datos de la sección 4 provienen del repositorio y pueden replicarse con los comandos de la sección 7, dentro de la línea base indicada.

## Referencias bibliográficas

1. Jacobson, I., Booch, G. y Rumbaugh, J. (1999). *The Unified Software Development Process*. Addison-Wesley.

2. Kruchten, P. (2003). *The Rational Unified Process: An Introduction* (3.ª ed.). Addison-Wesley.

3. Heineman, G. T. y Councill, W. T. (2001). *Component-Based Software Engineering: Putting the Pieces Together*. Addison-Wesley.

4. Szyperski, C. (1998). *Component Software: Beyond Object-Oriented Programming*. Addison-Wesley.

5. Martin, R. C. (2017). *Clean Architecture: A Craftsman's Guide to Software Structure and Design*. Prentice Hall.

6. Sommerville, I. (2011). *Ingeniería de software* (9.ª ed.). Pearson. Capítulo sobre CBSE y arquitecturas por componentes.
