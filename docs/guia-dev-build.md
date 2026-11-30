# Guía de compilación de desarrollo para Android

> [!NOTE]
> Este runbook explica cómo compilar localmente en WSL2 un **development build para Android**, sin EAS en la nube ni colas, instalarlo en un teléfono Android físico y conectarlo al Metro del BFF local. Cubre lo que Expo Go ya no permite en SDK 57: **push remoto real** (`PUSH_PROVIDER=expo`) y módulos nativos completos.
>
> Para conectar el dev build desde cualquier red sin configurar portproxy ni IP locales, usa preferentemente el [flujo remoto universal](dev-remoto.md). La compilación local y la alternativa con EAS de esta guía siguen vigentes; la configuración de red LAN se conserva como alternativa cuando no hay internet.

**Compilación local sin inicio de sesión en EAS ni keystore gestionado:** el development build se firma con el **keystore debug** local, que Gradle genera automáticamente. El `projectId` de `app.json` basta para **obtener** el Expo Push Token, pero para que el push **llegue** en Android también se necesitan `google-services.json` y la clave **FCM V1** en Expo Credentials.

Cada paso indica si es **idempotente**, es decir, si puede repetirse sin efectos secundarios, siguiendo el estilo de `docs/guia-expo-go.md`.

## Requisitos previos

- WSL2 (Ubuntu) con aproximadamente **40 GB libres**. El VHDX de la distribución también debe crecer; consulta la tabla de espacio requerido.
- Docker en ejecución para Supabase local. **La compilación no usa Docker ni imágenes: se ejecuta directamente en el host.**
- Un teléfono Android físico conectado por USB mediante `usbipd-win` o a la misma red Wi-Fi que el PC.
- Una cuenta de Expo solo para la variante alternativa en la nube y el dashboard de FCM al diagnosticar problemas de push.

### Requisitos adicionales para push real en Android

> [!WARNING]
> `PUSH_PROVIDER=expo` no basta por sí solo. Además de la cadena de herramientas, se necesita lo siguiente:

1. Un proyecto de Firebase con **dos apps Android**: `edu.unimar.unimarapp` y `edu.unimar.unimarapp.dev`.
2. El archivo `mobile/google-services.json`; un único archivo cubre ambas apps y debe estar declarado en `expo.android.googleServicesFile`.
3. La clave de servicio **FCM V1** subida a Expo Credentials, desde el dashboard o con `npx eas-cli credentials -p android`.
4. Una nueva compilación nativa. `expo prebuild` inyecta el JSON y el plugin de Gradle **solo si el archivo está declarado**; Metro no lo aplica en caliente.

Después de `npm run prebuild:dev`, comprueba la configuración:

```bash
grep -n "google-services" android/build.gradle android/app/build.gradle
grep -o '"package_name": "[^"]*"' android/app/google-services.json   # debe incluir .dev
```

## Compilación local con la cadena de herramientas nativa

La cadena de herramientas se configura una sola vez.

### Espacio requerido para la primera configuración

| Componente | Descarga | En disco después |
|---|---|---|
| JDK 17 (apt) | ~250 MB | ~500 MB |
| `cmdline-tools` | ~182 MB | ~300 MB |
| SDK: platform-tools + android-36 + build-tools 36.0.0 | ~600 MB | ~2-3 GB |
| NDK r27b (mismo que la imagen `sdk-58` de EAS) | ~1.2 GB | ~3-4 GB |
| Gradle + artefactos Maven/Kotlin (primer build) | ~1-3 GB | ~2-4 GB en `~/.gradle` |
| `node_modules` | **0 extra** (ya está en el repo) | 0 |
| **Total** | **~10-15 GB** | **~20-30 GB** |

La compilación produce picos de uso de disco: mantén **≥ 40 GB libres** en el VHDX de WSL2.

Las compilaciones posteriores son incrementales y tardan unos pocos minutos, porque la caché de Gradle persiste en `~/.gradle`. EAS no gestiona esa caché en modo local, pero Gradle sí lo hace localmente.

**Idempotente:** sí; cada comando no hace cambios si el componente ya está instalado.

### Paso A1: instalar JDK 17

1. Instala JDK 17 y comprueba la versión:

   ```bash
   sudo apt-get update && sudo apt-get install -y openjdk-17-jdk-headless
   java -version   # debe decir 17.x
   ```

### Paso A2: instalar Android SDK y NDK

