# Onboarding — Frontend móvil de UNIMAR Campus

> Documento de "handoff" para un chat o persona que vaya a desarrollar el
> **cliente móvil (React Native + Expo)** sobre el backend ya terminado.
> Léelo completo antes de tocar código: resume el estado del backend, el
> contrato de API, las convenciones y los conceptos de dominio que el
> cliente debe respetar.
>
> Última actualización: 2026-08-31. Backend en estado **completado**
> (Paso 5 — Académico incluido).

---

## 1. Qué es UNIMAR Campus y cómo está el backend

UNIMAR Campus es una aplicación móvil para la **Universidad de Margarita
(UNIMAR)**: comunicación institucional (comunicados, eventos, notificaciones)
y servicios académicos (materias, notas, pénsum). Proyecto de Tesis de
Ingeniería de Sistemas.

El repositorio actual contiene el **backend (BFF)** — *Backend For Frontend*:
un servicio Express en TypeScript que es el **único punto de acceso** del
cliente móvil. La app **nunca** se conecta directamente a Supabase/PostgreSQL;
toda consulta pasa por el BFF, que aplica seguridad y traduce datos.

Arquitectura: **Clean Architecture** + **DSBC** (módulos independientes que se
comunican por el *shared kernel* y un bus de eventos). Modelo de seguridad
híbrido **RBAC** (roles en servidor) + **ABAC** (RLS en la base de datos).

### Módulos del backend (todos completados)

| Módulo | Carpeta | Responsabilidad |
|--------|---------|-----------------|
| Identidad | `src/modules/identidad/` | Login institucional, JWT, roles |
| Comunicaciones | `src/modules/comunicaciones/` | Comunicados, audiencias, adjuntos, lecturas |
| Notificaciones | `src/modules/notificaciones/` | Bandeja in-app, dispositivos, push, fan-out |
| Calendario | `src/modules/calendario/` | Eventos oficiales/personales, recordatorios |
| Académico | `src/modules/academico/` | Perfil, materias, pénsum, historial médico (proxy) |

### Roadmap del backend: completo
- ✅ Paso 1: Identidad y Seguridad
- ✅ Paso 2: Comunicaciones
- ✅ Paso 3: Notificaciones
- ✅ Paso 4: Calendario
- ✅ Paso 5: Académico
- Estado de verificación: **235 tests pasando** (`npm test` + `npm run test:db`), `typecheck` y `lint` limpios.

---

## 2. Cómo correr el backend local

Requisitos: Node ≥ 20, Docker (Supabase local), Supabase CLI.

```bash
# 1. Levantar el stack de Supabase (PostgreSQL + Storage + Auth local)
npx supabase start

# 2. Aplicar migraciones (crea esquema + políticas RLS)
npx supabase migration up

# 3. Arrancar el BFF (lee .env)
npm run dev          # http://localhost:3000
```

Comandos de verificación:

```bash
npm run typecheck    # tipos de TypeScript
npm run lint         # eslint
npm test             # tests unitarios (sin DB)
npm run test:db      # tests de integración RLS (requiere Supabase arriba)
```

> **Nota operativa:** si se ejecuta `npx supabase db reset`, el GRANT manual
> `GRANT USAGE ON SCHEMA auth TO app_bff` se pierde. Re-aplicarlo como
> `supabase_admin` antes de `npm run test:db` (documentado en
> `docs/e2e-notificaciones.md`).

### Variables de entorno (`/.env`, ver `.env.example`)
- `DATABASE_URL` — conexión como rol `app_bff` (sin bypass de RLS).
- `JWT_SECRET`, `JWT_EXPIRES_IN` — firma del token propio del BFF.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — Storage (URLs firmadas).
- `PUSH_PROVIDER` — `mock` (sin red) o `expo` (push real).
- `SISTEMA_API_KEY` — API Key para endpoints de sistema.
- `UNIMAR_API_URL`, `UNIMAR_API_KEY` — vacío = se usa el mock académico.

---

## 3. Contrato de API completo

Base URL: `http://localhost:3000/api/v1`.

**Autenticación:**
- Todas las rutas de negocio usan **`Authorization: Bearer <JWT>`** (obtenido en login).
- El endpoint de sistema usa **`X-API-Key: <SISTEMA_API_KEY>`** (no JWT).

**Envoltorio de respuesta:**
- Éxito: `{ "data": <payload> }`
- Error: `{ "error": { "code": "SNAKE_CASE", "message": "..." } }`
- Listados de comunicados/eventos: el payload es una **página**
  `{ items: [...], total: <number> }` (total = count filtrado bajo RLS,
  fin de paginación exacto). El resto de listados (notificaciones, etc.)
  siguen entregando el arreglo plano bajo `data`.

