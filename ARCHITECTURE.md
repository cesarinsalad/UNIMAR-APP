# Arquitectura — Backend UNIMAR Campus

> Tesis de Ingeniería de Sistemas — Universidad de Margarita (UNIMAR)
> Metodología: **Desarrollo de Software Basado en Componentes (DSBC)**
> Principios: **Clean Architecture** (Regla de Dependencia, Dependencias Acíclicas)

## 1. Contexto y alcance

Aplicación móvil para la gestión de servicios y comunicación de UNIMAR. Este
repositorio cubre el **backend** (BFF); el cliente móvil (React Native) se
desarrolla en una fase posterior. Los datos académicos pesados (perfil,
historial médico, pénsum) **no se persisten localmente**: se consumen desde la
API institucional a través del BFF.

## 2. Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Lenguaje | TypeScript |
| Servidor (BFF) | Node.js + Express |
| Base de datos | Supabase (PostgreSQL) |
| Validación | Zod |
| API | REST |
| Pruebas | Vitest (unitarias + integración de políticas RLS) |
| Entorno local | Supabase CLI (Docker) con migraciones SQL versionadas |

## 3. Decisiones arquitectónicas (registro)

### 3.1 Acceso a datos
- **Solo BFF**: la app móvil nunca se conecta directamente a Supabase. Express
  es el único punto de cumplimiento de seguridad (RBAC), y RLS actúa como
  segunda barrera (ABAC).

### 3.2 Autenticación e identidad
- El BFF valida las credenciales institucionales contra la **API de UNIMAR** y
  mintea un **JWT propio** con claims: `sub` (id_usuario), `rol`, `decanato_id`.
- Se define el puerto de dominio **`IUniversityAuthService`**:
  - `MockUniversityAuthService` (actual): usuarios hardcoded + latencia simulada.
  - `ApiUniversityAuthService` (futuro): cuando UNIMAR entregue los endpoints.
  - El swap se hace por inyección de dependencias sin tocar el dominio (DIP).

### 3.3 Modelo de seguridad híbrido RBAC + ABAC
- **RBAC** (en BFF): un rol por usuario, catálogo `roles` extensible. La
  escalera editorial es `ADMIN > COMUNICADOR > lectores`, donde `ADMIN` es la
  **Dirección de Comunicación** (aprueba/rechaza/publica) y los lectores son
  `ESTUDIANTE`, `PROFESOR` y `PERSONAL`. `ADMIN_SISTEMA` es un rol ortogonal:
  administra usuarios, roles y adscripción decanal vía `/api/v1/admin` (con
  protección anti-autodegradación y preservación de al menos un `ADMIN_SISTEMA`
  activo) y **no hereda** permisos editoriales. El rol se deriva siempre del
  JWT, nunca del cliente. Los roles no-estudiante se pre-aprovisionan por seed
  o desde `/admin`; el login nunca sobrescribe el rol ni el `decanato_id` de los
  roles no-estudiante.
- **ABAC** (en PostgreSQL con RLS): segmentación por decanato.
  - Lectura: todo COMUNICADO vigente es legible por la comunidad; sus
    audiencias solo determinan notificación/destacado. Los AVISOS DE DECANATO
    son la excepción: solo los lee el estudiantado del decanato emisor.
    Los eventos conservan lectura por audiencia o global.
  - Escritura: el COMUNICADOR solo publica a **su** decanato; el ADMIN, a cualquiera.
    El aviso solo lo emite y publica el COMUNICADOR de ese decanato.
- **RLS real vía BFF**: conexión con rol de DB dedicado **sin bypass de RLS**.
  Cada request abre una transacción y ejecuta
  `set_config('request.jwt.claims', '<claims>', true)`; las políticas leen los
  claims con `current_setting()`. Esto se encapsula en un **unit-of-work** de
  infraestructura, invisible para el dominio. Regla de disciplina: ningún
  repositorio consulta fuera de la transacción con claims.

### 3.4 Datos académicos (proxy defensivo)
- Sin persistencia local. DTO con **unión discriminada** Zod sobre `es_actual`:
  - `true` → vista detallada (cortes, profesor, aula).
  - `false` → vista resumida histórica (nota_final, periodo, estado).
- **Caché LRU en memoria** con TTL de 10–15 min + **stale-if-error**: si la API
  de UNIMAR cae, se sirve la última copia con bandera `stale: true`.