1. Descarga y prepara `cmdline-tools`:

   ```bash
   mkdir -p ~/android-sdk/cmdline-tools && cd ~/android-sdk/cmdline-tools
   wget https://dl.google.com/android/repository/commandlinetools-linux-15859902_latest.zip
   unzip commandlinetools-linux-15859902_latest.zip && rm commandlinetools-linux-15859902_latest.zip
   mv cmdline-tools latest
   ```

2. Configura las variables de entorno y agrégalas también a `~/.bashrc` para conservarlas:

   ```bash
   # Variables de entorno (agregar también a ~/.bashrc para persistir)
   export ANDROID_HOME=$HOME/android-sdk
   export PATH=$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$PATH
   ```

3. Acepta las licencias e instala los paquetes:

   ```bash
   yes | sdkmanager --licenses
   sdkmanager "platform-tools" "platforms;android-36" "build-tools;36.0.0" "ndk;27.1.12297006"
   ```

Los pins se verificaron contra el template de **RN 0.86** (`android/build.gradle` generado): `compileSdk/targetSdk 36`, `buildTools 36.0.0`, `ndkVersion 27.1.12297006` —equivalente a r27b y al mismo NDK de la imagen de EAS en la nube `ubuntu-26.04-jdk-17-ndk-r27b-sdk-58`— y JDK 17. La referencia de sdkmanager usa el número completo, **no** el alias `ndk;r27b`.

Si algún día se actualiza Expo SDK, vuelve a comprobar los pins con `grep ndkVersion mobile/android/build.gradle` y las propiedades `ext` del mismo archivo después de `prebuild`. Instala las versiones que aparezcan ahí, no las más recientes del mercado.

**Idempotente:** sí; sdkmanager no reinstala lo que ya está instalado y las licencias aceptadas con `yes |` son acumulativas.

### Paso A3: generar el proyecto nativo, compilar e instalar

1. Genera el proyecto nativo, compila el dev build e instálalo:

   ```bash
   cd mobile
   npm run prebuild:dev                # expo prebuild -p android --clean + UNIMAR_APP_ID_SUFFIX=.dev
   npm run android:dev -- --device     # compila debug + instala en el teléfono + arranca Metro
   ```

**Los scripts exportan `UNIMAR_APP_ID_SUFFIX=.dev`.** `expo prebuild` y `run:android` **no** leen `eas.json`, por lo que un prebuild sin esa variable genera `edu.unimar.unimarapp` y el APK **entra en conflicto con el preview** al instalarse. Como `android/` está gitignored, el id se revierte en silencio. El dev build local usa `edu.unimar.unimarapp.dev` y el nombre «UNIMAR Campus Dev», por lo que coexiste con el preview.

La opción `--device` muestra los dispositivos conectados por USB —después de `usbipd`— o mediante **depuración inalámbrica**. Para esta última, usa `adb pair <IP>:<puerto>` y `adb connect <IP>:<puerto>` desde el menú «Depuración por Wi-Fi» de Android 11 o posterior; no hace falta cable.

Como alternativa manual sin conexión previa, ejecuta `cd android && ./gradlew :app:assembleDebug`, copia `android/app/build/outputs/apk/debug/app-debug.apk` al teléfono por Drive o USB e instálalo aceptando «apps desconocidas».

El primer `gradlew` tarda aproximadamente **5-15 min** porque descarga artefactos; los siguientes tardan menos de 2 min.

Si después cambia la configuración nativa, vuelve a generar el proyecto con `npm run prebuild:dev`. Este comando lo recrea desde cero en lugar de superponer cambios sobre el anterior.

Para verificar el id, ejecuta `~/android-sdk/build-tools/36.0.0/aapt2 dump badging android/app/build/outputs/apk/debug/app-debug.apk | head -1`. El resultado debe incluir `package: name='edu.unimar.unimarapp.dev'`.

**Idempotencia:** `prebuild` sobrescribe `android/`, que es el comportamiento previsto; `run:android` recompila sin efectos adicionales.

## Alternativa de compilación en la nube con EAS

Esta alternativa evita instalar el SDK y el NDK locales, pero requiere una cuenta de Expo.

### Paso C1: iniciar sesión en EAS

1. Inicia sesión desde `mobile/`:

   ```bash
   cd mobile
   npx eas-cli login     # o EXPO_TOKEN=<token> para no-interactivo; verificar con npx eas-cli whoami
   ```

**Idempotente:** sí; la sesión persiste en `~/.expo`.

### Paso C2: lanzar la compilación

1. Solicita el build:

   ```bash
   npx eas-cli build -p android --profile development
   ```