**Convención:** el JSON se envía y recibe en **`snake_case`** (p. ej.
`decanato_ids`, `programado_para`, `mime_type`).

---

### 3.1 Identidad

#### `POST /auth/login` — iniciar sesión
```jsonc
// request
{ "email": "ana.admin@unimar.edu.ve", "password": "unimar123" }
// response 200
{
  "data": {
    "token": "<JWT>",
    "usuario": {
      "id": "<uuid>",
      "cedula": "V-20123456",
      "nombre": "Ana Administradora",
      "rol": "ADMIN",
      "decanato_id": null,
      "carrera_id": null,
      "pensum_id": null,
      "trimestre": null,
      "es_egresado": false
    }
  }
}
```
El JWT expira en 8h (configurable). El móvil debe persistirlo (AsyncStorage) y
enviarlo en el header `Authorization` de los demás requests.

**Usuarios mock** (hasta que UNIMAR entregue API real):

| Usuario | Correo | Rol | Decanato | Carrera / Trimestre |
|---------|--------|-----|----------|---------------------|
| Ana | ana.admin@unimar.edu.ve | ADMIN (Dirección de Comunicación) | null | null |
| Bruno | bruno.otra@unimar.edu.ve | ESTUDIANTE | 3 | 8 (Administración), Trim. 6 |
| Flavio | flavio.rosales@unimar.edu.ve | COMUNICADOR | 5 | null |
| César | cgarcia.5516@unimar.edu.ve | ESTUDIANTE | 5 | 10 (Ing. Sistemas), Trim. 12 |
| Elena | elena.egresada@unimar.edu.ve | ESTUDIANTE | 5 | 10 (Ing. Sistemas), Egresada |
| María | maria.docente@unimar.edu.ve | PROFESOR | 5 | null |
| Luis | luis.personal@unimar.edu.ve | PERSONAL | null | null |
| Sofía | sofia.sistema@unimar.edu.ve | ADMIN_SISTEMA | null | null |

(Todas las contraseñas: `unimar123`)

> `ADMIN` en este contrato significa **Dirección de Comunicación**.
> `ADMIN_SISTEMA` no accede a la consola editorial ni a sus endpoints; opera
> su consola propia `/admin` sobre `/api/v1/admin`.

#### Catálogos académicos
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| GET | `/carreras?decanato_id=` | todos | Lista el catálogo oficial de carreras (`[{ id, nombre, decanatoId }]`); opcionalmente filtra por `decanato_id`. |
| GET | `/pensums?carrera_id=` | todos | Lista el catálogo oficial de pensums (`[{ id, carreraId, codigo, nombre }]`); opcionalmente filtra por `carrera_id`. Es el catálogo de segmentación, distinto de `/academico/pensum` (contenido curricular). |

#### Preferencias de usuario
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| GET | `/preferencias` | todos | Devuelve `{ recordatorioCuotas: boolean }` del usuario autenticado. |
| PATCH | `/preferencias` | ESTUDIANTE | Body: `{ recordatorio_cuotas: boolean }`. Actualiza la preferencia y devuelve `{ recordatorioCuotas: boolean }`. |

#### Administración de usuarios y roles (`ADMIN_SISTEMA`)
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| GET | `/admin/usuarios?q=&rol=&decanato_id=&limit=&offset=` | `ADMIN_SISTEMA` | Lista y filtra usuarios por nombre/cédula/correo (`q`), `rol` y `decanato_id`. Devuelve `{ items, total }` en camelCase (`id`, `cedula`, `nombre`, `email`, `rol`, `decanatoId`, `decanatoNombre`, `createdAt`). |
| GET | `/admin/roles/resumen` | `ADMIN_SISTEMA` | Devuelve `{ totalUsuarios, porRol: [{ rol, total }] }`. |
| POST | `/admin/usuarios` | `ADMIN_SISTEMA` | Pre-aprovisiona un usuario. Body (`snake_case`): `{ cedula, nombre, email, perfiles: [{ rol, decanato_id, es_principal }] }` (mínimo un perfil; el legacy `rol`/`decanato_id` sigue aceptándose). `409` si la cédula o el correo ya existen. |
| PATCH | `/admin/usuarios/:id` | `ADMIN_SISTEMA` | Actualiza `nombre`, `email` y/o `perfiles` (misma forma que el POST). `email` puede omitirse, pero si se envía debe ser institucional y no puede quedar vacío. Devuelve `403` si intenta cambiar su propio rol y `409` si intenta degradar al último `ADMIN_SISTEMA` activo. |

