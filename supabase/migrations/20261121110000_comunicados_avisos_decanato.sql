-- ═══════════════════════════════════════════════════════════════════
-- Migración: avisos de decanato
--
-- Un AVISO_DECANATO es una publicación directa del COMUNICADOR de un
-- decanato. No pasa por la Dirección de Comunicación, solo lo leen los
-- estudiantes de su decanato, notifica a esa misma comunidad y caduca a
-- los 14 días.
--
-- El comunicado normal cambia de alcance de LECTURA: `decanato_ids` deja
-- de restringir quién puede leerlo y pasa a significar únicamente a quién
-- se notifica/destaca. Todo publicado vigente es legible por la comunidad.
--
-- El emisor de un aviso es una columna propia (no la pivot): así un aviso
-- nunca puede degradar a GLOBAL si se eliminan sus filas de audiencia.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Columnas e invariantes estructurales ─────────────────────────
ALTER TABLE public.comunicados
  ADD COLUMN IF NOT EXISTS tipo text NOT NULL DEFAULT 'COMUNICADO',
  ADD COLUMN IF NOT EXISTS decanato_emisor_id integer REFERENCES public.decanatos(id);

ALTER TABLE public.comunicados
  DROP CONSTRAINT IF EXISTS comunicados_tipo_check,
  DROP CONSTRAINT IF EXISTS comunicados_aviso_emisor_check,
  DROP CONSTRAINT IF EXISTS comunicados_aviso_estado_check,
  DROP CONSTRAINT IF EXISTS comunicados_aviso_programacion_check;

ALTER TABLE public.comunicados
  ADD CONSTRAINT comunicados_tipo_check
    CHECK (tipo IN ('COMUNICADO', 'AVISO_DECANATO')),
  ADD CONSTRAINT comunicados_aviso_emisor_check
    CHECK (
      (tipo = 'COMUNICADO' AND decanato_emisor_id IS NULL)
      OR (tipo = 'AVISO_DECANATO' AND decanato_emisor_id IS NOT NULL)
    ),
  ADD CONSTRAINT comunicados_aviso_estado_check
    CHECK (tipo = 'COMUNICADO' OR estado <> 'PENDIENTE'),
  ADD CONSTRAINT comunicados_aviso_programacion_check
    CHECK (tipo = 'COMUNICADO' OR programado_para IS NULL);

CREATE INDEX IF NOT EXISTS idx_comunicados_aviso_emisor
  ON public.comunicados (decanato_emisor_id, estado)
  WHERE tipo = 'AVISO_DECANATO' AND deleted_at IS NULL;

COMMENT ON COLUMN public.comunicados.tipo IS
  'COMUNICADO (flujo editorial normal) o AVISO_DECANATO (publicación directa, lectura y vigencia restringidas).';
COMMENT ON COLUMN public.comunicados.decanato_emisor_id IS
  'Decanato emisor de un aviso; fuente de verdad de lectura y notificación. NULL en comunicados normales.';

-- ── 2. Tipo y emisor inmutables ─────────────────────────────────────
-- Convertir un comunicado en aviso (o viceversa) por un PATCH incidental
-- alteraría aprobación, audiencia y caducidad. Se bloquea también en DB.
CREATE OR REPLACE FUNCTION public.comunicados_tipo_inmutable()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.tipo IS DISTINCT FROM OLD.tipo
     OR NEW.decanato_emisor_id IS DISTINCT FROM OLD.decanato_emisor_id THEN
    RAISE EXCEPTION 'El tipo y el decanato emisor de un comunicado son inmutables';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS comunicados_tipo_inmutable ON public.comunicados;
CREATE TRIGGER comunicados_tipo_inmutable
  BEFORE UPDATE ON public.comunicados
  FOR EACH ROW
  EXECUTE FUNCTION public.comunicados_tipo_inmutable();

-- Un aviso no usa la tabla pivote: su emisor es su audiencia. Rechazar
-- filas evita dos fuentes de verdad que pudieran divergir.
CREATE OR REPLACE FUNCTION public.comunicado_audiencias_solo_comunicado()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.comunicados c
    WHERE c.id = NEW.comunicado_id
      AND c.tipo = 'AVISO_DECANATO'
  ) THEN
    RAISE EXCEPTION 'Los avisos de decanato no usan comunicado_audiencias';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS comunicado_audiencias_solo_comunicado ON public.comunicado_audiencias;
CREATE TRIGGER comunicado_audiencias_solo_comunicado
  BEFORE INSERT OR UPDATE ON public.comunicado_audiencias
  FOR EACH ROW
  EXECUTE FUNCTION public.comunicado_audiencias_solo_comunicado();

-- ── 3. Caducidad: un mes normal, 14 días exactos para avisos ────────
CREATE OR REPLACE FUNCTION public.comunicados_expira_default()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.tipo = 'AVISO_DECANATO' THEN
    IF NEW.estado = 'PUBLICADO' THEN
      -- Se recalcula siempre desde la publicación: ni un PATCH ni SQL
      -- directo pueden prolongar la ventana de 14 días.
      NEW.expira_at := COALESCE(NEW.publicado_at, now()) + interval '14 days';
    ELSIF NEW.estado = 'BORRADOR' THEN
      NEW.expira_at := NULL;
    END IF;
  ELSIF NEW.estado = 'PUBLICADO' AND NEW.expira_at IS NULL THEN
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
  'Fin de la ventana visible. Normal: 1 mes desde programado_para/publicado_at. Aviso: 14 días exactos desde publicado_at. Al vencer, RLS oculta y el job archiva.';