- **Resolución UUID ↔ cédula** vía puertos del shared kernel
  (`ICedulaResolver`, `IUsuarioIdResolver`): Académico nunca hace `tx.query`
  directo contra `usuarios`. Implementación en `PostgresUsuarioRepository`.
- **Historial médico**: solo el propio estudiante puede consultarlo. Ni el
  ADMIN del sistema tiene acceso (decisión de privacidad explícita).
- **Endpoint de sistema `POST /sistema/notas`**: protegido por API Key
  (`SISTEMA_API_KEY`, no JWT). Simula la publicación de notas por un
  profesor. Al ejecutarse, emite `NOTA_PUBLICADA` y Notificaciones hace
  fan-out al estudiante.

### 3.5 Notificaciones
- Tabla `notificaciones` (bandeja in-app por usuario), separada de
  `comunicados` (difusión). Los mensajes "directos" son notificaciones, no
  comunicados.
- Puerto **`INotificacionService`** → implementación inicial **Expo Push API**
  (reversible según el stack móvil final).
- `dispositivos` (1:N) corrige el `push_token` 1:1: multi-dispositivo real.

## 4. Esquema relacional

```
roles(id, nombre)
decanatos(id, nombre)
carreras(id, decanato_id → decanatos, nombre UNIQUE)
pensums(id, carrera_id → carreras, codigo, nombre, UNIQUE(carrera_id, codigo))
usuarios(id, cedula UNIQUE, nombre, email, rol_id → roles, decanato_id → decanatos,
         carrera_id → carreras, pensum_id → pensums, trimestre int,
         es_egresado bool, preferencias jsonb, created_at)
usuario_perfiles(id, usuario_id → usuarios, rol_id → roles, decanato_id,
                 carrera_id, pensum_id, trimestre, es_egresado, es_principal)
dispositivos(id, usuario_id → usuarios, push_token UNIQUE, plataforma,
             registrado_at, ultimo_uso_at)

comunicados(id, titulo, cuerpo, autor_id → usuarios,
            tipo CHECK (COMUNICADO|AVISO_DECANATO),
            decanato_emisor_id → decanatos,               -- NOT NULL solo en avisos
            estado CHECK (BORRADOR|PENDIENTE|PUBLICADO|ARCHIVADO),
            publicado_at, programado_para, expira_at, created_at, updated_at)
comunicado_audiencias(comunicado_id, decanato_id)          -- solo COMUNICADO; 0 filas = GLOBAL
comunicado_audiencia_carreras(comunicado_id, carrera_id)   -- opcional; refina por carreras (COMUNICADO y AVISO_DECANATO)
comunicado_audiencia_pensums(comunicado_id, pensum_id)     -- opcional; refina por plan de estudios (COMUNICADO y AVISO_DECANATO)
comunicado_audiencia_trimestres(comunicado_id, trimestre)  -- opcional; '1'..'12' o 'EGRESADO' (COMUNICADO y AVISO_DECANATO)
comunicado_adjuntos(id, comunicado_id, storage_path, nombre, mime_type)
comunicado_lecturas(comunicado_id, usuario_id, leido_at)   -- PK compuesta
comunicado_interes(comunicado_id, usuario_id, created_at)  -- PK compuesta; confirmación positiva opcional

eventos(id, titulo, descripcion,
        tipo CHECK (OFICIAL|PERSONAL),
        usuario_id uuid REFERENCES usuarios(id),           -- siempre NOT NULL: propietario/creador
        inicio_at timestamptz, fin_at timestamptz,
        dia_completo bool, created_at)
evento_audiencias(evento_id, decanato_id)                  -- mismo patrón de audiencias
evento_recordatorios_enviados(evento_id, hito, usuario_id, enviado_at)
                                                          -- idempotencia por hito del job de recordatorios (solo sistema)

notificaciones(id, usuario_id → usuarios, tipo, titulo, cuerpo,
               referencia_id, leida bool, created_at)
cuota_recordatorios_enviados(usuario_id → usuarios, periodo, enviado_at)
                                                          -- idempotencia mensual del recordatorio de cuotas (solo sistema)
```

Notas de modelado:
- **Audiencias normalizadas** con tablas pivote (sin arrays): integridad
  referencial, RLS indexable vía `EXISTS`, catálogos editables sin migrar datos.
- Un solo mecanismo de audiencias por decanato reutilizado por comunicados y
  eventos (candidato a *shared kernel* DSBC). La excepción es `AVISO_DECANATO`:
  su emisor es la fuente única de decanato en lectura y fan-out y no escribe
  `comunicado_audiencias`, para que nunca pueda degradar a GLOBAL. `eventos`
  conserva segmentación únicamente por decanato (`evento_audiencias`).
