# AGENTS.md — UNIMAR Campus

Monorepo no-oficial con dos paquetes independientes:

- **Backend BFF** (raíz): Express + TypeScript + PostgreSQL/Supabase. Node ≥ 20.
- **Mobile** (`mobile/`): React Native + Expo SDK 57 + TypeScript. Su propio `package.json` — **instalar y correr comandos dentro de `mobile/`**.

Tesis de Ingeniería de Sistemas. Backend completado; mobile completo (5 pasos).

## Comandos

### Backend (raíz)
```bash
npm run dev          # BFF en http://localhost:3000 (requiere Supabase arriba)
npm run dev:all      # Un comando: supabase start + BFF + Metro (dev build Android) con prefijos [supa,bff,metro]
npm run dev:remoto   # Flujo universal: supabase start + BFF + ngrok + Metro --tunnel — app usable desde cualquier red (docs/dev-remoto.md)
npm run tunnel       # ngrok http 3000 → dev domain fijo (apunta el BFF al exterior; apiBaseUrl móvil ya lo referencia)
npm test             # Unit tests (sin DB)
npm run test:db      # Integration RLS (requiere Supabase, RUN_DB_TESTS=1 interno)
npm run typecheck
npm run lint
```

### Mobile (`mobile/`)
```bash
npm start                        # Metro bundler ACL (QR para Expo Go)
npm run start:tunnel             # Metro público (--tunnel; link estable en .expo/settings.json)
npm run web                      # web dev con hot reload (localhost:8081, en CORS_ORIGIN)
npm run web:deploy               # export + wrangler pages deploy → https://unimarapp.pages.dev
npm run pensum:gen               # recompila assets/pensum/*.md → src/features/academico/pensum/datos.generated.ts
npm run pensum:check             # falla si el catálogo generado del pénsum está desactualizado
npm test             # Jest con preset jest-expo (NO vitest)
npm run typecheck
npm run lint
```

**Orden de validación**: `typecheck` → `lint` → `test` → bundle si mobile.

## Testing

### Prerrequisitos backend
```bash
npx supabase start          # Docker corriendo
npx supabase migration up
npm run test:db             # integration RLS; se salta si Supabase no está arriba
```
- `npm test` (unit) no toca DB: los 5 archivos `rls.integration.test.ts` van con `describe.skipIf(!RUN_DB_TESTS)`.
- **Gotcha**: tras `npx supabase db reset` se pierde el GRANT manual `GRANT USAGE ON SCHEMA auth TO app_bff`; re-aplicarlo como `supabase_admin` antes de `test:db` (documentado en `docs/e2e-notificaciones.md`).
- Conectar a la DB con el rol **`app_bff`** (puerto 54322), nunca `postgres`: sin bypass de RLS, o los tests de RLS no prueban nada real.

### Single test
- Backend: `npx vitest run src/modules/notificaciones/application/notificaciones.test.ts`
- Mobile: `cd mobile && npx jest src/features/calendario/calendario-calculo.test.ts`

## Wire format (lo más fácil de romper)

- Request bodies: **snake_case** (lo dictan los schemas Zod del BFF).
- Responses: **camelCase** — la capa HTTP serializa las entidades de dominio directamente (`res.json({ data: dominio })`), sin transformar. La doc (`onboarding-frontend.md`) dice snake_case para el wire completo: **no confiar, el wire real es mixto**.
- DTOs del mobile espejan el wire exacto (ver `mobile/src/features/*/types.ts`), sin normalizar ni transformers de runtime.
- **Zod v4** (no v3): `z.coerce.boolean()` trae `Boolean('false') === true` — para query params booleanos usar `z.enum(['true','false']).default('false').transform(v => v === 'true')` (patrón en `notificaciones/http/schemas.ts`).
- Fechas circulan como string ISO en DTOs; `Date` solo al formatear en UI.
- **Validación de identidad** (fuente única: `src/shared/validation/identidad.ts`): cédula canónica `V-12345678`/`E-12345678` (7–9 dígitos), email obligatorio en minúsculas y dominio `@unimar.edu.ve`, nombre 2–120. PostgreSQL replica las reglas con CHECKs; no relajar ninguna capa sin migración + tests.

## Arquitectura