-- ── 4. RLS SELECT ───────────────────────────────────────────────────
-- ADMIN conserva supervisión y el autor acceso histórico. Para el resto:
--   * COMUNICADO: todo publicado vigente es legible (la audiencia solo
--     determina notificación/destacado).
--   * AVISO: únicamente estudiantes del decanato emisor.
DROP POLICY IF EXISTS comunicados_select ON public.comunicados;
CREATE POLICY comunicados_select ON public.comunicados FOR SELECT USING (
  (auth.jwt() ->> 'role') = 'ADMIN'
  OR autor_id = (auth.jwt() ->> 'sub')::uuid
  OR (
    deleted_at IS NULL
    AND public.rol_conocido()
    AND estado = 'PUBLICADO'
    AND (programado_para IS NULL OR programado_para <= now())
    AND expira_at > now()
    AND (
      tipo = 'COMUNICADO'
      OR (
        tipo = 'AVISO_DECANATO'
        AND (auth.jwt() ->> 'role') = 'ESTUDIANTE'
        AND decanato_emisor_id = (auth.jwt() ->> 'decanato_id')::int
      )
    )
  )
);

-- ── 5. RLS INSERT ───────────────────────────────────────────────────
-- Normal: COMUNICADOR/ADMIN con autor = claims.sub.
-- Aviso: exclusivamente COMUNICADOR, emisor = su decanato. El ADMIN no
-- emite avisos en nombre de un decanato.
DROP POLICY IF EXISTS comunicados_insert ON public.comunicados;
CREATE POLICY comunicados_insert ON public.comunicados FOR INSERT WITH CHECK (
  autor_id = (auth.jwt() ->> 'sub')::uuid
  AND (
    (tipo = 'COMUNICADO' AND public.rol_editorial() >= 1)
    OR (
      tipo = 'AVISO_DECANATO'
      AND (auth.jwt() ->> 'role') = 'COMUNICADOR'
      AND (auth.jwt() ->> 'decanato_id') IS NOT NULL
      AND decanato_emisor_id = (auth.jwt() ->> 'decanato_id')::int
    )
  )
);

-- `comunicados_update` se conserva (autor/ADMIN). El trigger de
-- inmutabilidad impide cambiar tipo o emisor por esa vía.

-- ── 6. Dashboard: alcance y audiencia por tipo ──────────────────────
CREATE OR REPLACE FUNCTION public.alcance_comunicados(p_dias integer DEFAULT 30)
RETURNS TABLE (
  comunicado_id uuid,
  titulo text,
  publicado_at timestamptz,
  lecturas integer,
  audiencia integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_claims jsonb;
  v_rol text;
  v_decanato integer;
  v_desde timestamptz;
BEGIN
  IF p_dias IS NULL OR p_dias < 1 OR p_dias > 365 THEN
    RAISE EXCEPTION 'p_dias debe estar entre 1 y 365';
  END IF;

  v_claims := NULLIF(current_setting('request.jwt.claims', true), '')::jsonb;
  IF v_claims IS NULL THEN
    RAISE EXCEPTION 'alcance_comunicados requiere claims de usuario activos';
  END IF;

  v_rol := v_claims ->> 'role';
  IF public.rol_editorial() < 1 THEN
    RAISE EXCEPTION 'rol no autorizado para consultar alcance';
  END IF;

  v_decanato := NULLIF(v_claims ->> 'decanato_id', '')::integer;
  v_desde := now() - make_interval(days => p_dias);

  RETURN QUERY
  WITH publicados AS (
    SELECT
      c.id,
      c.titulo,
      c.publicado_at,
      (SELECT count(*)::int
         FROM public.comunicado_lecturas l
        WHERE l.comunicado_id = c.id) AS lecturas,
      CASE
        WHEN c.tipo = 'AVISO_DECANATO' THEN (
          SELECT count(*)::int
            FROM public.usuarios u
            JOIN public.roles r ON r.id = u.rol_id
           WHERE r.nombre = 'ESTUDIANTE'
             AND u.decanato_id = c.decanato_emisor_id
        )
        WHEN NOT EXISTS (
          SELECT 1 FROM public.comunicado_audiencias ca WHERE ca.comunicado_id = c.id
        ) THEN (
          SELECT count(*)::int
            FROM public.usuarios u
            JOIN public.roles r ON r.id = u.rol_id
           WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
        )
        ELSE (
          SELECT count(DISTINCT u.id)::int
            FROM public.usuarios u
            JOIN public.roles r ON r.id = u.rol_id
           WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
             AND u.decanato_id IN (
               SELECT ca.decanato_id
                 FROM public.comunicado_audiencias ca
                WHERE ca.comunicado_id = c.id
             )
        )
      END AS audiencia
      FROM public.comunicados c
     WHERE c.estado = 'PUBLICADO'
       AND c.deleted_at IS NULL
       AND c.publicado_at >= v_desde
       AND (c.programado_para IS NULL OR c.programado_para <= now())
       AND (
         v_rol = 'ADMIN'
         OR c.autor_id = (v_claims ->> 'sub')::uuid
         OR (
           c.tipo = 'AVISO_DECANATO'
           AND c.decanato_emisor_id = v_decanato
         )
         OR (
           c.tipo = 'COMUNICADO'
           AND (
             NOT EXISTS (
               SELECT 1 FROM public.comunicado_audiencias ca WHERE ca.comunicado_id = c.id
             )
             OR EXISTS (
               SELECT 1
                 FROM public.comunicado_audiencias ca
                WHERE ca.comunicado_id = c.id
                  AND ca.decanato_id = v_decanato
             )
           )
         )
       )
  )
  SELECT p.id, p.titulo, p.publicado_at, p.lecturas, p.audiencia
    FROM publicados p
   ORDER BY p.publicado_at DESC, p.id DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.alcance_comunicados(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.alcance_comunicados(integer) TO app_bff;
