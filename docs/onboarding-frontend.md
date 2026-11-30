# Onboarding y contrato de referencia del cliente móvil de UNIMAR Campus

> Handoff original para orientar el desarrollo del **cliente móvil con React
> Native + Expo** sobre el backend de UNIMAR Campus. El monorepo ya incluye
> tanto el backend como ese cliente; este documento se conserva como **contrato
> de referencia** de la API, las convenciones de consumo y las reglas de
> dominio.
>
> **Fecha de referencia del handoff:** 2026-08-31. En esa instantánea el
> backend figuraba como completado, con el Paso 5 — Académico incluido. Esta
> pasada editorial reorganiza y contextualiza el contenido, pero no constituye
> una revalidación exhaustiva ni un inventario de todos los cambios
> posteriores. Las reglas y los ejemplos vigentes se mantienen como referencia;
> el código y las migraciones precisan cualquier evolución posterior.

---

## 1. Qué es UNIMAR Campus y cómo se organiza el monorepo

UNIMAR Campus es una aplicación para la **Universidad de Margarita (UNIMAR)**
que reúne:

- Comunicación institucional: comunicados, eventos y notificaciones.
- Servicios académicos: materias, notas y pénsum.

Es un proyecto de Tesis de Ingeniería de Sistemas.

El monorepo contiene dos paquetes independientes:

- **Backend BFF** (*Backend For Frontend*), en la raíz: un servicio Express en
  TypeScript que actúa como **único punto de acceso** del cliente móvil.
- **Cliente móvil**, en `mobile/`: una aplicación React Native + Expo.

La app no se conecta directamente a PostgreSQL. Las consultas de negocio pasan
por el BFF, que aplica seguridad y traduce los datos. Las portadas y los
adjuntos se gestionan mediante URLs firmadas de Supabase Storage.

La arquitectura del backend combina **Clean Architecture** y **DSBC**: módulos
independientes que se comunican mediante el *shared kernel* y un bus de
eventos. La seguridad es híbrida: **RBAC** para los roles en el servidor y
**ABAC** mediante RLS en la base de datos.

### Módulos del backend

| Módulo | Carpeta | Responsabilidad |
|--------|---------|-----------------|
| Identidad | `src/modules/identidad/` | Login institucional, JWT y roles |
| Comunicaciones | `src/modules/comunicaciones/` | Comunicados, audiencias, adjuntos y lecturas |
| Notificaciones | `src/modules/notificaciones/` | Bandeja in-app, dispositivos, push y fan-out |
| Calendario | `src/modules/calendario/` | Eventos oficiales y personales, y recordatorios |
| Académico | `src/modules/academico/` | Perfil, materias, pénsum e historial médico (proxy) |

### Estado histórico del backend al 2026-08-31

En la instantánea original, los cinco pasos estaban completados:

- ✅ Paso 1: Identidad y Seguridad.
- ✅ Paso 2: Comunicaciones.
- ✅ Paso 3: Notificaciones.
- ✅ Paso 4: Calendario.
- ✅ Paso 5: Académico.

En la verificación del **2026-08-31** se registraron **235 tests pasando**
(`npm test` + `npm run test:db`), con `typecheck` y `lint` limpios. Esta cifra
pertenece a esa verificación histórica, no describe un conteo actualizado.

---

## 2. Cómo ejecutar el backend local

Requisitos: Node ≥ 20, Docker para Supabase local y Supabase CLI.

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

> **Nota operativa:** si se ejecuta `npx supabase db reset`, se pierde el GRANT
> manual `GRANT USAGE ON SCHEMA auth TO app_bff`. Hay que reaplicarlo como
> `supabase_admin` antes de `npm run test:db`, como se documenta en
> [docs/e2e-notificaciones.md](e2e-notificaciones.md).

### Variables de entorno

Se configuran en `/.env`; [`.env.example`](../.env.example) sirve de plantilla.

- `DATABASE_URL`: conexión como rol `app_bff`, sin bypass de RLS.
- `JWT_SECRET`, `JWT_EXPIRES_IN`: firma del token propio del BFF.
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`: Storage y URLs firmadas.
- `PUSH_PROVIDER`: `mock` (sin red) o `expo` (push real).
- `SISTEMA_API_KEY`: API Key para endpoints de sistema.
- `UNIMAR_API_URL`, `UNIMAR_API_KEY`: si están vacíos, se usa el mock académico.

---

## 3. Contrato de referencia de la API

Base URL: `http://localhost:3000/api/v1`.

### Autenticación y envoltorio

**Autenticación:**

- Todas las rutas de negocio usan **`Authorization: Bearer <JWT>`**, obtenido en
  el login.
- El endpoint de sistema usa **`X-API-Key: <SISTEMA_API_KEY>`**, no JWT.

