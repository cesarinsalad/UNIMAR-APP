# Guía legacy de Expo Go en una red local

> [!WARNING]
> **LEGACY / LAN.** Este procedimiento basado en portproxy solo sirve si no hay internet disponible. Usa preferentemente el flujo universal `npm run dev:remoto`, documentado en **[docs/dev-remoto.md](dev-remoto.md)**.

> [!NOTE]
> Esta guía parte de una **PC recién reiniciada**, un **iPhone conectado a la misma red Wi-Fi** y **Expo Go instalado**. Cada paso indica si es **idempotente**, es decir, si puede repetirse sin efectos secundarios.

> [!TIP]
> **Configuración inicial, una sola vez.** Las reglas de portproxy y firewall creadas en PowerShell con permisos de administrador persisten entre reinicios de Windows. No hace falta repetirlas, salvo que cambie la IP asignada a WSL; consulta el paso 1.

## Rutina de arranque

### Paso 0: abrir Docker Desktop en Windows

1. Abre **Docker Desktop**.
2. Espera a que el indicador de estado cambie a **running**. Sin esto, los contenedores de Supabase no se iniciarán.

**Idempotente:** sí.

### Paso 1: verificar la IP de WSL

Este paso tarda unos 10 segundos.

1. Ejecuta este comando en la terminal de WSL:

   ```bash
   hostname -I | awk '{print $1}'
   ```

2. Revisa el resultado:
   - Si la salida es `192.168.145.28`, no cambia nada; continúa directamente con el paso 2.
   - Si aparece una IP distinta, actualiza el reenvío de puertos en **PowerShell con permisos de administrador**:

     ```powershell
     netsh interface portproxy delete v4tov4 listenport=3000 listenaddress=0.0.0.0
     netsh interface portproxy delete v4tov4 listenport=8081 listenaddress=0.0.0.0
     netsh interface portproxy add v4tov4 listenport=3000 listenaddress=0.0.0.0 connectport=3000 connectaddress=<NUEVA-IP>
     netsh interface portproxy add v4tov4 listenport=8081 listenaddress=0.0.0.0 connectport=8081 connectaddress=<NUEVA-IP>
     ```

**Idempotencia:** la comprobación sí es idempotente; reconfigura el proxy solo si cambió la IP.

### Paso 2: arrancar el backend

1. En la terminal 1, desde la raíz del repo, ejecuta la secuencia de arranque:

   ```bash
   npx supabase start
   npx supabase migration up
   npm run dev
   ```

2. Espera el log de confirmación en el puerto `:3000` y **mantén esta terminal abierta**.

`start` no genera errores si los servicios ya están activos, y `migration up` actúa como un *no-op* cuando no hay migraciones pendientes.

**Idempotente:** sí.

### Paso 3: verificar `app.json` solo si se revirtió

1. Abre `mobile/app.json` y valida el endpoint:

   ```json
   {
     "apiBaseUrl": "http://192.168.101.6:3000/api/v1"
   }
   ```

2. Si la IP de Windows cambió por un nuevo lease DHCP, actualízala en este archivo. Para conocerla, ejecuta `ipconfig` en Windows y consulta Adaptador Wi-Fi → IPv4.

Si modificas el archivo mientras Metro Bundler está en ejecución, reinicia Metro.

**Idempotente:** sí; es una operación de solo lectura hasta que guardas cambios.

### Paso 4: arrancar el frontend

1. En la terminal 2, desde `mobile/`, inicia el empaquetador de Expo:

   ```bash
   npm start
   ```

2. Espera hasta ver `Metro waiting on exp://...` e ignora los posibles avisos cosméticos sobre DevTools.

### Paso 5: abrir la app en el iPhone

1. Abre la app **Notas** en el iPhone y escribe `exp://192.168.101.6:8081`, o la IP de Windows configurada en el paso 3.
2. Toca el enlace para abrirlo directamente en **Expo Go**.
3. En la primera carga, espera entre 1 y 2 minutos mientras se compila el bundle. Si se bloquea, agita el dispositivo y pulsa **Reload**, o presiona `r` en la terminal de Metro.
4. Inicia sesión con una de estas credenciales de prueba:
   - **Usuarios:** `cgarcia.5516@unimar.edu.ve` (estudiante de Ingeniería y afines), `bruno.otra@unimar.edu.ve` (estudiante de Ciencias Económicas y Sociales), `flavio.rosales@unimar.edu.ve` (comunicador de Ingeniería y afines) o `ana.admin@unimar.edu.ve` (admin).
   - **Contraseña:** `unimar123`.

## Resumen de idempotencia

| Acción o paso | ¿Se puede repetir sin daño? | Notas |
|---|---|---|
| Docker Desktop, Supabase, `npm run dev` y `npm start` | Sí | Se pueden ejecutar con seguridad en cada sesión |
| Comprobación de la IP de WSL con `hostname -I` | Sí | Es una operación de solo lectura |
| Volver a añadir `portproxy` | Condicional | Solo es necesario si cambió la IP de WSL |
| Editar `app.json` | Condicional | Solo si cambió la IP de Windows asignada por Wi-Fi |
| Abrir el enlace desde Notas en iPhone | Sí | Abre y recarga la sesión en Expo Go |

## Higiene del repositorio al terminar

> [!WARNING]
> La IP local de `mobile/app.json` no debe incluirse en commits de Git. Al finalizar las pruebas, descarta las modificaciones ejecutando:

```bash
git checkout mobile/app.json
```
