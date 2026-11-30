# Flujo remoto universal para desarrollo y demostraciones

> [!NOTE]
> Este runbook reemplaza los flujos LAN de `guia-expo-go.md` y también sirve para `guia-dev-build.md` cuando generes APK. Con este flujo, la app se desarrolla y se muestra **desde cualquier red**: Wi-Fi universitaria, datos móviles o la red de un tutor, sin modificar IP, portproxy, firewall ni `app.json`.

## Arquitectura del flujo

```text
┌─ laptop (WSL2) ────────────────────────────────────────┐
│  npm run dev:remoto  →  [bff]   BFF Express :3000      │
│                         [tunnel] ngrok http 3000       │
│                         [metro]  expo start --tunnel   │──► exp://<random>-<user>-8081.exp.direct (público)
│  supabase start        (Postgres/RLS local :54322)     │
└────────────────────────────────────────────────────────┘
         │                                    │
         │  https://moonbeam-frosted-condition.ngrok-free.dev  (dev domain ngrok, fijo)
         ▼                                    ▼
   cualquier teléfono (datos móviles/WiFi)   navegador → https://unimarapp.pages.dev
   Expo Go / dev build / APK preview          (web estática en Cloudflare Pages)
```

El bundle que carga cualquier cliente incluye `extra.apiBaseUrl` apuntando al **dominio de desarrollo de ngrok**, que es fijo y está configurado en `mobile/app.json`. Por eso funciona desde cualquier red.

La opción `--tunnel` de Metro usa la infraestructura ngrok propia de Expo (`*.exp.direct`, con el token integrado en el CLI), independiente de tu cuenta de ngrok.

**El almacenamiento también sale por ese mismo túnel.** El BFF firma URL con `SUPABASE_URL` (loopback), pero las reescribe al origen `SUPABASE_PUBLIC_URL` antes de devolverlas. Cuando `SUPABASE_PUBLIC_URL` contiene el dominio de desarrollo, el BFF monta el gateway `/storage/v1` y reenvía las solicitudes a Supabase local.

Así, el teléfono sube portadas y adjuntos sin un segundo túnel; el plan gratuito de ngrok proporciona un solo dominio de desarrollo. En producción, `SUPABASE_PUBLIC_URL` queda vacía y el cliente se comunica directamente con Supabase Cloud.

## Configuración inicial por máquina

Esta configuración solo se realiza una vez por máquina.

| Paso | Comando o acción | Idempotente |
|---|---|---|
| Cuenta de ngrok y CLI | Registro en `dashboard.ngrok.com` → `sudo snap install ngrok` → `ngrok config add-authtoken <token>` | Sí |
| Dominio de desarrollo de ngrok | Se asigna automáticamente al crear la cuenta (Dashboard → Gateway → Domains). **Es fijo y permanente**; en el plan gratuito **no se puede elegir el nombre** | Sí |
| Dominio en la app | `mobile/app.json → extra.apiBaseUrl` = `https://<dev-domain>.ngrok-free.dev/api/v1`. Puede incluirse en Git porque no es una IP de LAN | Sí |
| EAS | `eas login` con la cuenta propietaria del `extra.eas.projectId` | Sí |
| Cloudflare | `npx wrangler login` → `npx wrangler pages project create unimarapp --production-branch main` | Sí |
| Supabase y Docker | Docker Desktop en ejecución y `npx supabase start`; esto último lo hace `predev:remoto` | Sí |

## Rutina diaria de desarrollo y demostración

```bash
npm run dev:remoto   # una sola terminal: [bff] + [tunnel] + [metro]; predev arranca Supabase
```

1. Copia el enlace `exp+unimarapp://...oqvw3f0-cesarinsalad-8081.exp.direct` que aparece en `[metro]`.
2. Ábrelo en el teléfono con Expo Go o el dev build, usando datos móviles o cualquier Wi-Fi.
3. Para la recarga en caliente, edita el código y guarda los cambios. En el APK release de `eas update` **no hay recarga en caliente**: cierra y vuelve a abrir la app.
4. Pulsa `Ctrl+C` para detener los tres procesos.

**El enlace del túnel de Metro es estable.** La aleatoriedad del subdominio se conserva en `mobile/.expo/settings.json` (`urlRandomness`). Solo cambia si hay un conflicto —error 103 de ngrok, que el CLI resuelve al regenerarlo— o si borras `.expo/`.

Si algún día cambia, ejecuta `cd mobile && npx expo start --tunnel --dev-client` en una terminal interactiva. El QR solo aparece en una TTY, pero el enlace de texto sí se imprime.

## Revisión nativa del APK de vista previa con EAS Update

Para mostrar cambios en el APK de vista previa o distribución interna **sin usar la laptop durante la demo**:

```bash
cd mobile
npx eas update --branch demo -m "revision: <descripción>"   # publica JS+assets, ~2-3 min
```