**Envoltorio de respuesta:**

- Éxito: `{ "data": <payload> }`.
- Error: `{ "error": { "code": "SNAKE_CASE", "message": "..." } }`.
- En los listados de comunicados y eventos, el payload es una **página**:
  `{ items: [...], total: <number> }`. `total` es el conteo filtrado bajo RLS y
  permite conocer el fin exacto de la paginación.
- El resto de los listados —notificaciones, entre otros— entrega el arreglo
  plano bajo `data`.

**Convención de campos:** el wire es mixto. Los *request bodies* usan
**`snake_case`**, de acuerdo con los schemas Zod del BFF; por ejemplo,
`decanato_ids`, `programado_para` y `mime_type`. Las respuestas serializan las
entidades de dominio en **`camelCase`**. Los ejemplos de este documento se
conservan sin normalizar, y las fechas circulan como strings ISO.

### 3.1 Identidad

#### `POST /auth/login`: iniciar sesión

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

El JWT expira en 8 h, valor configurable. En las aplicaciones nativas, el
cliente lo persiste con **Expo SecureStore** (`expo-secure-store`) y lo envía en
el header `Authorization` de los demás requests. La versión web no dispone de
persistencia segura del token a propósito; AsyncStorage no es el mecanismo
actual para guardar el JWT.

#### Usuarios mock

Se usan hasta que UNIMAR entregue la API real. Todas las contraseñas son
`unimar123`.

| Usuario | Correo | Rol | Decanato | Carrera / Trimestre |
|---------|--------|-----|----------|---------------------|
| Ana | ana.admin@unimar.edu.ve | ADMIN (Dirección de Comunicación) | `null` | `null` |
| Bruno | bruno.otra@unimar.edu.ve | ESTUDIANTE | 3 | 8 (Administración), Trim. 6 |
| Flavio | flavio.rosales@unimar.edu.ve | COMUNICADOR | 5 | `null` |
| César | cgarcia.5516@unimar.edu.ve | ESTUDIANTE | 5 | 10 (Ing. Sistemas), Trim. 12 |
| Elena | elena.egresada@unimar.edu.ve | ESTUDIANTE | 5 | 10 (Ing. Sistemas), Egresada |
| María | maria.docente@unimar.edu.ve | PROFESOR | 5 | `null` |
| Luis | luis.personal@unimar.edu.ve | PERSONAL | `null` | `null` |
| Sofía | sofia.sistema@unimar.edu.ve | ADMIN_SISTEMA | `null` | `null` |

> `ADMIN` en este contrato significa **Dirección de Comunicación**.
> `ADMIN_SISTEMA` no accede a la consola editorial ni a sus endpoints; opera su
> consola propia `/admin` sobre `/api/v1/admin`.

#### Catálogos académicos

- **`GET /carreras?decanato_id=`** — Rol: todos. Lista el catálogo oficial de
  carreras con la forma `[{ id, nombre, decanatoId }]`. El parámetro opcional
  `decanato_id` filtra por decanato.
- **`GET /pensums?carrera_id=`** — Rol: todos. Lista el catálogo oficial de
  pénsums con la forma `[{ id, carreraId, codigo, nombre }]`. El parámetro
  opcional `carrera_id` filtra por carrera. Es el catálogo de segmentación,
  distinto de `/academico/pensum`, que contiene el currículo.

#### Preferencias de usuario

- **`GET /preferencias`** — Rol: todos. Devuelve
  `{ recordatorioCuotas: boolean }` del usuario autenticado.
- **`PATCH /preferencias`** — Rol: ESTUDIANTE. Body:
  `{ recordatorio_cuotas: boolean }`. Actualiza la preferencia y devuelve
  `{ recordatorioCuotas: boolean }`.

#### Administración de usuarios y roles

Todos estos endpoints requieren el rol `ADMIN_SISTEMA`.

- **`GET /admin/usuarios?q=&rol=&decanato_id=&limit=&offset=`**
  - Lista y filtra usuarios por nombre, cédula o correo (`q`), `rol` y
    `decanato_id`.
  - Devuelve `{ items, total }` en camelCase, con los campos `id`, `cedula`,
    `nombre`, `email`, `rol`, `decanatoId`, `decanatoNombre` y `createdAt`.
- **`GET /admin/roles/resumen`**
  - Devuelve `{ totalUsuarios, porRol: [{ rol, total }] }`.
- **`POST /admin/usuarios`**
  - Preaprovisiona un usuario. Body en `snake_case`:
    `{ cedula, nombre, email, perfiles: [{ rol, decanato_id, es_principal }] }`.
  - Requiere al menos un perfil. El formato legacy `rol`/`decanato_id` sigue
    aceptándose.
  - Devuelve `409` si la cédula o el correo ya existen.