> Reglas de identidad (validadas en el BFF y en PostgreSQL):
> - `cedula`: formato canónico `V-12345678` o `E-12345678` (prefijo V/E + 7 a 9 dígitos). Se acepta `20123456`, `v 20.123.456`, etc. y se normaliza antes de guardar.
> - `email`: obligatorio, en minúsculas, formato válido y dominio `@unimar.edu.ve`. Es único (case-insensitive).
> - `nombre`: 2 a 120 caracteres, sin espacios al inicio/final.

> Regla de adscripción decanal: `ESTUDIANTE`, `PROFESOR` y `COMUNICADOR` requieren `decanato_id` válido; `PERSONAL`, `ADMIN` y `ADMIN_SISTEMA` requieren `decanato_id: null`. El nuevo rol o decanato se refleja en el JWT al próximo inicio de sesión.

---

### 3.2 Comunicaciones

#### Comunicados — CRUD y ciclo de vida
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| POST | `/comunicados` | COMUNICADOR | Crear (body: `titulo`, `cuerpo` [Markdown], `decanato_ids`[], `carrera_ids`[]?, `pensum_ids`[]?, `trimestres`[]?, **`categoria`** [obligatoria], `tipo`?, `programado_para`?, `expira_at`?). `tipo` es `COMUNICADO` (default) o `AVISO_DECANATO`. `carrera_ids` y `pensum_ids` (opcionales) y `trimestres` (opcional, valores `'1'`..`'12'` o `'EGRESADO'`) refinan la audiencia. El pensum identifica su carrera, por lo que puede usarse sin `carrera_ids`; si se combinan, cada plan debe pertenecer a una carrera elegida. En comunicados, `expira_at` explícito sigue siendo override; sin él se aplica **1 mes calendario**. Los avisos no admiten programación ni `expira_at`: se publican de inmediato y duran **14 días exactos**. |
| GET | `/comunicados?estado=&categoria=&q=&decanato_id=&carrera_id=&pensum_id=&trimestre=&autor_id=&gestion=&limit=&offset=` | todos | Listar visibles. **Wire: `{ items, total }`** — el total viene del count bajo las mismas claims (RLS), paginación con fin exacto. `q` busca por título **o cuerpo** (ILIKE, máx 100 chars). `carrera_id`, `pensum_id` y `trimestre` (`'1'`..`'12'` o `'EGRESADO'`) filtran por segmentación declarada. `autor_id` recorta a un autor (el Inicio editorial pide su última publicación). `gestion=true` acota al COMUNICADOR a autores de su decanato; el ADMIN solo ve comunicados normales (los avisos quedan reservados al decanato emisor). `limit` 1-100 (default 20). |
| GET | `/comunicados/conteos` | COMUNICADOR/ADMIN | Resumen del Panel bajo RLS — `{ BORRADOR, PENDIENTE, PUBLICADO, ARCHIVADO, tasaLecturaPromedio30d, publicacionesAnalizadas, recientes[] }`. La tasa y los `recientes` agregan publicados de los últimos 30 días; la función SQL aplica el alcance del rol sin exponer lectores individuales. |
| GET | `/comunicados/:id` | todos | Detalle (registra lectura si no eres autor). Incluye `interesMarcado` (confirmación del lector actual). |
| PATCH | `/comunicados/:id` | autor/ADMIN | Editar `titulo`, `cuerpo`, `categoria`, `decanato_ids`, `carrera_ids`, `pensum_ids`, `trimestres` (solo BORRADOR/PUBLICADO) |
| POST | `/comunicados/:id/solicitar-revision` | autor | BORRADOR → PENDIENTE (solo comunicados normales) |
| POST | `/comunicados/:id/aprobar` | ADMIN | PENDIENTE → PUBLICADO (dispara fan-out; solo normales) |
| POST | `/comunicados/:id/rechazar` | ADMIN | PENDIENTE → BORRADOR con `motivo` (solo normales) |
| POST | `/comunicados/:id/publicar` | autor/ADMIN | ADMIN publica un COMUNICADO normal; el COMUNICADOR autor publica directo su AVISO. Dispara fan-out. |
| POST | `/comunicados/:id/archivar` | autor/ADMIN | PUBLICADO → ARCHIVADO |
| POST | `/comunicados/:id/desarchivar` | autor/ADMIN | ARCHIVADO → BORRADOR (limpia `aprobadoPor`, `publicadoAt`, `programadoPara` y `expiraAt`; al republicar arranca una vigencia nueva) |
| DELETE | `/comunicados/:id` | autor/ADMIN | Borrado **lógico** desde cualquier estado (`deleted_at`) → `204`. Deja de aparecer en listados, feed, conteos y dashboard; adjuntos/portada se conservan. |
| POST | `/comunicados/:id/interes` | todos | Confirmación positiva **opcional** del lector ("me resultó interesante/relevante") → `204`. Solo PUBLICADO, nunca el autor; idempotente. |
| DELETE | `/comunicados/:id/interes` | todos | Retira la confirmación propia → `204`. Idempotente. |
| GET | `/comunicados/:id/estadisticas` | autor/ADMIN (solo comunicados)/COMUNICADOR del decanato | `{ lecturas: number, interesados: number, audiencia: number }`. Solo agregados: nunca expone quién leyó ni quién confirmó. Recepción = `lecturas/audiencia`; interés = `interesados/lecturas`. Los avisos quedan reservados al decanato emisor. |

