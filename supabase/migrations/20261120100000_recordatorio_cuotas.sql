-- ═══════════════════════════════════════════════════════════════════
-- Migración: recordatorio_cuotas
--
-- 1. Agrega 'CUOTA_RECORDATORIO' al CHECK de notificaciones.tipo.
-- 2. Crea la tabla de idempotencia mensual `cuota_recordatorios_enviados`
--    (solo sistema, sin claims) para garantizar un único envío por
--    estudiante y mes ('YYYY-MM').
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
    'CUOTA_RECORDATORIO'
  ));

CREATE TABLE cuota_recordatorios_enviados (
  usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  periodo    text NOT NULL CHECK (periodo ~ '^\d{4}-\d{2}$'),
  enviado_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, periodo)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON cuota_recordatorios_enviados TO app_bff;

ALTER TABLE cuota_recordatorios_enviados ENABLE ROW LEVEL SECURITY;

CREATE POLICY cuota_recordatorios_sistema ON cuota_recordatorios_enviados
  FOR ALL TO app_bff
  USING      (current_setting('request.jwt.claims', true) IS NULL)
  WITH CHECK (current_setting('request.jwt.claims', true) IS NULL);