- **Segmentación por decanato con filtros opcionales de carrera, pensum y
  trimestre/egresados** (`Decanato → Carreras → Pensum → Trimestre`). El
  pensum es un filtro independiente: un plan identifica su carrera, así que
  puede seleccionarse sin elegir carrera; si se eligen ambos, cada plan debe
  pertenecer a una de las carreras seleccionadas. Los triggers
  `comunicado_audiencia_carreras_validar_decanato` y
  `comunicado_audiencia_pensums_validar` exigen coherencia con el decanato
  emisor (avisos) o con los decanatos de la audiencia (comunicados). En
  comunicados multi-decanato, un filtro de carrera/pensum declarado solo
  restringe a los usuarios del decanato al que pertenece ese catálogo; los
  demás decanatos pasan completos.
- **`comunicados.tipo`** es independiente de `categoria`: `DECANATOS` sigue
  siendo una temática editorial, no un control de acceso. Tipo y emisor son
  inmutables después de crear la publicación.
- Sin recurrencia en eventos (decisión de alcance v1, documentada).
- Adjuntos en **Supabase Storage**; el BFF genera URLs firmadas (coherente con
  "Solo BFF").

## 5. Políticas RLS clave (en migraciones SQL versionadas)

- `comunicados SELECT`: un `COMUNICADO` vigente lo lee toda la comunidad
  (sus audiencias de decanato/carrera/pensum/trimestre solo afectan
  notificación, carrusel destacado y alcance). Un `AVISO_DECANATO` solo lo lee
  el rol `ESTUDIANTE` cuyo `decanato_id` coincide con `decanato_emisor_id` y
  cumple los filtros opcionales de `comunicado_audiencia_carreras`,
  `comunicado_audiencia_pensums` y `comunicado_audiencia_trimestres`
  (`'EGRESADO'` si `es_egresado = true`, o `trimestre::text`).
  COMUNICADOR/ADMIN ven sus propios en cualquier estado y ADMIN conserva acceso
  de supervisión; el feed del ADMIN excluye avisos, que solo aparecen en
  `gestion=true`. Los eliminados lógicamente (`deleted_at`) no los ve el
  público; autor/ADMIN conservan acceso directo y el repositorio filtra
  `deleted_at IS NULL` en toda la app. Restaurar es SQL manual con `postgres`.
- `comunicados INSERT/UPDATE`: COMUNICADOR solo si audiencia ⊆ su decanato;
  ADMIN sin restricción. Un AVISO solo lo inserta un COMUNICADOR con
  `decanato_emisor_id = decanato_id` del JWT, y no puede cambiar tipo/emisor.
  `ADMIN_SISTEMA` queda fuera de la escritura editorial. `UPDATE` exige
  `deleted_at IS NULL` (un eliminado no se edita ni se "resucita" vía
  `app_bff`).
- `comunicados DELETE`: no existe (borrado físico prohibido). El retiro total
  es el soft delete (`deleted_at`, autor/ADMIN, cualquier estado).
- `eventos SELECT`: ADMIN ve todo MENOS el PERSONAL de otros (los PERSONAL
  son exclusivos del dueño — decisión de privacidad, mismo régimen que el
  historial médico; el dueño los lee sea cual sea su rol). OFICIAL: GLOBAL o
  decanato del claim ∈ audiencias; INSTITUCIONAL/FERIADO universales.
- `eventos INSERT`: OFICIAL solo ADMIN o COMUNICADOR (audiencia ⊆ su decanato
  enforced por la política de `evento_audiencias`). PERSONAL: cualquier rol
  conocido con `usuario_id = claim.sub`. Las políticas usan
  `public.rol_editorial()` / `public.rol_conocido()` para no repetir listas de
  roles; `ADMIN_SISTEMA` tiene rango editorial -1 (fail-closed).
- `alcance_comunicados()`: en comunicados normales la audiencia objetivo cuenta
  `ESTUDIANTE`, `PROFESOR` y `PERSONAL` (`PERSONAL` solo en globales por su
  `decanato_id` NULL); en avisos cuenta únicamente estudiantes del emisor. En
  ambos tipos aplica además la intersección opcional de
  `comunicado_audiencia_carreras` y `comunicado_audiencia_trimestres`. El
  COMUNICADOR solo ve agregados de su decanato/globales/autores propios; el
  ADMIN ve la consola global.