- **`PATCH /admin/usuarios/:id`**
  - Actualiza `nombre`, `email` y/o `perfiles`, con la misma forma del POST.
  - `email` puede omitirse; si se envía, debe ser institucional y no puede
    quedar vacío.
  - Devuelve `403` si intenta cambiar su propio rol y `409` si intenta degradar
    al último `ADMIN_SISTEMA` activo.

**Reglas de identidad**, validadas en el BFF y en PostgreSQL:

- `cedula`: formato canónico `V-12345678` o `E-12345678` —prefijo V/E y de 7 a 9
  dígitos—. Se aceptan entradas como `20123456` o `v 20.123.456`, que se
  normalizan antes de guardar.
- `email`: obligatorio, en minúsculas, con formato válido y dominio
  `@unimar.edu.ve`. Es único sin distinguir mayúsculas de minúsculas.
- `nombre`: de 2 a 120 caracteres, sin espacios al inicio o al final.

**Regla de adscripción decanal:**

- `ESTUDIANTE`, `PROFESOR` y `COMUNICADOR` requieren un `decanato_id` válido.
- `PERSONAL`, `ADMIN` y `ADMIN_SISTEMA` requieren `decanato_id: null`.
- El nuevo rol o decanato se refleja en el JWT en el próximo inicio de sesión.

### 3.2 Comunicaciones

#### Crear y consultar comunicados

- **`POST /comunicados`** — Rol: COMUNICADOR.
  - Body: `titulo`, `cuerpo` (Markdown), `decanato_ids` (arreglo),
    `carrera_ids` (arreglo opcional), `pensum_ids` (arreglo opcional),
    `trimestres` (arreglo opcional), **`categoria`** (obligatoria), `tipo`
    (opcional), `programado_para` (opcional) y `expira_at` (opcional).
  - `tipo` admite `COMUNICADO` —valor por defecto— o `AVISO_DECANATO`.
  - `carrera_ids`, `pensum_ids` y `trimestres` refinan la audiencia. Los
    trimestres admiten los valores `'1'` a `'12'` o `'EGRESADO'`.
  - El pénsum identifica su carrera, por lo que puede usarse sin `carrera_ids`.
    Si ambos filtros se combinan, cada plan debe pertenecer a una carrera
    elegida.
  - En los comunicados, un `expira_at` explícito prevalece como override. Sin
    ese valor, se aplica **1 mes calendario**.
  - Los avisos no admiten programación ni `expira_at`: se publican de inmediato
    y duran **14 días exactos**.
- **`GET /comunicados?estado=&categoria=&q=&decanato_id=&carrera_id=&pensum_id=&trimestre=&autor_id=&gestion=&limit=&offset=`**
  — Rol: todos.
  - Lista los comunicados visibles. **Wire:** `{ items, total }`. El total es el
    conteo bajo las mismas claims (RLS), por lo que la paginación tiene un fin
    exacto.
  - `q` busca por título **o cuerpo** mediante ILIKE, con un máximo de 100
    caracteres.
  - `carrera_id`, `pensum_id` y `trimestre` (`'1'` a `'12'` o `'EGRESADO'`)
    filtran por la segmentación declarada.
  - `autor_id` limita el resultado a un autor; el Inicio editorial lo usa para
    pedir su última publicación.
  - `gestion=true` limita al COMUNICADOR a autores de su decanato. El ADMIN solo
    ve comunicados normales; los avisos quedan reservados al decanato emisor.
  - `limit` admite valores de 1 a 100, con 20 como valor por defecto.
- **`GET /comunicados/conteos`** — Rol: COMUNICADOR/ADMIN.
  - Devuelve el resumen del Panel bajo RLS:
    `{ BORRADOR, PENDIENTE, PUBLICADO, ARCHIVADO, tasaLecturaPromedio30d, publicacionesAnalizadas, recientes[] }`.
  - La tasa y `recientes` agregan los publicados de los últimos 30 días. La
    función SQL aplica el alcance del rol sin exponer lectores individuales.
- **`GET /comunicados/:id`** — Rol: todos.
  - Devuelve el detalle y registra la lectura si el usuario no es el autor.
  - Incluye `interesMarcado`, la confirmación del lector actual.

#### Editar comunicados y recorrer su ciclo de vida

- **`PATCH /comunicados/:id`** — Rol: autor/ADMIN. Edita `titulo`, `cuerpo`,
  `categoria`, `decanato_ids`, `carrera_ids`, `pensum_ids` y `trimestres`; solo
  en estados BORRADOR o PUBLICADO.
- **`POST /comunicados/:id/solicitar-revision`** — Rol: autor. Cambia de
  BORRADOR a PENDIENTE; solo para comunicados normales.
