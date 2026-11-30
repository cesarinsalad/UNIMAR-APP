# Plan de implementación: pénsum como atributo del estudiante y nivel de segmentación

> **Estado:** **implementado**.
> **Fecha:** 2026-11-27.
> **Contexto:** migraciones aplicadas en local; este plan queda como registro de
> diseño.
> **Alcance:** Identidad (atributo del estudiante), Comunicaciones (segmentación
> de comunicados y avisos), Notificaciones (fan-out), consola mobile y
> migraciones PostgreSQL. No incluye cambios al calendario, que sigue
> segmentando solo por decanato.

---

## Contenido

1. [Objetivo](#1-objetivo)
2. [Decisión de modelo](#2-decisión-de-modelo-la-más-importante)
3. [Catálogo de planes](#3-catálogo-de-planes-fuente)
4. [Migraciones](#4-migraciones)
5. [Backend: Identidad](#5-backend-identidad)
6. [Backend: Comunicaciones](#6-backend-comunicaciones)
7. [Backend: Notificaciones](#7-backend-notificaciones-fan-out)
8. [Mobile: Identidad](#8-mobile-identidad)
9. [Mobile: Comunicaciones](#9-mobile-comunicaciones)
10. [Seeds y datos demo](#10-seeds-y-datos-demo)
11. [Pruebas](#11-pruebas)
12. [Documentación](#12-documentación)
13. [Orden de ejecución](#13-orden-de-ejecución-recomendado)
14. [Riesgos y decisiones operativas](#14-riesgos-y-decisiones-operativas)
15. [Criterios de aceptación](#15-criterios-de-aceptación)

---

## 1. Objetivo

Incorporar el **pénsum (plan de estudios)** como atributo académico del perfil
`ESTUDIANTE` y como filtro opcional de audiencia, al mismo nivel que carrera y
trimestre:

- `Ingeniería de Sistemas` → planes `17-5` (viejo) y `17-6` (nuevo).
- `Administración` → `11-4` / `11-5`.
- `Contaduría Pública` → `12-4` / `12-5`.
- etc.

Un estudiante pertenece a **un** plan de su carrera. Un comunicado o aviso puede
dirigirse a uno o varios planes, y el fan-out, el destacado, las estadísticas de
alcance y la RLS de los avisos deben respetarlo.

---

## 2. Decisión de modelo (la más importante)

### Recomendación: pénsum como atributo del perfil y filtro opcional independiente

El pénsum es un atributo del perfil `ESTUDIANTE` (igual que `carrera_id` y
`trimestre`) y un filtro opcional de audiencia. **No reemplaza a la carrera**:
la refina.

**Reglas:**

1. Todo pénsum pertenece a una carrera (`pensums.carrera_id`).
2. `usuario_perfiles.pensum_id` es nullable: un estudiante puede tener carrera
   conocida y pénsum desconocido (dato histórico o API universitaria que aún no
   lo envía).
3. Si el perfil tiene `pensum_id`, su `carrera_id` debe ser la del pénsum
   (integridad con FK compuesta).
4. En la audiencia:
   - **Solo pénsums:** se alcanza a los estudiantes de esos planes (el plan ya
     identifica la carrera).
   - **Solo carreras:** se alcanza a todos los planes de esas carreras.
   - **Carreras + pénsums:** se exige coherencia; cada pénsum seleccionado debe
     pertenecer a una de las carreras seleccionadas. Si no, `400`.
5. La UI agrupa los pénsums por carrera. Si hay carreras seleccionadas, solo
   muestra los pénsums de esas carreras; si no, muestra todos los de los
   decanatos activos.

### Alternativa más estricta (no recomendada)

Exigir que elegir pénsum requiera elegir primero una carrera. Es más fácil de
validar, pero agrega fricción y hace imposible segmentar “todos los `17-6`” sin
elegir también `Ingeniería de Sistemas`. Si se elige esta variante, cambian solo
tres puntos: validación backend, trigger de integridad y visibilidad del selector
en mobile.

El resto del plan asume la **recomendación**.

---

## 3. Catálogo de planes (fuente)

La **fuente de verdad funcional** es el catálogo oficial de Control de Estudios
ya versionado en `mobile/assets/pensum/*.md` (17 planes). Se replica en una tabla
`pensums` para que el BFF pueda validar y segmentar sin depender del cliente.

| Carrera (ID canónico) | Código | Nombre para la UI |
| --- | --- | --- |
| Artes, mención Diseño Gráfico (1) | `15-6` | Licenciatura en Artes (Diseño Gráfico) 15-6 |
| Artes, mención Diseño Gráfico (1) | `15-7` | Licenciatura en Artes (Diseño Gráfico) 15-7 |
| Idiomas Modernos (2) | `07-A` | Idiomas Modernos 07-A |
| Idiomas Modernos (2) | `07-B` | Idiomas Modernos 07-B |
| Psicología, mención Intervención Social (3) | `26-0` | Psicología, mención Intervención Social 26-0 |
| Educación Integral (4) | `ÚNICO` | Licenciatura en Educación Integral |
| Comunicación Social (5) | `27-0` | Comunicación Social, mención Audiovisual 27-0 |
| Comunicación Social (5) | `30-0` | Comunicación Social, mención Empresarial 30-0 |
| Turismo (6) | `ÚNICO` | Licenciatura en Turismo |
| Derecho (7) | `09-6` | Derecho 09-6 |
| Administración (8) | `11-4` | Administración 11-4 |
| Administración (8) | `11-5` | Administración 11-5 |
| Contaduría Pública (9) | `12-4` | Contaduría Pública 12-4 |
| Contaduría Pública (9) | `12-5` | Contaduría Pública 12-5 |
| Ingeniería de Sistemas (10) | `17-5` | Ingeniería de Sistemas 17-5 |
| Ingeniería de Sistemas (10) | `17-6` | Ingeniería de Sistemas 17-6 |
| Ingeniería Industrial (11) | `28-0` | Ingeniería Industrial 28-0 |

**Notas:**

- `ÚNICO` se usa para carreras cuyo Markdown no declara versión.
- Los IDs de `carreras` son los canónicos de la migración
  `20261121130000_segmentacion_carreras_trimestres.sql`.
- El catálogo `pensums` es de segmentación, **no** es el contenido curricular.
  El contenido sigue en `mobile/assets/pensum` y en `/academico/pensum`.
- Mantener ambos catálogos sincronizados es una tarea operativa: si Control de
  Estudios publica un plan nuevo, se agrega al Markdown, se regenera el TS y se
  agrega la fila SQL.

---

## 4. Migraciones

Se proponen **dos migraciones** para que el catálogo/atributo y la segmentación
puedan revisarse por separado.

### 4.1. `20261127120000_pensum_catalogo_atributos.sql`

#### a) Tabla del catálogo

```sql
CREATE TABLE IF NOT EXISTS public.pensums (
  id          int  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  carrera_id  int  NOT NULL REFERENCES public.carreras(id) ON DELETE RESTRICT,
  codigo      text NOT NULL,
  nombre      text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pensums_carrera_codigo_unique UNIQUE (carrera_id, codigo),
  -- Necesario como destino de la FK compuesta (id, carrera_id).
  CONSTRAINT pensums_id_carrera_unique UNIQUE (id, carrera_id)
);

CREATE INDEX IF NOT EXISTS idx_pensums_carrera
  ON public.pensums (carrera_id);
```

Seed idempotente con IDs explícitos (`OVERRIDING SYSTEM VALUE`), siguiendo el
patrón de `carreras`, y `setval` al final. Insertar solo si la carrera existe y
el `(carrera_id, codigo)` no existe.

#### b) RLS del catálogo

Igual que `carreras`:

```sql
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pensums TO app_bff;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_bff;
ALTER TABLE public.pensums ENABLE ROW LEVEL SECURITY;

CREATE POLICY pensums_select ON public.pensums
  FOR SELECT TO app_bff USING (true);

-- INSERT/UPDATE/DELETE solo en modo sistema (sin claims), como carreras.
```

#### c) Atributo en `usuarios` y `usuario_perfiles`

```sql
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS pensum_id int;

ALTER TABLE public.usuarios
  DROP CONSTRAINT IF EXISTS usuarios_pensum_carrera_fk;
ALTER TABLE public.usuarios
  ADD CONSTRAINT usuarios_pensum_carrera_fk
  FOREIGN KEY (pensum_id, carrera_id)
  REFERENCES public.pensums (id, carrera_id)
  -- MATCH SIMPLE (default): si pensum_id es NULL, no exige nada.
  ;

ALTER TABLE public.usuarios
  DROP CONSTRAINT IF EXISTS usuarios_pensum_requiere_carrera;
ALTER TABLE public.usuarios
  ADD CONSTRAINT usuarios_pensum_requiere_carrera
  CHECK (pensum_id IS NULL OR carrera_id IS NOT NULL);
```

Repetir exactamente para `usuario_perfiles`.

**Por qué no `MATCH FULL`:** bloquearía el caso legítimo “carrera conocida,
pénsum aún desconocido”. Con `MATCH SIMPLE` + CHECK se permite `(carrera, NULL)`
y se prohíbe `(NULL, pensum)`.

**Índices parciales:**

```sql
CREATE INDEX idx_usuarios_pensum ON public.usuarios (pensum_id)
  WHERE pensum_id IS NOT NULL;
CREATE INDEX idx_usuario_perfiles_pensum ON public.usuario_perfiles (pensum_id)
  WHERE pensum_id IS NOT NULL;
```

#### d) Disparadores existentes

Actualizar en la misma migración:

1. `public.crear_perfil_inicial_usuario()`: copiar también `NEW.pensum_id` al
   insertar el perfil inicial.
2. `public.proteger_campos_admin_usuario()`: agregar
   `NEW.pensum_id IS DISTINCT FROM OLD.pensum_id` a la lista de campos que solo
   `ADMIN_SISTEMA` puede modificar. Un estudiante no puede autoasignarse un plan
   con claims propios.

#### e) Backfill

**No hacer backfill heurístico.** No hay forma de saber si un estudiante de
Sistemas cursa `17-5` o `17-6` sin la fuente universitaria. Los estudiantes
existentes quedan con `pensum_id = NULL` hasta su próximo login. Mientras tanto:

- Reciben comunicados/avisos **sin** filtro de pénsum.
- No reciben avisos dirigidos a un pénsum específico.
- Se pueden auditar con esta consulta:

```sql
SELECT u.cedula, u.nombre, u.carrera_id
  FROM usuarios u
  JOIN roles r ON r.id = u.rol_id
 WHERE r.nombre = 'ESTUDIANTE'
   AND u.carrera_id IS NOT NULL
   AND u.pensum_id IS NULL;
```

---

### 4.2. `20261127130000_segmentacion_pensum.sql`

#### a) Tabla pivote

```sql
CREATE TABLE IF NOT EXISTS public.comunicado_audiencia_pensums (
  comunicado_id uuid NOT NULL REFERENCES public.comunicados(id) ON DELETE CASCADE,
  pensum_id     int  NOT NULL REFERENCES public.pensums(id),
  PRIMARY KEY (comunicado_id, pensum_id)
);

CREATE INDEX IF NOT EXISTS idx_audiencia_pensums_pensum
  ON public.comunicado_audiencia_pensums (pensum_id);

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.comunicado_audiencia_pensums TO app_bff;

ALTER TABLE public.comunicado_audiencia_pensums ENABLE ROW LEVEL SECURITY;
```

**Políticas:**

- `SELECT`: `USING (true)`.
- `INSERT`: espejo de `audiencia_carreras_insert`:
  - `rol_editorial() >= 1`.
  - ADMIN solo sobre `COMUNICADO`.
  - Autor del comunicado y que el pénsum pertenezca a una carrera cuyo
    `decanato_id` sea el del claim (para COMUNICADOR/aviso).
- `DELETE`: espejo de `audiencia_carreras_delete` (ADMIN sobre `COMUNICADO` o
  autor).

#### b) Trigger de coherencia jerárquica

Función `public.comunicado_audiencia_pensums_validar()` (BEFORE INSERT/UPDATE):

1. Resolver `c.tipo`, `c.decanato_emisor_id` del comunicado.
2. Resolver `p.carrera_id` y `car.decanato_id` del pénsum.
3. Si es `AVISO_DECANATO`: el decanato del pénsum debe ser el emisor.
4. Si es `COMUNICADO`: el decanato del pénsum debe estar en
   `comunicado_audiencias`.
5. Si el comunicado tiene carreras declaradas
   (`comunicado_audiencia_carreras` no vacío), la carrera del pénsum debe estar
   entre ellas. Esto evita combinaciones imposibles del tipo
   “carrera Industrial + pénsum 17-6 (Sistemas)”.
6. Si no hay carreras declaradas, cualquier pénsum del decanato es válido
   (modelo independiente recomendado).

#### c) RLS de lectura de avisos

Recrear `comunicados_select` (la versión vigente es la de
`20261121180000_usuario_perfiles_roles_mixtos.sql`) agregando, dentro de la rama
`AVISO_DECANATO`, el mismo patrón de carrera/trimestre:

```sql
AND (
  NOT EXISTS (
    SELECT 1 FROM public.comunicado_audiencia_pensums cap
     WHERE cap.comunicado_id = comunicados.id
  )
  OR EXISTS (
    SELECT 1 FROM public.comunicado_audiencia_pensums cap
     WHERE cap.comunicado_id = comunicados.id
       AND cap.pensum_id = NULLIF(auth.jwt() ->> 'pensum_id', '')::int
  )
)
```

Consecuencia: un estudiante sin `pensum_id` en el JWT no ve avisos restringidos
a un plan. Es la dirección segura (no hay fuga); hasta que vuelva a iniciar
sesión no recibirá esos avisos.

#### d) Denominadores de audiencia

`public.audiencia_comunicado(p_id)` es la fuente única desde
`20261121180000`; `alcance_comunicados` y `estadisticas_comunicado` la invocan.
Solo hay que recrear `audiencia_comunicado`:

- Rama `AVISO_DECANATO`:
  - `NOT EXISTS (pensums) OR up.pensum_id = ANY(...)`.
- Rama `COMUNICADO`:
  - Refinamiento por decanato, análogo a carreras: si el comunicado tiene
    pénsums del decanato del perfil, el perfil debe coincidir con uno; si ese
    decanato no tiene pénsums seleccionados, pasa completo.

No se tocan `alcance_comunicados` ni `estadisticas_comunicado`; ya delegan.

---

## 5. Backend: Identidad

### 5.1. Claims y JWT

- `src/shared/security/jwt.ts`
  - `Claims.pensum_id?: number | null`
  - `sign()`: `pensum_id: claims.pensum_id ?? null`
  - `verify()`: aceptar número o null, default null.

### 5.2. Dominio

- `src/modules/identidad/domain/ports.ts`
  - `PerfilUniversitario.pensumCodigo?: string | null` (código oficial, p. ej.
    `17-6`; el adapter universitario no necesita conocer IDs internos).
  - `Usuario.pensumId: number | null`.
  - `PerfilUsuario.pensumId: number | null` + `pensumCodigo` y `pensumNombre`
    (join de lectura para la UI).
  - `IPensumRepository { listar(tx, carreraId?): Promise<Pensum[]> }`.
- `src/modules/identidad/domain/pensum.ts`
  - `Pensum { id, carreraId, codigo, nombre }`.
- `src/modules/identidad/domain/administracion.ts`
  - `PerfilUsuario` gana `pensumId`, `pensumCodigo`, `pensumNombre`.

### 5.3. Caso de uso de catálogo

- `src/modules/identidad/application/listarPensums.ts`
  - Espejo de `ListarCarreras`: `uow.runAs(claims, ...)`.
- `src/modules/identidad/infrastructure/postgresPensumRepository.ts`
  - `SELECT id, carrera_id, codigo, nombre FROM pensums ... ORDER BY carrera_id, codigo`.
- `src/modules/identidad/http/pensumsRoutes.ts`
  - `GET /pensums?carrera_id=` autenticado, `{ data: [...] }`.
- `src/modules/identidad/index.ts` y `src/server.ts` / `src/app.ts`
  - Exportar, instanciar y montar en `/api/v1/pensums`.

> No confundir `GET /pensums` (catálogo de segmentación) con
> `GET /academico/pensum?carrera_id=` (contenido curricular).

### 5.4. AuthService

`src/modules/identidad/application/authService.ts`:

- `LoginResult.usuario` agrega `pensum_id: number | null`.
- `construirResultado` firma `pensum_id: activo.pensumId` y lo devuelve en el
  wire.

### 5.5. Repositorio de usuarios

`src/modules/identidad/infrastructure/postgresUsuarioRepository.ts`:

- `UsuarioRow`, `PerfilRow`: `pensum_id`; `PerfilRow` además `pensum_codigo`,
  `pensum_nombre`.
- `SELECT_PERFILES_POR_USUARIOS`: `LEFT JOIN pensums p ON p.id = up.pensum_id`
  y proyectar `p.codigo`, `p.nombre`.
- `mapPerfilRow`, `obtenerUsuarioConPerfiles`: mapear `pensumId`.
- `upsertDesdePerfil`:
  1. Resolver el código a id:
     ```sql
     SELECT id FROM pensums WHERE carrera_id = $1 AND codigo = $2
     ```
     Si no existe o no hay carrera, `pensumId = null` (no bloquear el login).
  2. Insertar `pensum_id` en `usuarios`.
  3. Sincronizar el perfil `ESTUDIANTE`:
     - Si la carrera cambió, reemplazar el pénsum por el nuevo (o NULL).
     - Si la carrera no cambió y llega pénsum, actualizarlo.
     - Si no llega pénsum, conservar el existente.
  4. Al espejar el perfil principal en `usuarios`, incluir `pensum_id`.
- `actualizarUsuario` (ADMIN_SISTEMA): si cambia el decanato, limpiar también
  `pensum_id` (junto con la lógica actual que limpia `carrera_id`).
- `crearUsuario`: sin pénsum (el perfil nace sin datos académicos, como hoy).

### 5.6. Mock de autenticación

`src/modules/identidad/infrastructure/mockUniversityAuthService.ts`:

- Agregar `pensumCodigo?: string | null` a `MockUsuario` y al `PerfilUniversitario`
  devuelto.
- Asignar:
  - César García (Sistemas, trimestre 12) → `17-6`.
  - Elena Egresada (Sistemas) → `17-5`.
  - Bruno OtraEscuela (Administración) → `11-5`.
  - Resto → null.

---

## 6. Backend: Comunicaciones

### 6.1. Dominio

`src/modules/comunicaciones/domain/comunicado.ts`:

- `Comunicado.pensumIds: number[]` (`[]` = todos los planes).
- `CrearComunicadoInput.pensumIds?: number[]`.
- `EditarComunicadoInput` lo hereda como parcial.

`src/modules/comunicaciones/domain/ports.ts`:

- `FiltroListadoComunicados.pensumId?: number`.
- `IComunicadoRepository`:
  - `agregarAudienciaPensums(tx, comunicadoId, pensumIds)`.
  - `obtenerCarrerasDePensums(tx, pensumIds): Promise<Map<number, { carreraId; decanatoId }>>`.
  - `actualizar(... input.pensumIds?: number[])`.

### 6.2. Validación jerárquica

`src/modules/comunicaciones/application/validarAudiencia.ts`:

- Nueva `validarPensumsEnCarreras({ tx, repo, pensumIds, carreraIds, decanatosPermitidos, esRestringidoDecanatoPropio })`.
- **Reglas:**
  1. `pensumIds` vacío → no-op.
  2. Sin decanatos permitidos → `400` (“Selecciona al menos un decanato antes
     de elegir pensum”).
  3. Todo pénsum debe existir.
  4. Su carrera debe pertenecer a un decanato permitido.
  5. Si `carreraIds` no está vacío, su carrera debe estar en `carreraIds`.
- Mensajes de error específicos para COMUNICADOR (“solo planes de tu decanato”).

### 6.3. Casos de uso

- `crearComunicado.ts`:
  - `const pensumIds = [...new Set(input.pensumIds ?? [])]`.
  - Validar después de carreras.
  - `repo.agregarAudienciaPensums` después de carreras (el trigger exige que
    las carreras ya existan).
  - El `buscarPorId` final ya devuelve `pensumIds`.
- `editarComunicado.ts`:
  - `pensumIds` opcional, deduplicado.
  - `pensumsEfectivos = pensumIds ?? existente.pensumIds`.
  - Validar si cambió el decanato, la carrera o el pénsum y hay pénsums
    efectivos.
  - Pasar `pensumIds` al repo.
- `publicarComunicado.ts` y `aprobarComunicado.ts`:
  - Emitir `pensumIds: actualizado.pensumIds` en `COMUNICADO_PUBLICADO`.

### 6.4. Repositorio Postgres

`src/modules/comunicaciones/infrastructure/postgresComunicadoRepository.ts`:

- `ComunicadoRow.pensum_ids?: number[]`.
- `BASE_SELECT`: subquery `ARRAY(...) AS pensum_ids`, con `COALESCE(..., '{}')`.
- `mapRow`: `pensumIds: row.pensum_ids ?? []`.
- `construirWhere`: filtro estricto `pensumId` con `EXISTS` sobre
  `comunicado_audiencia_pensums`.
- `agregarAudienciaPensums`: `INSERT ... unnest($2::int[]) ON CONFLICT DO NOTHING`.
- `obtenerCarrerasDePensums`:
  ```sql
  SELECT p.id, p.carrera_id, c.decanato_id
    FROM pensums p
    JOIN carreras c ON c.id = p.carrera_id
   WHERE p.id = ANY($1::int[])
  ```
- `actualizar`: orden obligatorio para respetar triggers:
  1. Si cambian pénsums o carreras: borrar pénsums.
  2. Si cambian carreras: borrar carreras.
  3. Si cambian decanatos: borrar e insertar decanatos.
  4. Insertar carreras.
  5. Insertar pénsums.
  6. Trimestres (sin cambio).

### 6.5. HTTP

`src/modules/comunicaciones/http/schemas.ts`:

- `crearComunicadoSchema.pensum_ids: z.array(z.number().int().positive()).default([])`.
- `editarComunicadoSchema.pensum_ids?: number[]`.
- `listarComunicadosQuerySchema.pensum_id?: number` (coerce).

`comunicadosRoutes.ts`: pasar `pensumIds` / `pensumId` en POST, PATCH y GET.

`listarComunicados.ts`: agregar `pensumId` al tipo de filtro y al passthrough.

---

## 7. Backend: Notificaciones (fan-out)

`src/shared/kernel/eventos.ts`:

- `EventoComunicadoPublicado.pensumIds?: number[]`.

`src/modules/notificaciones/application/fanOutComunicadoPublicado.ts`:

- `resolveDestinatarios(..., pensumIds, ...)`.
- Fast path solo si `carreraIds`, `pensumIds` y `trimestres` están vacíos.
- Bloque SQL análogo a carreras:
  - Solo estudiantes: `up.pensum_id = ANY($n::int[])`.
  - Mixto (COMUNICADO): refinamiento por decanato, para que un decanato sin
    pénsums seleccionados pase completo.
- Deduplicación por `usuario_id` se mantiene.

`fanOut.test.ts` y `fanOut.integration.test.ts`: nuevos casos.

---

## 8. Mobile: Identidad

- `mobile/src/shared/lib/jwt.ts`: `JwtClaims.pensum_id?: number | null` y
  validación en `isJwtClaims`.
- `mobile/src/features/identidad/types.ts`:
  - `PerfilUsuario.pensumId?`, `pensumCodigo?`, `pensumNombre?`.
  - `Usuario.pensum_id?: number | null`.
- `mobile/src/features/identidad/store/sesion.store.ts`:
  - `usuarioFromClaims` mapea `pensum_id`.
- `mobile/src/features/identidad/api/pensums.api.ts` + `hooks/usePensums.ts`:
  - `GET /pensums`, `staleTime` 24 h, query key `['pensums']`.
- UI:
  - `TarjetaIdentidad`: nueva prop `pensumCodigo?: string | null`; mostrar en la
    línea secundaria: `Carrera · Pensum 17-6`.
  - `SelectorPerfilSheet.subtituloPerfil`: agregar `· Pensum ${codigo}` cuando
    exista.
  - `mobile/app/(app)/(tabs)/perfil.tsx`: pasar `perfilActivo?.pensumCodigo`.

No se agrega el pénsum al formulario de ADMIN_SISTEMA: hoy ese formulario no
edita carrera ni trimestre, y la fuente académica es la universidad.

---

## 9. Mobile: Comunicaciones

### 9.1. Tipos y API

- `mobile/src/features/comunicaciones/types.ts`:
  - `Comunicado.pensumIds?: number[]`.
- `mobile/src/features/comunicaciones/api/comunicados.api.ts`:
  - `InputComunicado.pensumIds?: number[]`.
  - `FiltroComunicados.pensumId?: number`.
  - POST: `pensum_ids`; PATCH: `pensum_ids`; GET: `pensum_id`.

### 9.2. Formulario y estado

- `AsistenteComunicado.tsx`:
  - `pensumIds` como estado inicial (`datosIniciales?.pensumIds ?? []`).
  - Serialización para el cálculo de `dirty`.
  - En guardado: `pensumsFinales` = filtrar por decanatos activos y, si hay
    carreras, por carreras seleccionadas.
  - Pasar a `PasoDetallesComunicado` y a los payloads.

- `hooks/formulario.ts`:
  - Validar `pensumIds` (enteros positivos).
  - `filtrarPensumsPorCarreras(pensumIds, carreraIds, pensums)`:
    - `carreraIds` vacío → conservar todos (modelo independiente).
    - Si hay carreras → conservar solo pénsums cuya `carreraId` esté incluida.
  - Función auxiliar para filtrar por decanatos usando `carreras`.

### 9.3. Selector

Nuevo `mobile/src/features/comunicaciones/components/SelectorPensums.tsx`:

- Misma piel que `SelectorCarreras` (`SelectTrigger` + `HojaInferior`).
- Props:
  - `seleccionados: readonly number[]`
  - `pensumsDisponibles: readonly { id, carreraId, codigo, nombre }[]`
  - `carreras: readonly CarreraAudiencia[]`
  - `onChange`
  - `disabled`
  - `descripcion`
- Agrupa por carrera; muestra `nombre` y el código como detalle.
- Opción “Todos los pensums” (`[]`).
- Si hay carreras seleccionadas, solo lista los pénsums de esas carreras.
- Si no hay pénsums para el decanato, no renderizar el bloque.

### 9.4. Paso de detalles

`PasoDetallesComunicado.tsx`:

- Nuevas props `pensums`, `pensumIds`, `onCambiarPensums`.
- Bloque “Pensum (opcional)” entre Carreras y Trimestre.
- Solo visible si `nivel1Valido` y hay pénsums disponibles.
- Descripción específica para aviso (“limita la lectura a un plan”) y para
  comunicado (“filtra a quién se notifica”).

### 9.5. Consola de gestión

`mobile/src/pantallas/gestion/ComunicadosSeccion.tsx`:

- Estado `pensumFiltro`.
- `Select` de pénsum, con opciones filtradas por decanato y carrera activos.
- Pasar `pensumId` al filtro de `useMisComunicados`/API.
- Chip de “filtros activos” y “limpiar”.

### 9.6. Ayuda

`mobile/src/features/ayuda/datos/catalogo.ts`:

- Actualizar los textos que hoy dicen “carreras y trimestres” para incluir
  “pensums”. Revisar tests de catálogo.

---

## 10. Seeds y datos demo

`supabase/seed.sql`:

1. Insertar el catálogo `pensums` espejo (idempotente) si no se hizo solo en la
   migración.
2. Asignar planes a los usuarios demo:
   - César (`V-30065516`) → `17-6`.
   - Elena (`V-25123456`) → `17-5`.
   - Generador de 12 estudiantes por decanato: asignar el primer plan de su
     carrera (o dejar null si no tiene carrera, p. ej. Postgrado).
3. Actualizar tanto `usuarios` como `usuario_perfiles` para que el seed quede
   coherente (el trigger ya corrió).
4. Sembrar un aviso de prueba con `pensum_id = 17-5` y otro con `17-6` para la
   demo E2E, si se desea.

---

## 11. Pruebas

### Pruebas unitarias del backend

- `jwt.test.ts`: `pensum_id` se firma y verifica; ausente → null.
- `authService.test.ts`: login devuelve `pensum_id` y claims.
- `listarPensums.test.ts`: catálogo y filtro por carrera.
- `comunicados.test.ts`: crear/editar con pénsums; validación de coherencia.
- `fanOut.test.ts`: destinatarios por pénsum, mixto y fast path.
- `adminUsuarios.test.ts`: fixtures de `PerfilUsuario` con pénsum.

### Pruebas de integración del backend (RLS + SQL)

- `segmentacion.integration.test.ts`:
  - Aviso con pénsum: lee el estudiante del plan correcto; no lee el del otro
    plan ni el que tiene `pensum_id` null.
  - Aviso con carrera + pénsum: intersección.
  - Comunicado con pénsum: lectura abierta; audiencia/fan-out solo del plan.
  - Multi-decanato: el decanato sin pénsums seleccionados pasa completo.
  - Filtros `listar`/`contar` por `pensumId`.
  - `alcance_comunicados` y `estadisticas_comunicado` con denominador correcto.
- `rls.integration.test.ts`:
  - Un estudiante no puede modificar su `pensum_id` con claims propios.
  - Un COMUNICADOR no puede insertar un pénsum de otro decanato.
  - FK compuesta rechaza pénsum de otra carrera.
- `fanOut.integration.test.ts`: push/notificaciones solo a los perfiles que
  coinciden.

### Pruebas en mobile

- `formulario.test.ts`: validación y `filtrarPensumsPorCarreras`.
- `SelectorPensums.test.tsx`: agrupación, “todos”, filtrado por carrera.
- `PasoDetallesComunicado.test.tsx`: bloque visible/oculto y descripciones.
- `comunicados.api.test.ts`: `pensum_ids` en POST/PATCH y `pensum_id` en GET.
- `sesion.store.test.ts`: claim `pensum_id`.
- `TarjetaIdentidad.test.tsx` y `SelectorPerfilSheet.test.tsx`: plan visible.
- Fixtures de `FormularioUsuarioAdmin.test.tsx` si se vuelven obligatorios los
  campos nuevos de `PerfilUsuario`.

### Comandos

```bash
npm run typecheck && npm run lint && npm test
npx supabase start && npx supabase migration up
npm run test:db          # con RUN_DB_TESTS=1 interno y el GRANT de auth
cd mobile && npm run typecheck && npm run lint && npm test
```

---

## 12. Documentación

- `AGENTS.md`: cambiar “segmentación jerárquica de 3 niveles” por la descripción
  de 4 filtros (decanato, carrera, pénsum, trimestre/egresados) y mencionar
  `/pensums`.
- `ARCHITECTURE.md`:
  - Esquema: `pensums`, `usuario_perfiles.pensum_id`,
    `comunicado_audiencia_pensums`.
  - Reglas de audiencia y RLS.
  - Aclarar que el calendario sigue solo por decanato.
- `docs/onboarding-frontend.md`:
  - `GET /pensums`.
  - `pensum_ids` en POST/PATCH de comunicados.
  - `pensum_id` en GET de comunicados.
  - `pensum_id` en claims/login y en `PerfilUsuario`.
- `PRODUCT.md` (opcional): mencionar el nuevo criterio de segmentación.

---

## 13. Orden de ejecución recomendado

1. **Migración 1** (catálogo + columnas + triggers). Es aditiva y compatible con
   el código actual.
2. **Migración 2** (pivot + RLS + `audiencia_comunicado`).
3. **Backend Identidad** (claims, catálogo, repo, mock).
4. **Backend Comunicaciones** (dominio, repo, casos de uso, HTTP).
5. **Backend Notificaciones** (evento + fan-out).
6. **Tests backend** + `test:db`.
7. **Mobile Identidad** (tipos, store, hook, tarjeta).
8. **Mobile Comunicaciones** (selector, formulario, API, consola).
9. **Seeds y datos demo**.
10. **Docs y validación final**.

En despliegue real: aplicar las dos migraciones y desplegar el BFF antes de
publicar la app. Los clientes viejos siguen funcionando porque
`pensum_ids` tiene default `[]` y los campos nuevos de respuesta se ignoran. Los
estudiantes deben **volver a iniciar sesión** para que el JWT incluya
`pensum_id`.

---

## 14. Riesgos y decisiones operativas

1. **Sesiones previas sin `pensum_id`**: no ven avisos segmentados por plan
   hasta volver a iniciar sesión. No hay fuga; es el comportamiento seguro.
2. **Datos históricos sin plan**: quedan fuera de los segmentos por pénsum. Se
   recomienda un aviso a Control de Estudios y una consulta de auditoría.
3. **Sincronización del catálogo**: los 17 planes vienen de
   `mobile/assets/pensum/*.md`. Si se agrega un plan nuevo, hay que actualizar
   la tabla `pensums`; documentarlo como tarea de release.
4. **Pénsum vs. carrera**: la FK compuesta y el trigger del pivote impiden
   combinaciones incoherentes; el backend devuelve `400` con mensaje claro.
5. **No hay backfill por heurística**: nunca inferir `17-5`/`17-6` por trimestre
   o cohorte.
6. **Alternativa estricta**: si se decide exigir carrera antes de pénsum, basta
   cambiar `validarPensumsEnCarreras`, el trigger (exigir carrera declarada) y
   la visibilidad del selector. El resto del plan no cambia.

---

## 15. Criterios de aceptación

- [ ] Un estudiante de Sistemas `17-5` y uno de `17-6` reciben solo los avisos
      de su plan.
- [ ] Un aviso dirigido a `17-5` no es visible para `17-6`, para otra carrera ni
      para un estudiante sin plan.
- [ ] Un comunicado dirigido a `17-6` se notifica solo a esos estudiantes, pero
      sigue siendo legible por la comunidad (regla actual de `COMUNICADO`).
- [ ] Las estadísticas de audiencia y la tasa de lectura usan el denominador
      correcto.
- [ ] Un COMUNICADOR solo puede segmentar por planes de su decanato.
- [ ] `17-6` + carrera `Ingeniería Industrial` es rechazado con `400`.
- [ ] El catálogo `/pensums` devuelve los 17 planes y la app los agrupa por
      carrera.
- [ ] El perfil del estudiante muestra su plan (`Pensum 17-6`).
- [ ] `typecheck`, `lint`, `test` y `test:db` pasan en backend y mobile.