- El canal `demo` corresponde a la rama `demo` (asignación 1:1 predeterminada); el APK solicita ese canal al iniciar.
- En el teléfono, cierra la app y vuelve a abrirla. La actualización se descarga y se aplica sin reinstalar.
- **Límite:** `eas update` distribuye **solo JS y assets**. Los cambios nativos —plugins, configuración de iconos o splash en `app.json` y módulos nativos— exigen `npx eas build -p android --profile preview` en la nube. La opción `--local` quedó en desuso tras el incidente de Metaspace; consulta los problemas conocidos.
- Plan gratuito de EAS: cola de ~15-40 min por build y actualizaciones de ~1-3 min.

## Web con soporte secundario intencional

- Para publicar o republicar, ejecuta `npm --prefix mobile run web:deploy` (export y `wrangler pages deploy`). El resultado queda en https://unimarapp.pages.dev.
- Para desarrollo web con recarga en caliente, ejecuta `npm --prefix mobile run web` (localhost, ya incluido en `CORS_ORIGIN`).
- En web, la sesión **no persiste** porque la compilación web de SecureStore es un objeto vacío, y tampoco hay push. Esto es intencional (`AGENTS.md`); el inicio de sesión después de recargar es la consecuencia que debe explicarse al revisor.

## Prueba de humo de la API pública del BFF

El BFF queda expuesto mediante el túnel. Para comprobar su estado:

```bash
curl -s https://moonbeam-frosted-condition.ngrok-free.dev/health
# → {"status":"ok"}
```

## Resumen de idempotencia

| Acción | ¿Se puede repetir sin daño? | Notas |
|---|---|---|
| `npm run dev:remoto` y `predev:remoto` | Sí | Detectan si Supabase y Docker ya están en ejecución |
| `eas update --branch demo` | Sí | Cada publicación es inmutable; `update:list` muestra la lista |
| `npm run web:deploy` | Sí | Pages deduplica los assets por hash |
| Reconstruir el dev build con `eas build development` o localmente con `npm run prebuild:dev` y `android:dev` | Sí | El applicationId `.dev` coexiste con la versión de vista previa |
| Borrar `~/.gradle/caches/journal-1` | Sí | Es solo un metadato; hacerlo únicamente ante `CorruptedCacheException` |

## Problemas conocidos de esta implementación

- **`ERR_NGROK_4018` y 3200:** `--config ngrok.yml` reemplaza la configuración predeterminada (`~/.config/ngrok/ngrok.yml` del snap), por lo que se ignora el authtoken. Por eso, el script `tunnel` ejecuta `ngrok http 3000` sin archivo de configuración; en el plan gratuito, el dominio de desarrollo se usa automáticamente.
- **Intersticial de ngrok:** se mitiga para toda la app con el encabezado `ngrok-skip-browser-warning: true` en el interceptor global de axios.
- **Web en Pages que intercepta assets:** la regla `/* /index.html 200` de `_redirects` tiene prioridad sobre los archivos estáticos. Las fuentes TTF devolvían HTML, `useFonts` nunca se resolvía (`fuenteCargada=false`) y el splash quedaba visible indefinidamente. El fallback SPA **automático** de Pages, sin `_redirects`, sirve el index para rutas sin archivo sin afectar los assets.
- **Fuentes locales:** los TTF residen en `mobile/assets/fonts/`, no en `node_modules/@expo-google-fonts`, porque el export web colocaba los assets bajo `assets/node_modules/...` y **`wrangler pages deploy` descarta las rutas `node_modules`**, por lo que no existían en el deployment. Consulta `mobile/plugins/` y la nota en `_layout.tsx`.
- **Locks y EAS en la nube:** el builder ejecuta `npm ci` con npm ~10/11. Regenerar el lock con npm 12 puede omitir subárboles (`Missing: typescript@5.9.3`). Regenera y valida siempre con `npx -y npm@10 install|ci --dry-run`. La protección está configurada con `engines.npm` en `mobile/package.json`.
- **`OutOfMemoryError: Metaspace` en un build local:** el límite es un flag de JVM (`gradle.properties` del prebuild), no la RAM del host. Si retomas el build local, inyecta `-Dorg.gradle.jvmargs=... -XX:MaxMetaspaceSize=2048m` mediante `gradleCommand` del profile. Referencia: docs.expo.dev/build-reference/local. Las fases KSP y lint de release suelen ser las afectadas; el incidente ocurrió con ~11 Gi de RAM en el host y el heap predeterminado del daemon en el template.
- **Supabase detenido en el flujo remoto:** `[bff] ... ECONNREFUSED 127.0.0.1:54322` en los logs indica que Docker Desktop o `npx supabase start` no se ejecutaron. El paso ya está automatizado por `predev:remoto`.
