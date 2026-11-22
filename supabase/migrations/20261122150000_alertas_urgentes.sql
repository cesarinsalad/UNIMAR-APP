-- ═══════════════════════════════════════════════════════════════════
-- Migración: alertas_urgentes
-- Alertas institucionales urgentes emitidas por ADMIN (Dirección de
-- Comunicación) en 1 paso y visibles globalmente para toda la comunidad.
--
-- 1. Agrega 'ALERTA_URGENTE' al CHECK de notificaciones.tipo.
-- 2. Crea `alertas` (activas ssi resuelta_at IS NULL AND expira_at > now()).
-- 3. Crea `alerta_confirmaciones` (registro idempotente de "Entendido").
-- 4. RLS estricta: solo ADMIN crea/edita/resuelve/ve historial; cualquier
--    usuario autenticado ve las activas y confirma la suya.
-- ═══════════════════════════════════════════════════════════════════

ALTER TABLE notificaciones
  DROP CONSTRAINT notificaciones_tipo_check;

ALTER TABLE notificaciones
  ADD CONSTRAINT notificaciones_tipo_check
  CHECK (tipo IN (
    'COMUNICADO_PUBLICADO',
    'COMUNICADO_RECHAZADO',
    'EVENTO_OFICIAL_CREADO',
    'EVENTO_RECORDATORIO',
    'NOTA_PUBLICADA',
    'CUOTA_RECORDATORIO',
    'ALERTA_URGENTE'
  ));

CREATE TABLE alertas (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo       text NOT NULL CHECK (char_length(trim(titulo)) BETWEEN 5 AND 120),
  mensaje      text NOT NULL CHECK (char_length(trim(mensaje)) BETWEEN 10 AND 600),
  autor_id     uuid NOT NULL REFERENCES usuarios(id),
  expira_at    timestamptz NOT NULL CHECK (expira_at > created_at),
  resuelta_at  timestamptz NULL,
  resuelta_por uuid NULL REFERENCES usuarios(id),
  created_at   timestamptz NOT NULL DEFAULT now(),
  updated_at   timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_alertas_activas ON alertas (created_at DESC) WHERE resuelta_at IS NULL;
CREATE INDEX idx_alertas_created ON alertas (created_at DESC);

CREATE TRIGGER alertas_updated_at
  BEFORE UPDATE ON alertas
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TABLE alerta_confirmaciones (
  alerta_id     uuid NOT NULL REFERENCES alertas(id) ON DELETE CASCADE,
  usuario_id    uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  confirmada_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (alerta_id, usuario_id)
);

CREATE INDEX idx_alerta_confirmaciones_alerta ON alerta_confirmaciones (alerta_id);

-- Sin DELETE en `alertas`: historial inmutable; el retiro es mediante `resuelta_at`.
GRANT SELECT, INSERT, UPDATE ON alertas TO app_bff;
GRANT SELECT, INSERT ON alerta_confirmaciones TO app_bff;

-- ═══ RLS ═══════════════════════════════════════════════════════════
ALTER TABLE alertas ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerta_confirmaciones ENABLE ROW LEVEL SECURITY;

-- ADMIN ve todo el historial; usuarios autenticados solo alertas vigentes.
CREATE POLICY alertas_select ON alertas FOR SELECT USING (
  (auth.jwt() ->> 'role') = 'ADMIN'
  OR (
    (auth.jwt() ->> 'sub') IS NOT NULL
    AND resuelta_at IS NULL
    AND expira_at > now()
  )
);

CREATE POLICY alertas_insert ON alertas FOR INSERT WITH CHECK (
  (auth.jwt() ->> 'role') = 'ADMIN'
  AND autor_id = (auth.jwt() ->> 'sub')::uuid
);

CREATE POLICY alertas_update ON alertas FOR UPDATE
  USING      ((auth.jwt() ->> 'role') = 'ADMIN')
  WITH CHECK ((auth.jwt() ->> 'role') = 'ADMIN');

-- Confirmaciones: cada usuario lee la suya; ADMIN lee todas (para métricas).
CREATE POLICY alerta_confirmaciones_select ON alerta_confirmaciones FOR SELECT USING (
  usuario_id = (auth.jwt() ->> 'sub')::uuid
  OR (auth.jwt() ->> 'role') = 'ADMIN'
);

-- Solo fila propia sobre una alerta actualmente vigente.
CREATE POLICY alerta_confirmaciones_insert ON alerta_confirmaciones FOR INSERT
  WITH CHECK (
    usuario_id = (auth.jwt() ->> 'sub')::uuid
    AND EXISTS (
      SELECT 1 FROM alertas a
      WHERE a.id = alerta_id
        AND a.resuelta_at IS NULL
        AND a.expira_at > now()
    )
  );
