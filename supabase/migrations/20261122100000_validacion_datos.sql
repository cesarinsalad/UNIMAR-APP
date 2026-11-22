-- ═══════════════════════════════════════════════════════════════════
-- Migración: validación de datos (identidad + contenido)
--
-- Endurece PostgreSQL como última barrera de integridad:
--   * cédula canónica V-/E- + 7–9 dígitos
--   * email obligatorio, minúsculas y dominio @unimar.edu.ve
--   * nombre no vacío y con longitud razonable
--   * longitudes de comunicados y eventos
--   * fin_at >= inicio_at
--   * push_token con formato Expo
--   * preferencias como objeto JSON
--
-- Las CHECK se agregan como NOT VALID para no abortar sobre filas históricas
-- (p. ej. residuos de tests RLS). PostgreSQL las aplica a toda escritura
-- nueva; `supabase/auditar_datos_invalidos.sql` permite listar y limpiar lo
-- viejo antes de ejecutar VALIDATE CONSTRAINT.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Normalizar cédulas existentes ────────────────────────────────
-- 1a. Cédulas numéricas de 7–9 dígitos → prefijo V canónico.
UPDATE usuarios
   SET cedula = 'V-' || cedula
 WHERE cedula ~ '^[0-9]{7,9}$';

-- 1b. Cédulas históricas de 6 dígitos (solo datos demo locales): se
--     convierten en 7 dígitos para que cumplan el formato canónico.
UPDATE usuarios
   SET cedula = 'V-9' || cedula
 WHERE cedula ~ '^[0-9]{6}$';

-- 1c. Formas con prefijo pero sin guion / en minúscula → forma canónica.
UPDATE usuarios
   SET cedula = upper(substr(cedula, 1, 1)) || '-' || regexp_replace(cedula, '\D', '', 'g')
 WHERE cedula ~* '^[VE]-?[0-9]{7,9}$'
   AND cedula !~ '^[VE]-[0-9]{7,9}$';

-- 1d. Eventos históricos con fin anterior al inicio: se corrige el fin para
--     que la CHECK de coherencia pueda validarse. Solo afecta datos inválidos.
UPDATE eventos
   SET fin_at = inicio_at + interval '1 hour'
 WHERE fin_at < inicio_at;

-- ── 2. Email obligatorio y normalizado ──────────────────────────────
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM usuarios WHERE email IS NULL OR btrim(email) = '') THEN
    RAISE EXCEPTION
      'Hay usuarios sin email. Complétalos antes de aplicar la migración de validación.';
  END IF;
END $$;

UPDATE usuarios
   SET email = lower(btrim(email))
 WHERE email IS DISTINCT FROM lower(btrim(email));

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
      FROM usuarios
     GROUP BY lower(email)
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Hay emails duplicados. Resuélvelos antes de crear el índice único.';
  END IF;
END $$;

ALTER TABLE usuarios ALTER COLUMN email SET NOT NULL;

-- ── 3. Identidad ────────────────────────────────────────────────────
ALTER TABLE usuarios
  ADD CONSTRAINT usuarios_cedula_formato_check
  CHECK (cedula ~ '^[VE]-[0-9]{7,9}$') NOT VALID;

ALTER TABLE usuarios
  ADD CONSTRAINT usuarios_email_check
  CHECK (
    email = lower(email)
    AND char_length(email) BETWEEN 3 AND 120
    AND email ~ '^[^@[:space:]]+@unimar\.edu\.ve$'
  ) NOT VALID;

ALTER TABLE usuarios
  ADD CONSTRAINT usuarios_nombre_check
  CHECK (char_length(btrim(nombre)) BETWEEN 2 AND 120) NOT VALID;

CREATE UNIQUE INDEX IF NOT EXISTS usuarios_email_lower_key
  ON usuarios (lower(email));

-- ── 4. Comunicados ──────────────────────────────────────────────────
ALTER TABLE comunicados
  ADD CONSTRAINT comunicados_titulo_check
  CHECK (char_length(btrim(titulo)) BETWEEN 1 AND 200) NOT VALID;

ALTER TABLE comunicados
  ADD CONSTRAINT comunicados_cuerpo_check
  CHECK (char_length(btrim(cuerpo)) BETWEEN 1 AND 5000) NOT VALID;

ALTER TABLE comunicados
  ADD CONSTRAINT comunicados_imagen_pie_check
  CHECK (imagen_pie IS NULL OR char_length(imagen_pie) <= 200) NOT VALID;

ALTER TABLE comunicados
  ADD CONSTRAINT comunicados_motivo_rechazo_check
  CHECK (motivo_rechazo IS NULL OR char_length(btrim(motivo_rechazo)) BETWEEN 1 AND 500) NOT VALID;

-- ── 5. Eventos ──────────────────────────────────────────────────────
ALTER TABLE eventos
  ADD CONSTRAINT eventos_titulo_check
  CHECK (char_length(btrim(titulo)) BETWEEN 1 AND 200) NOT VALID;

ALTER TABLE eventos
  ADD CONSTRAINT eventos_descripcion_check
  CHECK (descripcion IS NULL OR char_length(descripcion) <= 2000) NOT VALID;

ALTER TABLE eventos
  ADD CONSTRAINT eventos_lugar_check
  CHECK (lugar IS NULL OR char_length(btrim(lugar)) BETWEEN 1 AND 120) NOT VALID;

ALTER TABLE eventos
  ADD CONSTRAINT eventos_fechas_check
  CHECK (fin_at IS NULL OR fin_at >= inicio_at) NOT VALID;

-- ── 6. Dispositivos y preferencias ──────────────────────────────────
ALTER TABLE dispositivos
  ADD CONSTRAINT dispositivos_push_token_check
  CHECK (push_token ~ '^Expo(nent)?PushToken\[[^]]+\]$') NOT VALID;

ALTER TABLE usuarios
  ADD CONSTRAINT usuarios_preferencias_objeto_check
  CHECK (jsonb_typeof(preferencias) = 'object') NOT VALID;