**Caducidad y archivado automático.** Un `COMUNICADO` publicado tiene una
ventana visible de **un mes calendario** desde `programado_para` (si existe) o
desde `publicado_at`; `expira_at` explícito sigue funcionando como override.
Un `AVISO_DECANATO` publicado dura **14 días exactos** desde `publicado_at` y
no admite overrides. Al vencer, la RLS lo oculta al instante y el mismo job lo
pasa a `ARCHIVADO`; la fila **nunca se borra**. El autor y su decanato emisor
(para avisos) o el ADMIN (para comunicados normales) lo siguen viendo en
Archivados.

**Aviso de Decanato.** Es independiente de `categoria`: solo lo crea y publica
un `COMUNICADOR` con decanato; el emisor se deriva del JWT, no del body. Se
guarda como borrador igual que un comunicado y se publica desde Gestión sin
pasar por Dirección de Comunicación. Solo lo leen estudiantes del decanato
emisor, solo ellos reciben la notificación y el wire lo distingue con
`tipo: 'AVISO_DECANATO'` y `decanatoEmisorId`. Su gestión y visibilidad están
reservadas al decanato emisor: `ADMIN` no los ve, ni los mide ni los gestiona.
El tipo es inmutable.

**Categorías editoriales** (`categoria`, **obligatoria** — el wire usa
estas 12 claves ASCII; la UI muestra la etiqueta):

| Clave | Etiqueta |
|-------|----------|
| `DECANATOS` | Decanatos |
| `EXTENSION` | Extensión |
| `CULTURA` | Cultura |
| `POSTGRADO` | Postgrado |
| `DEPORTE` | Deporte |
| `RELIGION` | Religión |
| `PRENSA` | Prensa |
| `FERIAS_EXPOSICIONES` | Ferias y Exposiciones |
| `CONFERENCIAS_TALLERES` | Conferencias y Talleres |
| `PROMOCIONES_GRADO` | Promociones de Grado |
| `INSCRIPCIONES` | Inscripciones |
| `OTROS` | Otros |

#### Portada (imagen de la tarjeta)
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| PUT | `/comunicados/:id/portada` | autor/ADMIN | Body: `adjunto_id` (adjunto imagen **del propio comunicado**, ya registrado). Asigna `imagen_path`. |
| DELETE | `/comunicados/:id/portada` | autor/ADMIN | Quita la portada (`imagen_path = null`). |
| GET | `/comunicados/:id/portada` | todos | `{ url }` firmada (TTL 300 s); 404 si no tiene. |

- La respuesta de comunicados (crear/listar/obtener/patch) incluye
  `imagenPath: string | null`, `tipo: 'COMUNICADO' | 'AVISO_DECANATO'`,
  `decanatoEmisorId: number | null`, `carreraIds: number[]`,
  `pensumIds: number[]` y `trimestres: ('1'..'12' | 'EGRESADO')[]` de la entidad.
- El asset debe estar registrado como adjunto del propio comunicado con
  mime `image/png` o `image/jpeg`; de lo contrario el PUT falla con 400.
- Proporción de recorte recomendada en el cliente: **3:2**.

