-- ═══════════════════════════════════════════════════════════════════
-- Migración: agenda de decanato + recordatorios en modo sistema
-- La agenda de un evento OFICIAL con audiencia de decanato es automática
-- (sin fila en `evento_participantes`), así que el job de recordatorios debe
-- resolver tanto participantes explícitos como usuarios de la audiencia.
--
-- `evento_participantes` no tenía política de lectura en modo sistema
-- (`uow.run`), por lo que el job nunca veía los participantes de un OFICIAL
-- global. Se añade la política y se normaliza el patrón de las políticas de
-- sistema existentes: tras un `SET LOCAL` + COMMIT, PostgreSQL deja el GUC
-- como string vacío (no NULL) en conexiones reutilizadas del pool; sin el
-- NULLIF, el modo sistema dejaría de aplicar.
-- ═══════════════════════════════════════════════════════════════════

-- ── eventos: SELECT en modo sistema ──
DROP POLICY IF EXISTS eventos_select_sistema ON eventos;
CREATE POLICY eventos_select_sistema ON eventos
  FOR SELECT TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

-- ── evento_recordatorios_enviados: solo sistema ──
DROP POLICY IF EXISTS evento_recordatorios_sistema ON evento_recordatorios_enviados;
CREATE POLICY evento_recordatorios_sistema ON evento_recordatorios_enviados
  FOR ALL TO app_bff
  USING      (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL)
  WITH CHECK (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

-- ── dispositivos: el job resuelve tokens de todos los destinatarios ──
DROP POLICY IF EXISTS dispositivos_select_sistema ON dispositivos;
CREATE POLICY dispositivos_select_sistema ON dispositivos
  FOR SELECT TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

-- ── evento_participantes: lectura de sistema para el job ──
-- Bajo claims sigue mandando `participantes_select` (solo filas propias o
-- ADMIN); esta política solo abre el contexto sin claims.
DROP POLICY IF EXISTS participantes_select_sistema ON evento_participantes;
CREATE POLICY participantes_select_sistema ON evento_participantes
  FOR SELECT TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);