- **`POST /comunicados/:id/aprobar`** — Rol: ADMIN. Cambia de PENDIENTE a
  PUBLICADO y dispara el fan-out; solo para comunicados normales.
- **`POST /comunicados/:id/rechazar`** — Rol: ADMIN. Cambia de PENDIENTE a
  BORRADOR con `motivo`; solo para comunicados normales.
- **`POST /comunicados/:id/publicar`** — Rol: autor/ADMIN. El ADMIN publica un
  COMUNICADO normal; el COMUNICADOR autor publica directamente su AVISO. Dispara
  el fan-out.
- **`POST /comunicados/:id/archivar`** — Rol: autor/ADMIN. Cambia de PUBLICADO
  a ARCHIVADO.
- **`POST /comunicados/:id/desarchivar`** — Rol: autor/ADMIN. Cambia de
  ARCHIVADO a BORRADOR y limpia `aprobadoPor`, `publicadoAt`, `programadoPara` y
  `expiraAt`. Al republicar, comienza una vigencia nueva.
- **`DELETE /comunicados/:id`** — Rol: autor/ADMIN. Realiza un borrado
  **lógico** desde cualquier estado (`deleted_at`) y devuelve `204`. El
  comunicado deja de aparecer en listados, feed, conteos y dashboard; los
  adjuntos y la portada se conservan.

#### Registrar interés y consultar estadísticas

- **`POST /comunicados/:id/interes`** — Rol: todos. Registra la confirmación
  positiva **opcional** del lector —«me resultó interesante/relevante»— y
  devuelve `204`. Solo admite comunicados PUBLICADOS y nunca al autor. Es
  idempotente.
- **`DELETE /comunicados/:id/interes`** — Rol: todos. Retira la confirmación
  propia y devuelve `204`. Es idempotente.
- **`GET /comunicados/:id/estadisticas`** — Rol: autor/ADMIN (solo
  comunicados)/COMUNICADOR del decanato.
  - Devuelve `{ lecturas: number, interesados: number, audiencia: number }`.
  - Solo expone agregados, nunca quién leyó ni quién confirmó.
  - Recepción = `lecturas/audiencia`; interés = `interesados/lecturas`.
  - Los avisos quedan reservados al decanato emisor.

#### Caducidad y archivado automático

- Un `COMUNICADO` publicado permanece visible durante **un mes calendario** desde
  `programado_para`, si existe, o desde `publicado_at`. Un `expira_at` explícito
  sigue funcionando como override.
- Un `AVISO_DECANATO` publicado dura **14 días exactos** desde `publicado_at` y
  no admite overrides.
- Al vencer, la RLS oculta la publicación al instante y el mismo job la pasa a
  `ARCHIVADO`; la fila **nunca se borra**.
- El autor y el decanato emisor —para avisos— o el ADMIN —para comunicados
  normales— siguen viéndola en Archivados.

#### Avisos de Decanato

Un Aviso de Decanato sigue reglas propias:

- Es independiente de `categoria`.
- Solo lo crea y publica un `COMUNICADOR` con decanato. El emisor se deriva del
  JWT, no del body.
- Se guarda como borrador igual que un comunicado y se publica desde Gestión,
  sin pasar por Dirección de Comunicación.
- Solo lo leen estudiantes del decanato emisor, y solo ellos reciben la
  notificación.
- El wire lo distingue con `tipo: 'AVISO_DECANATO'` y `decanatoEmisorId`.
- Su gestión y visibilidad están reservadas al decanato emisor: `ADMIN` no los
  ve, ni los mide ni los gestiona.
- El tipo es inmutable.

#### Categorías editoriales

`categoria` es **obligatoria**. El wire usa estas 12 claves ASCII y la UI muestra
la etiqueta correspondiente.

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

#### Portada de la tarjeta

- **`PUT /comunicados/:id/portada`** — Rol: autor/ADMIN. Body: `adjunto_id`, que
  debe ser un adjunto de imagen **del propio comunicado** ya registrado. Asigna
  `imagen_path`.
- **`DELETE /comunicados/:id/portada`** — Rol: autor/ADMIN. Quita la portada y
  deja `imagen_path = null`.
- **`GET /comunicados/:id/portada`** — Rol: todos. Devuelve `{ url }` firmada,
  con TTL de 300 s; responde 404 si no tiene portada.

Al trabajar con portadas, ten en cuenta:

- La respuesta de comunicados al crear, listar, obtener o editar incluye
  `imagenPath: string | null`, `tipo: 'COMUNICADO' | 'AVISO_DECANATO'`,
  `decanatoEmisorId: number | null`, `carreraIds: number[]`,
  `pensumIds: number[]` y `trimestres: ('1'..'12' | 'EGRESADO')[]` de la
  entidad.