El comando usa el perfil `development` de `mobile/eas.json`: `developmentClient: true`, APK directo (`buildType: "apk"`) y distribución `internal`.

En la primera ejecución, EAS genera automáticamente el Android keystore y muestra un enlace al dashboard; nadie tiene que manipular contraseñas.

Tarda aproximadamente **15-25 min**. Cada ejecución crea un build nuevo, sujeto a los límites del plan gratuito; no la repitas salvo que haya un cambio nativo.

**Idempotencia:** cada ejecución crea un build nuevo.

### Paso C3: instalar el APK

1. Localiza el **enlace directo al APK** que imprime la consola. También está disponible en Dashboard → Builds; usa `npx eas-cli build:list` para recuperar builds anteriores.
2. Descarga el APK directamente en el teléfono Android o en el PC para copiarlo después por USB o Drive. Acepta «instalar apps desconocidas».

**Idempotente:** sí; reinstalar el mismo APK funciona como una actualización normal.

## Cuándo recompilar

Esto se aplica a las variantes local y EAS. Recompila solo si cambian las **dependencias nativas** —módulos nuevos en `package.json`— o los **plugins** de `app.json`; en este último caso, vuelve a generar `android/` con `npm run prebuild:dev`. También debes recompilar si el dev client informa de una **«compatibility mismatch»** con la versión de `expo-dev-client` o del SDK.

Los cambios de JS y TS **no** requieren una nueva compilación: Metro los sirve en caliente.

## Rutina diaria de arranque

> [!TIP]
> Con el APK ya instalado, la sesión diaria solo necesita levantar el backend y Metro.

### Paso B0: arrancar todo con un comando

Esta es la opción recomendada:

```bash
npm run dev:all
```

El comando se ejecuta desde la raíz en dos fases del ciclo de vida de npm:

1. `predev:all` ejecuta **`npx supabase start`** de forma secuencial. Es idempotente: no hace cambios y tarda unos 2 s si el stack ya está activo; en caso contrario, levanta los contenedores.
2. `dev:all` arranca en paralelo **BFF y Metro** con los prefijos coloreados `[bff]` y `[metro]`.

`Ctrl+C` detiene el dúo BFF/Metro completo mediante el flag `-k`, sin dejar procesos huérfanos.

Si algo falla, comprueba que Docker Desktop esté abierto y consulta `ECONNREFUSED 127.0.0.1:54322` en la sección de solución de problemas. Los contenedores **no** arrancan solos ni al abrir Docker Desktop.

Si prefieres compilar e instalar todo en un paso, `npx expo run:android --device` también arranca Metro al final.

**Idempotente:** sí.

### Paso B1: arrancar el backend manualmente

En la terminal 1, desde la raíz del repo:

```bash
npx supabase start
npx supabase migration up
npm run dev
```

Esta secuencia coincide con el paso 2 de `docs/guia-expo-go.md`. Mantén la terminal abierta.

**Para push real:** configura `PUSH_PROVIDER=expo` en `.env`. El valor predeterminado actual es `mock`, que solo registra el evento en la consola del BFF.

**Idempotente:** sí.

### Paso B2: arrancar Metro con dev client manualmente

En la terminal 2, desde `mobile/`:

```bash
cd mobile
npx expo start --dev-client
```

No uses `npm start` a secas: `--dev-client` hace que Metro enumere el launcher del dev build. Espera el mensaje `Metro waiting on exp://...`.

**Idempotente:** sí.

### Paso B3: configurar la red en Windows y WSL2

Este paso LAN solo es necesario si no usas el [flujo remoto preferente](dev-remoto.md) y cambió la IP. El procedimiento es idéntico al de la guía de Expo Go:

1. Ejecuta `hostname -I | awk '{print $1}'` en WSL. Si el resultado **no** es `192.168.145.28`, actualiza los portproxy en PowerShell con permisos de administrador según el paso 1 de `docs/guia-expo-go.md`.
2. Comprueba que `extra.apiBaseUrl` en `mobile/app.json` apunte a la **IP de Windows** asignada por DHCP del Wi-Fi, no a la de WSL. Usa `ipconfig` y consulta Adaptador Wi-Fi → IPv4 si cambió.

**Idempotencia:** condicional; solo se reconfigura si cambió la IP.

### Paso B4: abrir la app en el teléfono

