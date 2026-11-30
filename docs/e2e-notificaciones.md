# Registro de verificación de extremo a extremo de notificaciones

**Fecha:** 2026-08-29

**Entorno:** Supabase local + `npm run dev` con `PUSH_PROVIDER=mock`.

Este documento registra una verificación de extremo a extremo (E2E, por sus
siglas en inglés) del flujo de notificaciones: autenticación, registro de
dispositivos, publicación, recepción, lectura y controles de seguridad.

## Precondiciones

- `npx supabase start`
- `npx supabase migration up`
- `npm run dev`

## Flujo ejecutado

### 1. Inicio de sesión con tres usuarios mock

| Usuario | Correo | Decanato | Rol |
| --- | --- | --- | --- |
| Ana | ana.admin@unimar.edu.ve | NULL | ADMIN |
| Flavio | flavio.rosales@unimar.edu.ve | 5 | COMUNICADOR |
| César | cgarcia.5516@unimar.edu.ve | 5 | ESTUDIANTE |

```http
POST /api/v1/auth/login { email, password }
```

### 2. Registro de dispositivos

César y Flavio registraron dispositivos con `push_token`
`ExpoPushToken[e2e-*]` y `plataforma: android`:

```http
POST /api/v1/dispositivos
```

### 3. Aprobación y distribución (fan-out)

1. Flavio creó un comunicado en el decanato 5
   (`POST /api/v1/comunicados` con `decanato_ids: [5]`).
2. Flavio solicitó revisión
   (`POST /api/v1/comunicados/:id/solicitar-revision`).
3. La usuaria con rol `ADMIN` aprobó
   (`POST /api/v1/comunicados/:id/aprobar`) y el estado cambió a `PUBLICADO`.

Se observó en los logs del servidor:

```text
[push:mock] enviando 1 mensaje(s)
```

César consultó su bandeja
(`GET /api/v1/notificaciones?solo_no_leidas=true`) y obtuvo una notificación:

```json
{
  "tipo": "COMUNICADO_PUBLICADO",
  "cuerpo": "E2E comunicado publicado",
  "referenciaId": "<id del comunicado>"
}
```

### 4. Aviso de decanato sin aprobación

1. Flavio creó `POST /api/v1/comunicados` con `tipo: "AVISO_DECANATO"` y
   `decanato_ids: [5]`; quedó en `BORRADOR`.
2. Flavio publicó directamente
   (`POST /api/v1/comunicados/:id/publicar`), sin pasar por la usuaria `ADMIN`.
   El BFF fijó una caducidad de 14 días y emitió `COMUNICADO_PUBLICADO` con
   `tipoComunicado: "AVISO_DECANATO"`.
3. Solo los estudiantes con `decanato_id = 5` recibieron la notificación y
   pudieron abrir el detalle; un estudiante del decanato 3 obtuvo 404. La regla
   vigente reserva los avisos al decanato emisor: `ADMIN` no los ve en la
   consola (`gestion=true`) ni en su feed personal, y tampoco los mide ni los
   gestiona.

### 5. Marcado de lectura

- `POST /api/v1/notificaciones/:id/leer` → `leida = true`.
- `GET /api/v1/notificaciones/no-leidas` → el total decrementa.

### 6. Rechazo con motivo

1. Flavio creó otro comunicado mediante `POST /api/v1/comunicados` y solicitó
   revisión.
2. La usuaria `ADMIN` lo rechazó con `{"motivo": "..."}` y el estado volvió a
   `BORRADOR`.
3. Flavio consultó su bandeja y encontró una notificación
   `COMUNICADO_RECHAZADO` con el motivo en `cuerpo`.

### 7. Seguridad HTTP

- `GET /api/v1/notificaciones` sin `Authorization` → `401`.
- UUID inválido en `POST /api/v1/notificaciones/:id/leer` → `400`.

## Observaciones técnicas

- Sin claims activos (flujos `uow.run`), la política
  `dispositivos_select_sistema` se aplica mediante
  `current_setting('request.jwt.claims', true) IS NULL`, porque el GUC nunca se
  establece en una conexión nueva del pool.
- Un token de dispositivo reutilizado por otro usuario **se reasigna** al nuevo
  dueño mediante la función SECURITY DEFINER `public.reasignar_dispositivo`
  (siempre `201`). El BFF no devuelve `409` en este flujo; el cliente siempre
  recibe el dispositivo vinculado al usuario activo.
- `INSERT ... RETURNING` sobre `notificaciones` aplica la política SELECT al
  devolver la fila. El fan-out usa `INSERT ... SELECT unnest(...)` sin
  `RETURNING`, por lo que no se ve afectado.