- El recurso debe estar registrado como adjunto del propio comunicado con MIME
  `image/png` o `image/jpeg`; de lo contrario, el PUT falla con 400.
- La proporción de recorte recomendada en el cliente es **3:2**.

#### Regla de audiencia

La audiencia combina decanato con filtros opcionales de carrera, pénsum y
trimestre/egresados:

- En un `COMUNICADO`, `decanato_ids` —donde `[]` significa **GLOBAL**— y los
  filtros opcionales `carrera_ids`, `pensum_ids` y `trimestres` determinan a
  quién se notifica, destaca y contabiliza en el alcance. La lectura es abierta
  para toda la comunidad mientras el comunicado esté vigente.
- Un COMUNICADOR solo puede dirigir un comunicado a **su propio** decanato,
  aunque puede refinarlo con carreras, pénsums y trimestres/egresados de ese
  decanato. El ADMIN puede dirigirlo a cualquier decanato o hacerlo global.
- Un `AVISO_DECANATO` fija su decanato desde `decanatoEmisorId` y no usa
  `decanato_ids`. Sí admite `carrera_ids`, `pensum_ids` y `trimestres`, que
  también restringen la lectura RLS estrictamente a los estudiantes que cumplan
  los filtros.
- El pénsum es independiente: un plan identifica su carrera, así que puede
  seleccionarse sin `carrera_ids`. Si se combinan, cada plan debe pertenecer a
  una de las carreras elegidas.
- En comunicados multidecanato, si se seleccionan carreras o pénsums solo de un
  decanato `D1` junto con otro decanato `D2`, el filtro se aplica a `D1` y los
  usuarios de `D2` pasan sin ese filtro.
- `eventos` conserva segmentación únicamente por decanato.

#### Adjuntos y subida en dos fases

- **`POST /comunicados/:id/adjuntos/url-carga`** — Rol: COMUNICADOR. Fase 1:
  solicita una URL firmada. Body: `nombre`, `mime_type` y `tamano`. Devuelve
  `urlFirmada` y `path`.
- **`POST /comunicados/:id/adjuntos`** — Rol: COMUNICADOR. Fase 2: registra el
  adjunto después de subirlo. Body: `path` —obtenido en la fase 1—, `nombre`,
  `mime_type` y `tamano`.
- **`GET /comunicados/:id/adjuntos`** — Rol: todos. Lista los adjuntos del
  comunicado y excluye la portada vigente.
- **`GET /adjuntos/:id/url-descarga`** — Rol: todos. Devuelve una URL firmada de
  descarga con TTL de 300 s.
- **`DELETE /adjuntos/:id`** — Rol: autor/ADMIN. Elimina el adjunto.

> **Flujo de subida para el móvil:**
>
> 1. `POST url-carga`: el BFF devuelve una URL firmada de Supabase Storage.
> 2. El cliente sube el archivo directamente a esa URL.
> 3. `POST /comunicados/:id/adjuntos`: registra los metadatos.
>
> El cliente **nunca** usa claves de Storage.
>
> **Origen de las URLs firmadas:** el BFF las reescribe con
> `SUPABASE_PUBLIC_URL` si está definida. En producción (Supabase Cloud) va
> vacía y la URL ya es pública. En desarrollo con Supabase local apunta al host
> público del BFF —dev domain del túnel—, que monta el gateway `/storage/v1` y
> reenvía a Storage. Nunca debe ser `127.0.0.1`: el teléfono no alcanza el
> loopback de la laptop.

### 3.3 Notificaciones

- **`POST /dispositivos`**: registra un dispositivo. Body: `push_token` y
  `plataforma` (`android` | `ios` | `web`).
- **`GET /dispositivos`**: lista los dispositivos del usuario.
- **`DELETE /dispositivos/:id`**: elimina un dispositivo.
- **`GET /notificaciones?solo_no_leidas=true|false&limit=&offset=`**: devuelve la
  bandeja.
- **`GET /notificaciones/no-leidas`**: devuelve `{ total: number }`.
- **`POST /notificaciones/:id/leer`**: marca una notificación como leída.
- **`POST /notificaciones/leer-todas`**: marca todas como leídas.
- **`POST /notificaciones/eliminar`**: elimina las notificaciones seleccionadas.
  Body: `{ ids: string[] }`, con entre 1 y 100 UUID. Respuesta:
  `{ eliminadas: number }`.

#### Tipos de notificación

El campo `tipo` admite los siguientes valores:

| Tipo | Origen |
|------|--------|
| `COMUNICADO_PUBLICADO` | Un comunicado fue publicado a tu audiencia |
| `COMUNICADO_RECHAZADO` | Tu comunicado fue rechazado (cuerpo = motivo) |
| `EVENTO_OFICIAL_CREADO` | Un evento oficial fue creado en tu audiencia |
| `EVENTO_RECORDATORIO` | Un evento que te importa comienza pronto |
| `NOTA_PUBLICADA` | Un profesor subió una nota (Académico) |
| `CUOTA_RECORDATORIO` | Recordatorio mensual de pago de cuota (día 15, 9:00 a. m. VET) |
| `ALERTA_URGENTE` | Alerta urgente emitida por Dirección de Comunicación |

El `push_token` debe ser un **Expo Push Token**, con formato
`ExpoPushToken[...]`, obtenido mediante `expo-notifications` en el cliente.
`PUSH_PROVIDER=expo` activa el envío real; `mock` lo registra en el log.

### 3.4 Calendario

#### Endpoints de eventos

- **`POST /eventos`**
  - Roles: todos para PERSONAL; ADMIN/COMUNICADOR para OFICIAL; ADMIN para
    INSTITUCIONAL/FERIADO.
  - Body: `titulo`, `descripcion` (opcional), `tipo` (`OFICIAL` | `PERSONAL` |
    `INSTITUCIONAL` | `FERIADO`), `inicio_at`, `fin_at` (opcional),
    `dia_completo` (opcional), `lugar` (opcional) y `decanato_ids` (opcional).
- **`GET /eventos?desde=&hasta=&incluir_oficiales=&limit=&offset=`** — Rol:
  todos.
  - Lista los eventos dentro de un rango máximo de 90 días.
  - **Wire:** `{ items, total }`, con el conteo bajo las mismas claims.
  - `incluir_oficiales=todos` es el valor por defecto y corresponde al
    discovery.
  - `incluir_oficiales=agregados` corresponde a la agenda: tus PERSONAL, los
    OFICIALES de tu decanato agregados automáticamente, los OFICIALES globales
    en los que participas y los INSTITUCIONAL/FERIADO.
  - Los eventos incluyen `participo: boolean`.
- **`GET /eventos/:id`** — Rol: todos. Devuelve el detalle e incluye
  `participo`.
- **`PATCH /eventos/:id`** — Rol: dueño/ADMIN. Edita el evento sin cambiar su
  `tipo`.
- **`DELETE /eventos/:id`** — Rol: dueño/ADMIN. Elimina el evento.
- **`POST /eventos/:id/participar`** — Rol: todos. Agrega un evento OFICIAL a la
  agenda del usuario (`evento_participantes`). Devuelve 204 y es idempotente.
  Responde 404 si RLS no muestra el evento y 400 si no es OFICIAL.
- **`DELETE /eventos/:id/participar`** — Rol: todos. Quita el evento de la
  agenda. Devuelve 204 y es idempotente: eliminar 0 filas también devuelve 204.

#### Reglas por tipo de evento

- **`PERSONAL`**: lo crea cualquier usuario y solo lo ve su dueño.
- **`OFICIAL`**: lo crea ADMIN para cualquier audiencia o de forma global, o
  COMUNICADOR solo para su decanato. Se muestra según la audiencia. La agenda
  distingue dos casos:
  - **Con audiencia de decanato** (`decanato_ids` no vacío): aparece
    automáticamente en la agenda de los estudiantes de esos decanatos, sin
    `participar` y sin opción de quitarlo. Es fijo, como un institucional.
  - **Global** (`decanato_ids: []`): la agenda solo lo incluye si el usuario lo
    agrega mediante `participar`.
  - El recordatorio de un OFICIAL con audiencia llega a los participantes y a
    todos los usuarios de los decanatos de la audiencia. El de un OFICIAL global
    llega solo a los participantes.
- **`INSTITUCIONAL`**: representa fechas fijas del calendario académico. Solo lo
  crea ADMIN, sin audiencia y siempre global; aparece automáticamente en la
  agenda de todos.
- **`FERIADO`**: representa un día no laborable del calendario institucional,
  como recesos, puentes o efemérides. Tiene el mismo régimen que INSTITUCIONAL:
  solo ADMIN, global y sin audiencia. La diferencia es presentacional: la app lo
  pinta con su color propio, terracota.
- **Recordatorios automáticos estándar**: todos los eventos disparan dos avisos,
  `DIA_ANTES` y `PROXIMO`, sin selección manual.
  - Para eventos con hora: 24 h antes y 2 h antes de `inicio_at`.
  - Para eventos de todo el día (`dia_completo`): el día anterior a las
    9:00 a. m. y el mismo día a las 8:00 a. m., en hora VET
    (`America/Caracas`).
  - Para un OFICIAL global, el involucrado es el participante de la agenda. Para
    un OFICIAL con audiencia de decanato, incluye al participante y a los
    usuarios del decanato.