### Backend: DSBC + Clean Architecture
- `src/modules/{modulo}/{domain,application,infrastructure,http}/` — 5 módulos: identidad, comunicaciones, notificaciones, calendario, academico.
- Shared kernel en `src/shared/` (unitOfWork con `set_config('request.jwt.claims')`, RBAC, errores, bus de eventos).
- **Fronteras**: los módulos NUNCA se importan entre sí; solo vía el `index.ts` público de cada módulo y el bus de eventos. Comunicación inter-módulos por puertos/eventos.
- **Regla de disciplina**: ningún repo consulta fuera de transacción del UnitOfWork (`uow.runAs(claims)` inyecta claims; `uow.run` es modo sistema sin claims).
- **Seguridad**: RBAC en BFF (`authorize()` con escalera editorial COMUNICADOR<ADMIN y roles lectores ESTUDIANTE/PROFESOR/PERSONAL) + ABAC con RLS en PostgreSQL. `ADMIN` es la Dirección de Comunicación; `ADMIN_SISTEMA` es ortogonal (gestión de usuarios/roles/permisos, sin permisos editoriales). Segunda barrera: RLS.
- Migraciones SQL versionadas en `supabase/migrations/` (`YYYYMMDDHHMMSS_nombre.sql`), seeds en `supabase/seed.sql`.

