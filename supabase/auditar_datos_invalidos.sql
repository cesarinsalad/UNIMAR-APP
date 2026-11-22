-- ═══════════════════════════════════════════════════════════════════
-- Auditoría de datos inválidos (previa a VALIDATE CONSTRAINT)
--
-- Ejecutar con el rol app_bff o postgres sobre la base local:
--   npx supabase db execute --file supabase/auditar_datos_invalidos.sql
-- o pegarlo en el SQL Editor de Supabase Studio.
--
-- Cada consulta devuelve las filas que impiden validar las CHECK de la
-- migración 20261122100000_validacion_datos.sql.
-- ═══════════════════════════════════════════════════════════════════

-- Cédulas fuera del formato canónico V-/E- + 7–9 dígitos.
SELECT id, cedula, nombre, email
  FROM usuarios
 WHERE cedula !~ '^[VE]-[0-9]{7,9}$'
 ORDER BY cedula;

-- Emails nulos, no institucionales o no normalizados.
SELECT id, cedula, nombre, email
  FROM usuarios
 WHERE email IS NULL
    OR email <> lower(email)
    OR char_length(email) > 120
    OR email !~ '^[^@[:space:]]+@unimar\.edu\.ve$'
 ORDER BY email;

-- Emails duplicados (case-insensitive).
SELECT lower(email) AS email, count(*) AS total
  FROM usuarios
 GROUP BY lower(email)
HAVING count(*) > 1;

-- Nombres vacíos o fuera de rango.
SELECT id, cedula, nombre
  FROM usuarios
 WHERE char_length(btrim(nombre)) NOT BETWEEN 2 AND 120;

-- Comunicados fuera de rango.
SELECT id, titulo, char_length(btrim(titulo)) AS largo_titulo,
       char_length(btrim(cuerpo)) AS largo_cuerpo
  FROM comunicados
 WHERE char_length(btrim(titulo)) NOT BETWEEN 1 AND 200
    OR char_length(btrim(cuerpo)) NOT BETWEEN 1 AND 5000
    OR (imagen_pie IS NOT NULL AND char_length(imagen_pie) > 200)
    OR (motivo_rechazo IS NOT NULL
        AND char_length(btrim(motivo_rechazo)) NOT BETWEEN 1 AND 500);

-- Eventos con fechas o textos inválidos.
SELECT id, titulo, inicio_at, fin_at
  FROM eventos
 WHERE char_length(btrim(titulo)) NOT BETWEEN 1 AND 200
    OR (descripcion IS NOT NULL AND char_length(descripcion) > 2000)
    OR (lugar IS NOT NULL AND char_length(btrim(lugar)) NOT BETWEEN 1 AND 120)
    OR (fin_at IS NOT NULL AND fin_at < inicio_at);

-- Dispositivos con push tokens que no son de Expo.
SELECT id, usuario_id, push_token, plataforma
  FROM dispositivos
 WHERE push_token !~ '^Expo(nent)?PushToken\[[^]]+\]$';

-- Preferencias que no son un objeto JSON.
SELECT id, cedula, preferencias
  FROM usuarios
 WHERE jsonb_typeof(preferencias) <> 'object';