- **`lugar`**: campo opcional de hasta 120 caracteres para la ubicación del
  evento —aula, sala o edificio—. En PATCH, `lugar: null` lo limpia. En la
  respuesta circula como `lugar`, junto al resto de la entidad en camelCase.

### 3.5 Académico

Este módulo actúa como proxy a UNIMAR.

- **`GET /academico/perfil`**: perfil académico con `carrera`, `semestre`,
  `promedio` y `estatus`.
- **`GET /academico/materias?periodo=`**: materias del estudiante; devuelve una
  unión discriminada, descrita en la sección 5.
- **`GET /academico/materias/:id`**: detalle de una materia.
- **`GET /academico/pensum?carrera_id=`**: plan de estudios con prerequisitos.
- **`GET /academico/historial-medico`**: historial del propio estudiante; **ni el
  ADMIN puede verlo**.

> Todos los GET usan la identidad del JWT. El cliente **no** puede consultar
> datos de otra persona. El historial médico tiene acceso restringido por
> privacidad.

### 3.6 Sistema

Estos endpoints son para ingesta; la app no los utiliza.

- **`POST /sistema/notas`** — Auth: `X-API-Key`.
  - Simula la publicación de una nota.
  - Body: `materia_id`, `materia_nombre`, `cedula_estudiante`, `nota` y
    `periodo`.
  - `cedula_estudiante` admite el formato `V-20123456` o solo dígitos, y se
    normaliza. `nota` admite valores de 0 a 20.
  - Dispara `NOTA_PUBLICADA` al estudiante.

---

## 4. Convenciones de consumo

1. **Autenticación:** `Authorization: Bearer <JWT>` en todos los requests de
   negocio.
2. **Envoltorio:** éxito `{ data }`; error `{ error: { code, message } }`.
3. **Wire mixto:** request bodies en `snake_case`, respuestas de entidades en
   `camelCase` y fechas como strings ISO.
4. **Paginación:** `limit` (1-100, valor por defecto 20) y `offset` (valor por
   defecto 0).
5. **Errores típicos por código:**
   - `UNAUTHORIZED`: 401, token inválido o ausente.
   - `FORBIDDEN`: 403, rol insuficiente.
   - `BAD_REQUEST`: 400, validación Zod.
   - `NOT_FOUND`: 404.
   - `CONFLICT`: 409, conflicto con el estado actual del recurso.
   - `SERVICE_UNAVAILABLE`: 503, API UNIMAR caída o caché sin dato previo.

---

## 5. Conceptos de dominio que el cliente debe conocer

### Roles y jerarquía

El rol se deriva del JWT; la UI debe ocultar o mostrar acciones según ese rol.

**Escalera editorial:** `COMUNICADOR` (1) < `ADMIN` (2). `ADMIN` es la
**Dirección de Comunicación**, no el administrador de sistema.

**Roles lectores:** `ESTUDIANTE`, `PROFESOR` y `PERSONAL`.

- `PROFESOR` ve su decanato y el contenido global.
- `PERSONAL` no pertenece a un decanato: solo ve contenido global.
- `ADMIN_SISTEMA` es ortogonal a la editorial: administra usuarios, roles y
  adscripción decanal desde su consola propia (`/admin`) y **no** hereda
  permisos de `ADMIN`.

**Acciones actuales:**

- Solo `COMUNICADOR`/`ADMIN`: crear y editar comunicados y eventos oficiales.
- `COMUNICADOR`: además, crear y publicar directamente sus **Avisos de
  Decanato**.
- Solo `ADMIN`: aprobar, rechazar o publicar comunicados normales, y crear
  institucionales o feriados.
- `ADMIN_SISTEMA`: acceso exclusivo a `/admin` —directorio de usuarios,
  preaprovisionamiento, edición de rol/decanato y catálogo de roles—, sin acceso
  a las vistas editoriales ni estudiantiles.
- `ESTUDIANTE`: académico, cuotas y experiencia completa de la app.
- `PROFESOR` y `PERSONAL`: por ahora, la app muestra una pantalla única **“En
  desarrollo”** con cierre de sesión. No tienen funciones propias.
- Roles con app habilitada (`ESTUDIANTE`, `COMUNICADOR`, `ADMIN`): bandeja de
  notificaciones y eventos personales.
- Web: `COMUNICADOR` y `ADMIN` entran a `/gestion`; `ADMIN_SISTEMA` entra a
  `/admin`; los roles lectores se bloquean en el navegador.

### Audiencias: notificación frente a lectura

En eventos oficiales y en la **notificación/destacado** de comunicados, la
ausencia de audiencia significa alcance global.

