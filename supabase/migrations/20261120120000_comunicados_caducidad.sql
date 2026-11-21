-- ═══════════════════════════════════════════════════════════════════
-- Migración: caducidad y archivado automático de comunicados
--
-- Política: todo PUBLICADO tiene una ventana visible de un mes calendario
-- desde su activación (`programado_para` si existe; si no, desde
-- `publicado_at`). Al vencer:
--   1. la RLS lo oculta al público de inmediato;
--   2. el job del BFF lo pasa a ARCHIVADO para que la consola refleje el
--      estado real.
--
-- NUNCA se borra la fila: `estado = 'ARCHIVADO'` conserva lecturas,
-- adjuntos, portada e historial. El borrado físico sigue prohibido; el
-- borrado lógico (`deleted_at`) es otra decisión editorial.
--
-- `expira_at` explícito sigue siendo válido como override. Si llega NULL en
-- una publicación (API antigua, seed o SQL manual), el trigger aplica el
-- mes por defecto: la política no depende de que el cliente la recuerde.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Backfill retroactivo ──
-- Los publicados existentes sin caducidad reciben la ventana que les
-- correspondía. Los que ya superaron el mes se archivarán en el primer tick
-- del job; mientras tanto la RLS ya los oculta.
UPDATE public.comunicados
   SET expira_at = COALESCE(programado_para, publicado_at, created_at)
                   + interval '1 month'
 WHERE estado = 'PUBLICADO'
   AND expira_at IS NULL;

-- ── 2. Invariante de publicación ──
-- Cualquier PUBLICADO sin fecha (INSERT/UPDATE directo) nace con un mes.
-- Se calcula desde la activación, no desde created_at.
CREATE OR REPLACE FUNCTION public.comunicados_expira_default()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.estado = 'PUBLICADO' AND NEW.expira_at IS NULL THEN
    NEW.expira_at := COALESCE(NEW.programado_para, NEW.publicado_at, now())
                     + interval '1 month';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS comunicados_expira_default ON public.comunicados;
CREATE TRIGGER comunicados_expira_default
  BEFORE INSERT OR UPDATE ON public.comunicados
  FOR EACH ROW
  EXECUTE FUNCTION public.comunicados_expira_default();

COMMENT ON COLUMN public.comunicados.expira_at IS
  'Fin de la ventana visible. PUBLICADO siempre lo tiene (1 mes desde programado_para/publicado_at); al vencer, el job lo archiva. NULL en borradores/pendientes.';

-- ── 3. RLS: exigir ventana vigente (fail-closed) ──
-- Antes `NULL` significaba "nunca expira". Ahora la publicación siempre
-- tiene fecha (trigger + backfill), así que un NULL inesperado no debe
-- dejar el comunicado visible para siempre.
DROP POLICY IF EXISTS comunicados_select ON public.comunicados;
CREATE POLICY comunicados_select ON public.comunicados FOR SELECT USING (
  (auth.jwt() ->> 'role') = 'ADMIN'
  OR autor_id = (auth.jwt() ->> 'sub')::uuid
  OR (
    deleted_at IS NULL
    AND estado = 'PUBLICADO'
    AND (programado_para IS NULL OR programado_para <= now())
    AND expira_at > now()
    AND (
      -- GLOBAL: no hay filas de audiencia
      NOT EXISTS (SELECT 1 FROM comunicado_audiencias ca WHERE ca.comunicado_id = comunicados.id)
      -- O el decanato del usuario está en la audiencia
      OR EXISTS (
        SELECT 1 FROM comunicado_audiencias ca
        WHERE ca.comunicado_id = comunicados.id
          AND ca.decanato_id = (auth.jwt() ->> 'decanato_id')::int
      )
    )
  )
);

-- ── 4. Función del job ──
-- El job corre con uow.run (sin claims), así que la política de UPDATE no
-- le permitiría archivar comunicados de otros autores. SECURITY DEFINER
-- acota la operación a lo único que necesita: PUBLICADO vencido y vigente
-- (no tocado por soft delete). Devuelve cuántas filas archivó.
CREATE OR REPLACE FUNCTION public.archivar_comunicados_vencidos()
RETURNS integer
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  WITH archivados AS (
    UPDATE public.comunicados
       SET estado = 'ARCHIVADO'
     WHERE estado = 'PUBLICADO'
       AND deleted_at IS NULL
       AND expira_at IS NOT NULL
       AND expira_at <= now()
    RETURNING 1
  )
  SELECT count(*)::integer FROM archivados;
$$;

REVOKE ALL ON FUNCTION public.archivar_comunicados_vencidos() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.archivar_comunicados_vencidos() TO app_bff;

-- ── 5. Índice para el barrido del job ──
CREATE INDEX IF NOT EXISTS idx_comunicados_por_vencer
  ON public.comunicados (expira_at)
  WHERE estado = 'PUBLICADO' AND deleted_at IS NULL;