- `eventos UPDATE/DELETE`: PERSONAL solo el dueño; OFICIAL solo ADMIN o el
  COMUNICADOR que lo creó.
- `evento_audiencias INSERT`: ADMIN sin límite; COMUNICADOR solo su decanato.
- `evento_recordatorios_enviados`: solo en modo sistema (sin claims).
- `cuota_recordatorios_enviados`: solo en modo sistema (sin claims).
- `notificaciones`, `comunicado_lecturas`, `comunicado_interes`,
  `dispositivos`: solo filas propias.
- `usuarios`, `roles` y `carreras`: `SELECT` habilitado para `app_bff` (JOINs
  de autor, catálogos, resolución de cédula, jobs y consola de `ADMIN_SISTEMA`);
  `INSERT` en `usuarios` solo en modo sistema o `ADMIN_SISTEMA`; `UPDATE` en
  `usuarios` permitido a modo sistema, `ADMIN_SISTEMA` o el propio usuario
  (para sus `preferencias`), resguardado por el trigger
  `proteger_campos_admin_usuario()` (protege `rol_id`, `decanato_id`,
  `carrera_id`, `trimestre`, `es_egresado`, `cedula`, `nombre`, `email`)
  que bloquea cambios de rol/decanato/identidad por otros roles y prohíbe la
  autodegradación de `ADMIN_SISTEMA`; `DELETE` en `usuarios` y escrituras en
  `roles` restringidos a modo sistema.
- **`dispositivos` — excepción controlada de elevación:** la reasignación de un
  `push_token` al usuario activo (caso "mismo dispositivo físico, nuevo login")
  se hace exclusivamente vía la función `public.reasignar_dispositivo`
  (`SECURITY DEFINER`, ejecutada por `RegistrarDispositivo` bajo `uow.runAs`).
  La función valida que `request.jwt.claims` esté activo y que el
  `p_usuario_id` coincida con `claims.sub` antes de hacer el UPSERT. Las
  políticas RLS de `dispositivos` (`propios_insert/update/delete` +
  `select_sistema`) no se relajan; este RPC es el único camino de elevación y
  solo el rol `app_bff` tiene `EXECUTE` (PUBLIC revocado).

## 6. Estructura del monolito modular (DSBC)

```
src/
  modules/
    identidad/        domain | application | infrastructure
                      (auth, usuarios, roles, JWT, IUniversityAuthService + Mock)
    comunicaciones/   (comunicados, audiencias, adjuntos, lecturas)
    notificaciones/   (bandeja, INotificacionService, ExpoPush, fan-out)
    calendario/       (eventos, audiencias, job de recordatorios)
    academico/        (proxy API UNIMAR, caché LRU, DTO Zod discriminado)
  shared/             kernel: audiencias, unit-of-work (set_config),
                      middlewares RBAC, manejo de errores
supabase/
  migrations/         esquema + políticas RLS + seeds (versionados)
```

- Fronteras entre módulos forzadas por lint (sin imports cruzados internos;
  solo vía el `index` público de cada módulo).
- Dependencias acíclicas: los módulos dependen de `shared`, nunca entre sí
  directamente (la comunicación entre componentes ocurre por puertos/eventos).

## 7. Estrategia de pruebas

- **Unitarias** (Vitest): casos de uso con puertos mockeados.
- **Integración de RLS**: scripts contra el Supabase local que actúan como
  distintos roles/decanatos y verifican visibilidad/escritura. Son la evidencia
  ejecutable del modelo ABAC.

## 8. Roadmap de etapas (backend)

1. **Identidad y Seguridad** — esquema base, mock auth, JWT, RBAC,
   unit-of-work `set_config`, RLS base.
2. **Comunicaciones** — CRUD + audiencias + adjuntos + lecturas + ABAC.
3. **Notificaciones** — bandeja + puerto push + Expo + fan-out al publicar.
4. **Calendario** — eventos oficiales y personales, audiencias, fan-out al
   crear un evento oficial, job de recordatorios en background.
5. **Académico** — proxy contra la API de UNIMAR con caché LRU y DTO
   discriminado; endpoint de sistema para publicación de notas con
   notificación al estudiante (API Key, sin JWT).

## 9. Pendientes externos

- Confirmar con UNIMAR si su API expone endpoint de autenticación
  (activa el swap a `ApiUniversityAuthService`).
- Verificar Docker disponible para el stack local de Supabase.
- Definir stack del cliente móvil (afina la implementación de push).