En los comunicados normales, esa segmentación ya no restringe la lectura. En los
avisos, el emisor es la autoridad y no hay pivote de audiencia. El cliente debe
representar el destino —por ejemplo, «Toda la universidad»— sin prometer que un
comunicado segmentado sea privado.

### Materias con unión discriminada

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

La UI debe renderizar según `es_actual`, sin asumir campos comunes.

### Notificaciones y push

- El registro del dispositivo —token Expo— debe ocurrir **después del login** y
  en cada arranque para refrescar `ultimo_uso_at`.
- Al recibir un push, el `data` del payload incluye `tipo` y `referencia_id`
  para hacer **deep-link**. Por ejemplo: `COMUNICADO_PUBLICADO` abre la pantalla
  del comunicado; `EVENTO_OFICIAL_CREADO`, el evento; `NOTA_PUBLICADA`, la
  materia.
- El token Expo está ligado al dispositivo físico, no al usuario. Si un usuario
  distinto inicia sesión en el mismo dispositivo —caso típico al probar varios
  usuarios en un equipo—, el BFF **reasigna** el token automáticamente al nuevo
  usuario mediante la función SECURITY DEFINER `public.reasignar_dispositivo`.
- El endpoint siempre responde `201` con el dispositivo vinculado al usuario
  activo. Ningún usuario queda sin notificaciones por una reasignación pendiente.

### Calendario

Los eventos `PERSONAL` son privados y solo los ve su dueño. Los `OFICIAL` se
muestran según la audiencia. El cliente puede mezclar ambos en una sola vista de
agenda.

---

## 6. Decisiones iniciales del cliente móvil

> **Contexto histórico:** esta sección conserva el stack y la hoja de ruta
> propuestos al iniciar el cliente. No es una lista de pendientes actuales: el
> monorepo ya contiene la implementación móvil en `mobile/`.

### Stack propuesto en el handoff original

El backend ya estaba preparado para **React Native + Expo**:

- **Push:** los Expo Push Tokens de `expo-notifications` son exactamente lo que
  el backend espera en `POST /dispositivos`. Con `PUSH_PROVIDER=expo`, el BFF
  envía a la Expo Push API.
- **Entorno:** Expo simplifica builds, gestión de notificaciones y el SDK
  unificado, algo especialmente útil en una tesis donde el tiempo de setup es
  importante.

### Opciones consideradas al arrancar el cliente

| Tema | Planteamiento registrado |
|------|--------------------------|
| Navegación | React Navigation (stack + tabs), recomendado en el handoff original |
| Estado global | Zustand / React Query (para caché de API y bandeja) |
| Persistencia del token | Expo SecureStore en nativo; la web no tiene persistencia segura a propósito |
| Deep-links de push | `expo-notifications` → `linking` de React Navigation |
| Render de Markdown (cuerpo de comunicados) | `react-native-markdown-display` |
| Manejo de `stale` en Académico | React Query: usar la bandera `stale` para refresco en segundo plano |

### Hoja de ruta sugerida en el handoff original

1. **Esqueleto + auth:** login, guardado del JWT y cliente HTTP con header
   Bearer.
2. **Notificaciones:** registro de dispositivo, bandeja y marcado de leídas.
3. **Comunicados:** feed de visibles, detalle y gestión para COMUNICADOR/ADMIN:
   crear, revisar y adjuntar.
4. **Calendario:** vista de agenda oficial y personal, y creación/edición de
   eventos.
5. **Académico:** perfil, materias discriminadas, pénsum e historial médico.

---

## 7. Recursos adicionales en el repositorio

- [ARCHITECTURE.md](../ARCHITECTURE.md): documento de arquitectura completo con
  decisiones, esquema RLS y roadmap.
- [Registro E2E de notificaciones](e2e-notificaciones.md): usuarios mock, pasos
  ejecutados y resultados observados durante la verificación.
- [docs/graphify-god-nodes.md](graphify-god-nodes.md): análisis de las
  abstracciones centrales del backend —UnitOfWork, Claims y DbTx—.
- [graphify-out/graph.html](../graphify-out/graph.html): grafo interactivo del
  código, si existe.

---

## 8. Checklist de comprensión

1. Puedes armar un `POST /auth/login` y extraer el token.
2. Sabes que todos los demás requests de negocio llevan
   `Authorization: Bearer <token>`.
3. Distingues `data` de `error` en las respuestas.
4. Comprendes el wire mixto: bodies en `snake_case`, respuestas en `camelCase` y
   fechas ISO.
5. Sabes que un comunicado o evento con `decanato_ids: []` es **global**.
6. Sabes que `materias` devuelve dos formas según `es_actual`.
7. Sabes cómo registrar el token Expo y que el BFF lo reasigna al usuario activo.
8. Sabes qué endpoints usan `X-API-Key` en lugar de JWT: solo los de sistema.