**Regla de audiencia (decanato + filtros opcionales de carrera, pensum y
trimestre/egresados):** en un `COMUNICADO`, `decanato_ids` (`[]` = **GLOBAL**)
más los filtros opcionales `carrera_ids`, `pensum_ids` y `trimestres`
determinan a quién se notifica, destaca y contabiliza en alcance; la lectura es
abierta para toda la comunidad si está vigente. Un COMUNICADOR solo puede
dirigir un comunicado a **su propio** decanato (pudiendo refinar con carreras,
pensums y trimestres/egresados de su decanato); el ADMIN a cualquier decanato o
global. Un `AVISO_DECANATO` fija su decanato desde `decanatoEmisorId` (no usa
`decanato_ids`), pero sí admite `carrera_ids`, `pensum_ids` y `trimestres`,
restringiendo también la lectura RLS estrictamente a los estudiantes que
cumplan los filtros. El pensum es independiente: un plan identifica su carrera,
así que puede seleccionarse sin `carrera_ids`; si se combinan, cada plan debe
pertenecer a una de las carreras elegidas. En comunicados multi-decanato, si se
seleccionan carreras/pensums solo de un decanato `D1` junto con otro decanato
`D2`, el filtro aplica a `D1` y los usuarios de `D2` pasan sin ese filtro
(`eventos` conserva segmentación únicamente por decanato).

#### Adjuntos (subida en dos fases)
| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| POST | `/comunicados/:id/adjuntos/url-carga` | COMUNICADOR | Fase 1: pide URL firmada. Body: `nombre`, `mime_type`, `tamano`. Devuelve `urlFirmada` + `path`. |
| POST | `/comunicados/:id/adjuntos` | COMUNICADOR | Fase 2: registra tras subir. Body: `path` (de la fase 1), `nombre`, `mime_type`, `tamano`. |
| GET | `/comunicados/:id/adjuntos` | todos | Listar adjuntos del comunicado (excluye la portada vigente) |
| GET | `/adjuntos/:id/url-descarga` | todos | URL firmada de descarga (TTL 300s) |
| DELETE | `/adjuntos/:id` | autor/ADMIN | Eliminar |

> **Flujo de subida para el móvil:** (1) `POST url-carga` → el BFF devuelve
> una URL firmada de Supabase Storage; (2) el cliente sube el archivo
> directamente a esa URL; (3) `POST /comunicados/:id/adjuntos` registra los
> metadatos. El cliente **nunca** usa claves de Storage.
>
> **Origen de las URLs firmadas:** el BFF las reescribe con
> `SUPABASE_PUBLIC_URL` si está definida. En producción (Supabase Cloud) va
> vacía y la URL ya es pública; en dev con Supabase local apunta al host
> público del BFF (dev domain del túnel), que monta el gateway `/storage/v1`
> y reenvía a Storage. Nunca debe ser `127.0.0.1`: el teléfono no alcanza el
> loopback de la laptop.

---