1. Abre el **dev build UNIMAR Campus** ya instalado.
2. Selecciona el servidor en la lista de recientes de `expo-dev-client` o escribe manualmente `exp://<IP-WINDOWS>:8081` en el buscador del launcher.
3. En la primera carga, espera a que Metro compile el bundle durante aproximadamente 1-2 min. Si se bloquea, agita el teléfono y pulsa **Reload**, o presiona `r` en la terminal de Metro.

**Idempotente:** sí.

### Paso B5: probar push real

1. Inicia sesión con un usuario mock; la contraseña es `unimar123`. Consulta `docs/onboarding-frontend.md`.
2. Concede el permiso de notificaciones al abrir la app durante el primer inicio de sesión.
3. La app registra el Expo Push Token en el BFF mediante `useRegistrarDispositivo` y `POST /dispositivos`.
4. Genera una notificación desde otro usuario —por ejemplo, un comunicador publica un aviso— o declara un endpoint de sistema.
5. El BFF llama a la Expo Push API y la notificación nativa llega al teléfono Android.

**Idempotente:** sí. El token se reasigna al nuevo usuario activo mediante la función `reasignar_dispositivo` con `SECURITY DEFINER`.

## Solución de problemas

| Síntoma | Causa probable | Corrección |
|---|---|---|
| El push no llega, pero el token sí se registró | Faltan credenciales FCM V1 en el proyecto de Expo | Dashboard expo.dev → proyecto → Credentials → Android → subir Service Account JSON de Firebase; requisito para Expo Push API desde 2024 |
| Token push vacío o `proyecto_no_vinculado` | El `projectId` de `app.json` no coincide con el proyecto EAS | Verificar que `extra.eas.projectId` sea `99359622-...` |
| «Compatibility mismatch» al abrir | El dev build es anterior a `expo-dev-client` del repo | Recompilar según el paso A3 |
| `SDK location not found` o errores de licencias al compilar | `ANDROID_HOME` no está definido o las licencias no se aceptaron | Revisar el paso A2: variables en `~/.bashrc` y `yes \| sdkmanager --licenses` |
| `expo run:android --device` no detecta el teléfono USB | WSL2 no transfiere USB por defecto | En Windows: `usbipd list` + `usbipd bind --hwid <X>` + `usbipd attach --wsl --hwid <X>` con permisos de administrador; activar USB debugging en el teléfono |
| `unauthorized` u `offline` en adb inalámbrico | El emparejamiento caducó o se reinició el servidor adb | Repetir `adb pair` y `adb connect`; aceptar el aviso en el teléfono |
| `OutOfMemoryError` en Gradle | Heap de JVM insuficiente | Usar `GRADLE_OPTS="-Dorg.gradle.jvmargs=-Xmx4g"` en el shell; el valor predeterminado de EAS medium es 4g |
| La app arranca, pero falla la red | `apiBaseUrl` apunta a una IP antigua de Windows | Actualizar `app.json` y **reiniciar Metro** |
| Metro no detecta el teléfono por Wi-Fi | Redes Wi-Fi distintas o AP isolation del router | Comprobar que usen la misma red; alternativas: `adb reverse tcp:8081 tcp:8081` por USB o adb inalámbrico, o `--tunnel` como fallback lento |

## Higiene del repositorio al terminar

```bash
git checkout mobile/app.json
```

La IP local de `extra.apiBaseUrl` **nunca debe incluirse en commits**, siguiendo el mismo criterio que `docs/guia-expo-go.md`.

## Apéndice: opciones para iOS

Con una cuenta Apple **gratuita**, no es posible crear un dev build de iOS mediante EAS. Apple exige una suscripción de pago al Apple Developer Program ($99/año) para distribuir en dispositivos físicos, y compilar iOS requiere macOS y Xcode, mientras que este entorno usa WSL2.

Hay dos formas de desbloquearlo:

1. **Apple Developer Program de pago:** `eas build -p ios --profile development` queda operativo tal cual. El perfil `development` ya sirve para iOS con `distribution: internal`; registra el dispositivo con `eas device:create`.
2. **Mac físico y cuenta gratuita:** ejecuta `npx expo prebuild -p ios`, abre `ios/*.xcworkspace` en Xcode, firma con el Apple ID personal mediante «Automatically manage signing» y free provisioning, e instala en el iPhone desde Xcode. La instalación **caduca cada 7 días** y debe repetirse, además de requerir acceso físico al Mac. Push en desarrollo sí funciona con el entitlement APS *development*, pero EAS Build en la nube no se puede usar.

Mientras tanto, para iOS sin pagos queda Expo Go **sin** push remoto (`docs/guia-expo-go.md`).