### Mobile: features + shared
- `mobile/src/features/{modulo}/{api,hooks,components,store}/` — espeja los módulos del backend.
- `mobile/src/shared/` — axios con interceptores, UI primitives (theme de STYLE.md), lib (jwt, paginar, etiquetas), notifications (push + deep-link).
- **Frontera**: features nunca se importan entre sí (única excepción: `identidad`, transversal por sesión/tipos); lo común va a `mobile/src/shared/`.
- `mobile/src/pantallas/{modulo}/` — capa de composición: pantallas o pedazos de pantalla que mezclan varias features (p. ej. `pantallas/gestion/`, la consola ADMIN: Resumen, Comunicados, Eventos; y `pantallas/admin/`, la consola `ADMIN_SISTEMA` en `/admin`: Usuarios y Roles). Orden de dependencias: `app → pantallas → features → shared`. `pantallas` sí puede importar features; ninguna feature importa `pantallas`. Nada de lógica de dominio ahí, solo orquestación de hooks de features + `shared`.
- `app/` no aloja archivos que no sean rutas: Expo Router registra **todo** `.tsx` bajo `app/` como ruta (no hay prefijo que lo excluya, salvo `_layout` y los especiales `+api`/`+html`/`+middleware`); un componente auxiliar ahí dispara `Route "..." is missing the required default export` y deja una ruta fantasma navegable. Los pedazos van a `pantallas/` o a `src/features/*/components/`.
- Pantallas en `mobile/app/` (Expo Router file-based): `app/(app)/(tabs)/` aloja la tab bar por rol — 5 tabs para ESTUDIANTE (incluye Clases) y 4 para COMUNICADOR/ADMIN (Inicio editorial · Noticias · Agenda · Perfil; `/academico` queda protegido por guard nativo), `mobile/app/{modulo}/[id].tsx` para deep-links de push (eventos: la ruta es un anfitrión transparente que presenta la `HojaEvento` — bottom sheet en `shared/ui/HojaInferior.{tsx,native.tsx}` con `@lodev09/react-native-true-sheet`, web degrada a Modal slide).
- Editor de comunicados: asistente nativo de 3 pasos (Contenido → Detalles → Revisión) con lienzo WYSIWYG (`react-native-enriched-markdown` 1.2), barra pegada al IME (`react-native-keyboard-controller`) e historial undo/redo propio. El formato solo entra por botones/atajos del motor: NO hay modo Markdown manual. Si el contenido inicial no puede representarse visualmente (tablas, código), el paso cae solo a un editor Markdown crudo con aviso — fallback automático, sin botón que lo fuerce. Un solo componente sirve móvil y web: la build web de la lib es contentEditable y escapa el Markdown literal; en web no hay atajos de tecleo, el enlace se aplica por transformación (`aplicarEnlaceMarkdown` + `setValue`) porque `setLink` no está implementado, y "quitar enlace" no se ofrece. Ambos motores son módulos nativos: requieren dev build, no Expo Go.
- Comunicados vs Avisos de Decanato: el toggle vive en Detalles (solo al crear, solo `COMUNICADOR`); ambos se guardan como borrador. El comunicado normal se notifica/destaca por audiencia pero lo lee toda la comunidad y requiere revisión; el aviso solo lo leen estudiantes del decanato emisor, el autor lo publica directo desde Gestión y caduca a los 14 días. La gestión y visibilidad de avisos están reservadas al decanato emisor: `ADMIN` no los ve, ni los mide ni los gestiona. La RLS y no el cliente decide la visibilidad; el tipo/emisor son inmutables. Ambos admiten segmentación por decanato con filtros opcionales de carrera, pensum y trimestre/egresados (`Decanato → Carreras → Pensum → Trimestre`; el pensum identifica su carrera y puede usarse solo). `COMUNICADO` controla notificación/carrusel/alcance y `AVISO_DECANATO` restringe también lectura RLS; catálogos en `GET /api/v1/carreras` y `GET /api/v1/pensums`. `eventos` conserva segmentación únicamente por decanato (`SelectorAudiencia.tsx`).
- Path alias: `@/*` → `./src/*` (tsconfig + jest moduleNameMapper ambos, order importa en jest).
- Servicios académicos: `mobile/src/features/servicios/` es un catálogo estático versionado (trámites con pasos presencial/online, métodos de pago, planillas, becas, servicio comunitario, correo y calendario) con `REVISADO_EL` visible y CTA a `unimar.edu.ve`. Pantallas en `app/(app)/servicios/{index,[slug]}.tsx`, entrada desde Perfil (**solo `ESTUDIANTE`**); los enlaces salen con `Linking.openURL` (no `expo-web-browser`) y la app no gestiona trámites. Biblioteca UNIMAR queda excluida a propósito: la universidad no presta ese servicio.
- Decanatos: `mobile/src/features/decanatos/` guarda los contactos oficiales de los 5 decanatos de pregrado + Investigación y Postgrado (autoridades con correo propio, correo general, teléfono y horario; sin fotografías, iniciales). Pantallas en `app/(app)/decanatos/{index,[slug]}.tsx`, entrada desde Perfil para **todos los roles con Perfil**; correos/teléfonos salen con `mailto:`/`tel:` vía `shared/lib/enlaces.ts`. El catálogo es estático y versionado (`REVISADO_EL`). `FilaContacto` y `AvisoFuente` viven en `shared/ui` para que servicios y decanatos no se importen entre sí.
- Directorio académico: `mobile/src/features/directorio/` guarda los correos y teléfonos oficiales de rectorado, vicerrectorados, secretaría, decanatos, departamentos y atención al público (fuente `unimar.edu.ve/contact-us`). Pantalla en `app/(app)/directorio/index.tsx`, entrada desde Perfil (Accesos) y desde el CTA de Decanatos para **todos los roles con Perfil**; cada fila abre `mailto:`/`tel:` y el botón final enlaza a la web oficial. Catálogo estático versionado (`REVISADO_EL`); dos listas fieles a la fuente: correos y teléfonos.
- Pénsum académico: los Markdown oficiales de `mobile/assets/pensum/*.md` son la fuente de verdad y se compilan con `npm run pensum:gen` a `src/features/academico/pensum/datos.generated.ts` (no editar a mano; `pensum:check` detecta drift). La pantalla vive en `app/(app)/academico/pensum/{index,[planId]}.tsx`: el plan del perfil activo (`pensumCodigo`) abre directo y el selector solo aparece si no se puede identificar el plan (varias versiones/menciones y sin `pensumCodigo`). El endpoint `/academico/pensum` queda solo como respaldo si no hay archivo local.
- Validación de UI en cliente: espejo de los schemas Zod del BFF (fallar antes de llegar al 400).
- Carga inicial: skeletons reutilizables de `mobile/src/shared/ui/skeletons/` (primitivos) + siluetas por feature junto al componente que imitan. Refrescos con `RefreshControl`, mutaciones con spinner de botón y paginación con pie skeleton. Reglas en `STYLE.md` §5; no volver a introducir spinners/texto "Cargando..." para cargas de contenido.

## Quirks de herramientas

- Zod **v4** en backend (coerción de boolean rota, ver arriba).
- Mobile `noUncheckedIndexedAccess: true` — destructuring de `.split()` da `number | undefined`, parsear con `parts[n] ?? fallback`.
- Módulo móvil en web: `expo-secure-store` build web es objeto vacío y `expo-notifications` lanza `UnavailabilityError` — guards `Platform.OS === 'web'` ya existentes en `shared/notifications/` y `sesion.store.ts`; web vive sin persistencia ni push a propósito (segunda clase).
- `expo-file-system/legacy` para `uploadAsync` (SDK 57 lo movió ahí).
- Tras añadir/actualizar `react-native-enriched-markdown` o `react-native-keyboard-controller`, hay que regenerar la app nativa (dev build / `eas build`); Expo Go no los incluye.
- `.env` nunca se commitea (mirar `.env.example`).

## Gotchas operacionales