### 3.3 Notificaciones

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/dispositivos` | Registrar dispositivo. Body: `push_token`, `plataforma` (`android`\|`ios`\|`web`). |
| GET | `/dispositivos` | Listar mis dispositivos |
| DELETE | `/dispositivos/:id` | Eliminar dispositivo |
| GET | `/notificaciones?solo_no_leidas=true\|false&limit=&offset=` | Bandeja |
| GET | `/notificaciones/no-leidas` | `{ total: number }` |
| POST | `/notificaciones/:id/leer` | Marcar leída |
| POST | `/notificaciones/leer-todas` | Marcar todas leídas |
| POST | `/notificaciones/eliminar` | Eliminar notificaciones seleccionadas. Body: `{ ids: string[] }` (1–100 UUIDs). Respuesta: `{ eliminadas: number }`. |

**Tipos de notificación** (campo `tipo`):

| Tipo | Origen |
|------|--------|
| `COMUNICADO_PUBLICADO` | Un comunicado fue publicado a tu audiencia |
| `COMUNICADO_RECHAZADO` | Tu comunicado fue rechazado (cuerpo = motivo) |
| `EVENTO_OFICIAL_CREADO` | Un evento oficial fue creado en tu audiencia |
| `EVENTO_RECORDATORIO` | Un evento que te importa comienza pronto |
| `NOTA_PUBLICADA` | Un profesor subió una nota (Académico) |
| `CUOTA_RECORDATORIO` | Recordatorio mensual de pago de cuota (día 15, 9:00 a. m. VET) |

El `push_token` debe ser un **Expo Push Token** (formato `ExpoPushToken[...]`),
obtenido con `expo-notifications` en el cliente. `PUSH_PROVIDER=expo` activa el
envío real; `mock` lo loguea.

---

### 3.4 Calendario

| Método | Ruta | Rol | Descripción |
|--------|------|-----|-------------|
| POST | `/eventos` | todos (PERSONAL), ADMIN/COMUNICADOR (OFICIAL), ADMIN (INSTITUCIONAL/FERIADO) | Body: `titulo`, `descripcion`?, `tipo` (`OFICIAL`\|`PERSONAL`\|`INSTITUCIONAL`\|`FERIADO`), `inicio_at`, `fin_at`?, `dia_completo`?, `lugar`?, `decanato_ids`? |
| GET | `/eventos?desde=&hasta=&incluir_oficiales=&limit=&offset=` | todos | Listar en rango (máx. 90 días). **Wire: `{ items, total }`** (count bajo las mismas claims). `incluir_oficiales`: `todos` (default; el discovery) \| `agregados` (agenda: tus PERSONAL + OFICIALES de tu decanato automáticos + OFICIALES globales con participar + INSTITUCIONAL/FERIADO). Los eventos traen `participo: boolean`. |
| GET | `/eventos/:id` | todos | Detalle (incluye `participo`) |
| PATCH | `/eventos/:id` | dueño/ADMIN | Editar (no cambia `tipo`) |
| DELETE | `/eventos/:id` | dueño/ADMIN | Eliminar |
| POST | `/eventos/:id/participar` | todos | Agregar evento OFICIAL a mi agenda (`evento_participantes`). 204, idempotente. 404 si RLS no lo muestra; 400 si no es OFICIAL. |
| DELETE | `/eventos/:id/participar` | todos | Quitar de mi agenda. 204, idempotente (DELETE de 0 filas también es 204). |

**Reglas de tipo:**
- `PERSONAL`: lo crea cualquier usuario; solo lo ve su dueño.
- `OFICIAL`: lo crea ADMIN (cualquier audiencia o global) o COMUNICADOR (solo
  su decanato). Se ve por audiencia. La agenda distingue dos casos:
  - **Con audiencia de decanato** (`decanato_ids` no vacío): aparece
    automáticamente en la agenda de los estudiantes de esos decanatos, sin
    `participar` y sin opción de quitarlo (es fijo, como un institucional).
  - **Global** (`decanato_ids: []`): la agenda lo incluye solo si el usuario lo
    agrega (`participar`).
  El recordatorio de un OFICIAL con audiencia va a los participantes y a todos
  los usuarios de los decanatos de la audiencia; el de un global, solo a los
  participantes.
- `INSTITUCIONAL`: fechas fijas del calendario académico; lo crea solo el
  ADMIN, sin audiencia (siempre global), y aparece en la agenda de todos
  automáticamente.
- `FERIADO`: día no laborable del calendario institucional (recesos, puentes,
  efemérides); mismo régimen que INSTITUCIONAL (solo ADMIN, global, sin
  audiencia) — la diferencia es presentacional: la app lo pinta con su color
  propio (terracota).
- Recordatorios automáticos estándar: todos los eventos disparan dos avisos
  (`DIA_ANTES` y `PROXIMO`) sin selección manual. Para eventos con hora son 24 h
  antes y 2 h antes de `inicio_at`; para eventos de todo el día (`dia_completo`),
  el día anterior a las 9:00 a. m. y el mismo día a las 8:00 a. m. (hora VET,
  `America/Caracas`). Para OFICIAL global, involucrado = participante de agenda;
  para OFICIAL con audiencia de decanato, participante + usuarios del decanato.
- `lugar` (opcional, ≤120 chars): ubicación del evento (aula, sala, edificio).
  En PATCH, `lugar: null` la limpia. En la respuesta circula como camelCase
  `lugar` junto al resto de la entidad.

---

### 3.5 Académico (proxy a UNIMAR)

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/academico/perfil` | Perfil académico: `carrera`, `semestre`, `promedio`, `estatus` |
| GET | `/academico/materias?periodo=` | Materias del estudiante (unión discriminada, ver §5) |
| GET | `/academico/materias/:id` | Detalle de una materia |
| GET | `/academico/pensum?carrera_id=` | Plan de estudios con prerequisitos |
| GET | `/academico/historial-medico` | **Solo el propio estudiante** (ni el ADMIN lo ve) |

> Todos los GET usan la identidad del JWT; el cliente **no** puede consultar
> datos de otra persona. El historial médico es de acceso restringido por
> privacidad.

---