- Supabase local exige **Docker**; puerto Postgres 54322. **Flujo universal remoto** (cualquier red, sin portproxy ni tocar IPs): `npm run dev:remoto` — ver `docs/dev-remoto.md` (ngrok dev domain fijo + Metro `--tunnel` + Pages).
- **Storage en dev**: el BFF firma URLs con `SUPABASE_URL` (loopback) pero las reescribe al origen `SUPABASE_PUBLIC_URL` antes de devolverlas. En `.env` de dev debe ser el dev domain del túnel (`https://moonbeam-...ngrok-free.dev`), porque el teléfono no alcanza `127.0.0.1:54321`; el BFF monta entonces un gateway `/storage/v1` que reenvía a Storage (subida y descarga). En producción (Supabase Cloud) la variable va **vacía** → URLs públicas, subida directa cliente→Supabase y el gateway ni se monta.
- `mobile/app.json > extra.apiBaseUrl` apunta al **dev domain ngrok** (fijo, committable). Si se despliega el BFF (demo final), cambiar esa URL y re-build (`eas update` si solo JS). El portproxy/exp:// por LAN queda documentado como legacy en `guia-expo-go.md`.
- APKs: cloud build (`eas build --profile preview` — canal `demo`, apto para `eas update --branch demo`) es el canal oficial; `--local` en desuso (incidente Metaspace `gradle.properties` del prebuild, ver gotchas de `dev-remoto.md`).
- Dev build y preview coexisten en el mismo teléfono: el plugin `plugins/withAppIdSuffix.ts` sufija applicationId/label (`.dev` / "UNIMAR Campus Dev") cuando existe `UNIMAR_APP_ID_SUFFIX`. En la nube lo pone `eas.json` (profile `development`); en local **hay que usar `npm run prebuild:dev` + `npm run android:dev`**, porque `expo prebuild`/`run:android` no leen `eas.json` y el APK nace con el id limpio → choca con el preview.
- Locks de `mobile/`: regenerar/validar con `npx -y npm@10` (el builder cloud corre `npm ci` con npm ~10/11; locks de npm 12 le faltan subtrees → `Missing: X from lock file`). Blindado con `engines.npm` en `mobile/package.json`.
- Web estática en `https://unimarapp.pages.dev` (Cloudflare Pages; NO usar `_redirects` catch-all: tapa assets/fonts y congela el splash en el gate de `useFonts` — el fallback SPA automático de Pages ya resuelve deep-links). Origen añadido en `CORS_ORIGIN`. Fuentes locales en `mobile/assets/fonts/` (no node_modules: wrangler las descarta).
- API BFF online: `moonbeam-frosted-condition.ngrok-free.dev` (túnel; el plano free siempre inyectaría el intersticial → mitigado globalmente con header `ngrok-skip-browser-warning` en el interceptor axios).
- Mock data activo con `UNIMAR_API_URL=` vacío (`.env`); `PUSH_PROVIDER=mock` loguea push en consola del BFF. `PUSH_PROVIDER=expo` envía push real, pero Android exige además `mobile/google-services.json` (declarado en `app.json → android.googleServicesFile`) y la clave **FCM V1** en Expo Credentials; sin rebuild nativo el token ni siquiera se obtiene. Expo Go no recibe push remoto.
- Tras `npx supabase db reset`, las sesiones persistidas en la app quedan **huérfanas** (los UUIDs de `usuarios` se regeneran; el JWT sigue verificando porque `JWT_SECRET` no cambia). Hardening 2026-10-26: `obtenerCedula` responde 401 (→ la app desloguea sola vía interceptor) y `registrarLectura` omite la lectura (best-effort) en vez de 404/500. Si una app entra en estado zombie igualmente: cerrar sesión y volver a loguear.

## Referencias

- `ARCHITECTURE.md` — decisiones backend (DSBC, RLS, modelo pruebas); es la fuente de verdad de diseño.
- `STYLE.md` — guía de diseño UI (colores, espaciado 4px, tipografía); materializada en `mobile/src/shared/ui/theme.ts`.
- `docs/onboarding-frontend.md` — contrato API completo + usuarios mock (todos password `unimar123`).
- `docs/e2e-notificaciones.md` — verificación E2E de notificaciones.
- `docs/dev-remoto.md` — flujo universal (ngrok + tunnel + Pages + EAS Update); reemplaza el runbook LAN.
- `docs/guia-expo-go.md` — flujo LAN legacy (portproxy/IP); usar solo si no hay internet.
- `docs/e2e-notificaciones.md` — verificación E2E de notificaciones.