### 3.6 Sistema (para ingesta, no lo usa la app)

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/sistema/notas` | `X-API-Key` | Simula publicación de nota. Body: `materia_id`, `materia_nombre`, `cedula_estudiante` (formato `V-20123456` o solo dígitos; se normaliza), `nota` (0-20), `periodo`. Dispara `NOTA_PUBLICADA` al estudiante. |

---

## 4. Convenciones de consumo (resumen)

1. **Auth:** `Authorization: Bearer <JWT>` en todos los requests de negocio.
2. **Envoltorio:** éxito `{ data }`, error `{ error: { code, message } }`.
3. **snake_case:** los campos JSON son `snake_case` (no `camelCase`).
4. **Errores típicos por código:** `UNAUTHORIZED` (401, token inválido/ausente),
   `FORBIDDEN` (403, rol insuficiente), `BAD_REQUEST` (400, validación Zod),
   `NOT_FOUND` (404), `CONFLICT` (409, conflicto con el estado actual del recurso),
   `SERVICE_UNAVAILABLE` (503, API UNIMAR caída o caché sin dato previo).
5. **Paginación** en listas: `limit` (1-100, default 20) y `offset` (default 0).

---

## 5. Conceptos de dominio que el cliente debe conocer

### Roles y jerarquía
El rol se deriva del JWT; la UI debe ocultar/mostrar acciones según el rol.

**Escalera editorial:** `COMUNICADOR` (1) < `ADMIN` (2). `ADMIN` es la
**Dirección de Comunicación** (no el administrador de sistema).

**Roles lectores:** `ESTUDIANTE`, `PROFESOR` y `PERSONAL`.
- `PROFESOR` ve su decanato + global.
- `PERSONAL` no pertenece a un decanato: solo ve contenido global.
- `ADMIN_SISTEMA` es ortogonal a la editorial: administra usuarios, roles y
  adscripción decanal desde su consola propia (`/admin`) y **no** hereda
  permisos de `ADMIN`.

Acciones actuales:
- Solo `COMUNICADOR`/`ADMIN`: crear/editar comunicados y eventos oficiales.
- `COMUNICADOR`: además, crear y publicar directamente sus **Avisos de Decanato**.
- Solo `ADMIN`: aprobar/rechazar/publicar comunicados normales, crear institucionales/feriados.
- `ADMIN_SISTEMA`: acceso exclusivo a `/admin` (directorio de usuarios, pre-aprovisionamiento, edición de rol/decanato y catálogo de roles), sin acceso a las vistas editoriales ni estudiantiles.
- `ESTUDIANTE`: académico, cuotas y experiencia completa de la app.
- `PROFESOR` y `PERSONAL`: por ahora la app muestra una pantalla única **“En desarrollo”** con cierre de sesión. No tienen funciones propias.
- Roles con app habilitada (`ESTUDIANTE`, `COMUNICADOR`, `ADMIN`): bandeja de
  notificaciones y eventos personales.
- Web: `COMUNICADOR` y `ADMIN` entran a `/gestion`; `ADMIN_SISTEMA` entra a `/admin`; los roles lectores se bloquean en navegador.

### Audiencias: notificación vs lectura
En eventos oficiales y en la **notificación/destacado** de comunicados, la
ausencia de audiencia significa alcance global. En comunicados normales ya no
restringe la lectura; en avisos el emisor es la autoridad y no hay pivote de
audiencia. El cliente debe representar el destino (p. ej. "Toda la
universidad") sin prometer que un comunicado segmentado es privado.

### DTO discriminado de materias (unión discriminada)
`GET /academico/materias` devuelve objetos con el discriminador `es_actual`:

```jsonc
// Materia ACTUAL (en curso): detalle completo. `franjas` (opcional) da la
// ventana exacta por día con su aula; sin franjas solo `horario` string.
{
  "id": "mat-1", "codigo": "AUS1205341", "nombre": "Auditoría de Sistemas",
  "creditos": 3, "es_actual": true, "seccion": "P-01",
  "profesor": "Daniela López", "aula": "A21",
  "horario": "Mié 10:20-12:35 (A21) · Jue 11:50-01:35 (A40)",
  "dias_semana": [3, 4], "hora_inicio": "10:20", "hora_fin": "12:35",
  "franjas": [
    { "dia_semana": 3, "aula": "A21", "hora_inicio": "10:20", "hora_fin": "12:35" },
    { "dia_semana": 4, "aula": "A40", "hora_inicio": "11:50", "hora_fin": "13:35" }
  ],
  // Plan UNIMAR: DOS cortes (Corte 1 · 40% + Corte 2 · 60%); al
  // calificarse ambos la acta cierra y la Nota final = Σ nota·ponderación/100.
  "cortes": [
    { "nombre": "Corte 1", "fecha": "2026-09-15", "ponderacion": 40, "nota": 14 },
    { "nombre": "Corte 2", "fecha": "2026-10-20", "ponderacion": 60, "nota": null }
  ]
}
// Incluye también KARDEX histórico (~70 materias, 13 períodos "AAAA-T";
// término 0 = intensivo de Agosto). Regla de estado: nota ≥10 → APROBADA,
// <10 → REPROBADA; cursos sin nota numérica ("AP") → APROBADA con nota null.
{
  "id": "hist-69", "codigo": "TRI1106341", "nombre": "Trabajo de Investigación I",
  "creditos": 3, "es_actual": false,
  "periodo": "2026-2", "nota_final": null, "estado": "APROBADA"
}
```
La UI debe renderizar según `es_actual` (no asumir campos comunes).

### Notificaciones y push
- El registro de dispositivo (token Expo) debe ocurrir **después del login** y
  en cada arranque (para refrescar `ultimo_uso_at`).
- Al recibir un push, el `data` del payload incluye `tipo` y `referencia_id`
  para hacer **deep-link** (p. ej. `COMUNICADO_PUBLICADO` → pantalla del
  comunicado; `EVENTO_OFICIAL_CREADO` → evento; `NOTA_PUBLICADA` → materia).
- El token Expo está ligado al dispositivo físico, no al usuario. Si un
  usuario distinto inicia sesión en el mismo dispositivo (caso típico al
  probar varios usuarios en un equipo), el BFF **reasigna** el token
  automáticamente al nuevo usuario vía la función SECURITY DEFINER
  `public.reasignar_dispositivo`. El endpoint siempre responde `201` con el
  dispositivo vinculado al usuario activo; ningún usuario queda sin
  notificaciones por una reasignación pendiente.

### Calendario
- Los eventos `PERSONAL` son privados (solo dueño); los `OFICIAL` se muestran
  según audiencia. El cliente puede mezclar ambos en una sola vista de agenda.

---

## 6. Stack recomendado: React Native + Expo

El backend ya está preparado para el stack **React Native + Expo**:

- **Push:** Expo Push Tokens (`expo-notifications`) son exactamente lo que el
  backend espera en `POST /dispositivos`. Con `PUSH_PROVIDER=expo` el BFF
  envía a la Expo Push API.
- **Entorno:** Expo simplifica builds, gestión de notificaciones y el SDK
  unificado — ideal para una tesis donde el tiempo de setup importa.

### Decisiones abiertas a resolver al arrancar el front

| Tema | Opciones a considerar |
|------|------------------------|
| Navegación | React Navigation (stack + tabs) — recomendado |
| Estado global | Zustand / React Query (para caché de API y bandeja) |
| Persistencia del token | AsyncStorage o expo-secure-store (recomendado el segundo para el JWT) |
| Deep-links de push | `expo-notifications` → `linking` de React Navigation |
| Render de Markdown (cuerpo de comunicados) | `react-native-markdown-display` |
| Manejo de `stale` en Académico | React Query: usar la bandera `stale` para refresco en segundo plano |

### Hoja de ruta sugerida del front (por módulo)
1. **Esqueleto + auth:** login, guardado del JWT, cliente HTTP con header Bearer.
2. **Notificaciones:** registro de dispositivo, bandeja, marcar leídas.
3. **Comunicados:** feed (visibles), detalle, y gestión para COMUNICADOR/ADMIN
   (crear, revisar, adjuntar).
4. **Calendario:** vista de agenda (oficial + personal), crear/editar eventos.
5. **Académico:** perfil, materias (discriminadas), pensum, historial médico.

---

## 7. Recursos adicionales en el repo

- `ARCHITECTURE.md` — documento de arquitectura completo (decisiones, esquema
  RLS, roadmap).
- `docs/e2e-notificaciones.md` — verificación E2E del flujo de notificaciones
  (ejemplos de curl y usuarios).
- `docs/graphify-god-nodes.md` — análisis de las abstracciones centrales del
  backend (UnitOfWork, Claims, DbTx).
- `graphify-out/graph.html` — grafo interactivo del código (si existe).

---

## 8. Checklist para validar que entendiste

1. Puedes armar un `POST /auth/login` y extraer el token.
2. Sabes que todos los demás requests llevan `Authorization: Bearer <token>`.
3. Distingues `data` vs `error` en las respuestas.
4. Sabes que un comunicado/evento con `decanato_ids: []` es **global**.
5. Sabes que `materias` devuelve dos formas según `es_actual`.
6. Sabes cómo registrar el token Expo y que el BFF lo reasigna al usuario activo.
7. Sabes qué endpoints usan `X-API-Key` en lugar de JWT (solo sistema).