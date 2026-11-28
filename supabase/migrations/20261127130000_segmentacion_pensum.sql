-- ═══════════════════════════════════════════════════════════════════
-- Migración: segmentación por pensum en comunicados y avisos
--
-- Agrega el pivote `comunicado_audiencia_pensums`, su integridad
-- jerárquica, la RLS de lectura de avisos y el denominador de audiencia.
--
-- El pensum es un filtro opcional independiente (como el trimestre): un
-- plan identifica su carrera, por lo que se puede segmentar directamente
-- por 17-6 sin exigir elegir "Ingeniería de Sistemas". Si además se
-- seleccionan carreras, el pensum debe pertenecer a una de ellas.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Tabla pivote ─────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.comunicado_audiencia_pensums (
  comunicado_id uuid NOT NULL REFERENCES public.comunicados(id) ON DELETE CASCADE,
  pensum_id     int  NOT NULL REFERENCES public.pensums(id),
  PRIMARY KEY (comunicado_id, pensum_id)
);

CREATE INDEX IF NOT EXISTS idx_audiencia_pensums_pensum
  ON public.comunicado_audiencia_pensums (pensum_id);

GRANT SELECT, INSERT, UPDATE, DELETE
  ON public.comunicado_audiencia_pensums TO app_bff;

ALTER TABLE public.comunicado_audiencia_pensums ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audiencia_pensums_select ON public.comunicado_audiencia_pensums;
DROP POLICY IF EXISTS audiencia_pensums_insert ON public.comunicado_audiencia_pensums;
DROP POLICY IF EXISTS audiencia_pensums_delete ON public.comunicado_audiencia_pensums;

CREATE POLICY audiencia_pensums_select ON public.comunicado_audiencia_pensums
  FOR SELECT TO app_bff
  USING (true);

-- Espejo de `audiencia_carreras_insert`: ADMIN solo sobre COMUNICADO; autor
-- sobre lo propio y siempre dentro de su propio decanato.
CREATE POLICY audiencia_pensums_insert ON public.comunicado_audiencia_pensums
  FOR INSERT WITH CHECK (
    public.rol_editorial() >= 1
    AND (
      (
        (auth.jwt() ->> 'role') = 'ADMIN'
        AND EXISTS (
          SELECT 1 FROM public.comunicados c
           WHERE c.id = comunicado_id
             AND c.tipo = 'COMUNICADO'
        )
      )
      OR (
        EXISTS (
          SELECT 1 FROM public.comunicados c
           WHERE c.id = comunicado_id
             AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
        )
        AND EXISTS (
          SELECT 1
            FROM public.pensums p
            JOIN public.carreras car ON car.id = p.carrera_id
           WHERE p.id = pensum_id
             AND car.decanato_id = NULLIF(auth.jwt() ->> 'decanato_id', '')::int
        )
      )
    )
  );

CREATE POLICY audiencia_pensums_delete ON public.comunicado_audiencia_pensums
  FOR DELETE USING (
    (
      (auth.jwt() ->> 'role') = 'ADMIN'
      AND EXISTS (
        SELECT 1 FROM public.comunicados c
         WHERE c.id = comunicado_id
           AND c.tipo = 'COMUNICADO'
      )
    )
    OR EXISTS (
      SELECT 1 FROM public.comunicados c
       WHERE c.id = comunicado_id
         AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
    )
  );

-- ── 2. Integridad jerárquica del pensum ─────────────────────────────
CREATE OR REPLACE FUNCTION public.comunicado_audiencia_pensums_validar()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_tipo text;
  v_emisor integer;
  v_carrera integer;
  v_decanato integer;
BEGIN
  SELECT c.tipo, c.decanato_emisor_id
    INTO v_tipo, v_emisor
    FROM public.comunicados c
   WHERE c.id = NEW.comunicado_id;

  IF v_tipo IS NULL THEN
    RAISE EXCEPTION 'Comunicado inexistente para audiencia de pensum';
  END IF;

  SELECT p.carrera_id, car.decanato_id
    INTO v_carrera, v_decanato
    FROM public.pensums p
    JOIN public.carreras car ON car.id = p.carrera_id
   WHERE p.id = NEW.pensum_id;

  IF v_carrera IS NULL THEN
    RAISE EXCEPTION 'Pensum inexistente';
  END IF;

  IF v_tipo = 'AVISO_DECANATO' THEN
    IF v_emisor IS DISTINCT FROM v_decanato THEN
      RAISE EXCEPTION 'El pensum no pertenece al decanato emisor del aviso';
    END IF;
  ELSE
    IF NOT EXISTS (
      SELECT 1 FROM public.comunicado_audiencias ca
       WHERE ca.comunicado_id = NEW.comunicado_id
         AND ca.decanato_id = v_decanato
    ) THEN
      RAISE EXCEPTION 'El pensum seleccionado no pertenece a los decanatos de la audiencia del comunicado';
    END IF;

    -- Si el comunicado ya eligió carreras, el plan debe pertenecer a una de
    -- ellas. Si no eligió carreras (todas), cualquier plan del decanato pasa.
    IF EXISTS (
      SELECT 1 FROM public.comunicado_audiencia_carreras cac
       WHERE cac.comunicado_id = NEW.comunicado_id
    ) AND NOT EXISTS (
      SELECT 1 FROM public.comunicado_audiencia_carreras cac
       WHERE cac.comunicado_id = NEW.comunicado_id
         AND cac.carrera_id = v_carrera
    ) THEN
      RAISE EXCEPTION 'El pensum seleccionado no pertenece a las carreras de la audiencia del comunicado';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS comunicado_audiencia_pensums_validar ON public.comunicado_audiencia_pensums;
CREATE TRIGGER comunicado_audiencia_pensums_validar
  BEFORE INSERT OR UPDATE ON public.comunicado_audiencia_pensums
  FOR EACH ROW
  EXECUTE FUNCTION public.comunicado_audiencia_pensums_validar();

-- ── 3. RLS de lectura de avisos segmentados por pensum ──────────────
DROP POLICY IF EXISTS comunicados_select ON public.comunicados;
CREATE POLICY comunicados_select ON public.comunicados FOR SELECT USING (
  ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
  OR (
    (auth.jwt() ->> 'role') = 'COMUNICADOR'
    AND autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  )
  OR (
    deleted_at IS NULL
    AND (auth.jwt() ->> 'role') = 'COMUNICADOR'
    AND tipo = 'AVISO_DECANATO'
    AND estado <> 'BORRADOR'
    AND decanato_emisor_id = NULLIF(auth.jwt() ->> 'decanato_id', '')::int
  )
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
        AND decanato_emisor_id = NULLIF(auth.jwt() ->> 'decanato_id', '')::int
        AND (
          NOT EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_carreras cac
             WHERE cac.comunicado_id = comunicados.id
          )
          OR EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_carreras cac
             WHERE cac.comunicado_id = comunicados.id
               AND cac.carrera_id = NULLIF(auth.jwt() ->> 'carrera_id', '')::int
          )
        )
        AND (
          NOT EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_pensums cap
             WHERE cap.comunicado_id = comunicados.id
          )
          OR EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_pensums cap
             WHERE cap.comunicado_id = comunicados.id
               AND cap.pensum_id = NULLIF(auth.jwt() ->> 'pensum_id', '')::int
          )
        )
        AND (
          NOT EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_trimestres cat
             WHERE cat.comunicado_id = comunicados.id
          )
          OR EXISTS (
            SELECT 1 FROM public.comunicado_audiencia_trimestres cat
             WHERE cat.comunicado_id = comunicados.id
               AND cat.trimestre = CASE
                 WHEN COALESCE(NULLIF(auth.jwt() ->> 'es_egresado', '')::boolean, false)
                   THEN 'EGRESADO'
                 ELSE NULLIF(auth.jwt() ->> 'trimestre', '')
               END
          )
        )
      )
    )
  )
);

-- ── 4. Denominador de audiencia con pensum ──────────────────────────
-- `alcance_comunicados` y `estadisticas_comunicado` ya delegan aquí desde
-- 20261121180000. Recrear solo esta función mantiene una única fuente.
CREATE OR REPLACE FUNCTION public.audiencia_comunicado(p_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_tipo text;
  v_emisor integer;
  v_total integer;
BEGIN
  SELECT c.tipo, c.decanato_emisor_id
    INTO v_tipo, v_emisor
    FROM public.comunicados c
   WHERE c.id = p_id
     AND c.deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  IF v_tipo = 'AVISO_DECANATO' THEN
    SELECT count(DISTINCT up.usuario_id)::int
      INTO v_total
      FROM public.usuario_perfiles up
      JOIN public.roles r ON r.id = up.rol_id
     WHERE r.nombre = 'ESTUDIANTE'
       AND up.decanato_id = v_emisor
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
         )
         OR EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
              AND cac.carrera_id = up.carrera_id
         )
       )
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_pensums cap
            WHERE cap.comunicado_id = p_id
         )
         OR EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_pensums cap
            WHERE cap.comunicado_id = p_id
              AND cap.pensum_id = up.pensum_id
         )
       )
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_trimestres cat
            WHERE cat.comunicado_id = p_id
         )
         OR EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_trimestres cat
            WHERE cat.comunicado_id = p_id
              AND cat.trimestre = CASE
                WHEN up.es_egresado THEN 'EGRESADO'
                ELSE up.trimestre::text
              END
         )
       );
  ELSE
    SELECT count(DISTINCT up.usuario_id)::int
      INTO v_total
      FROM public.usuario_perfiles up
      JOIN public.roles r ON r.id = up.rol_id
     WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencias ca
            WHERE ca.comunicado_id = p_id
         )
         OR up.decanato_id IN (
           SELECT ca.decanato_id
             FROM public.comunicado_audiencias ca
            WHERE ca.comunicado_id = p_id
         )
       )
       AND (
         NOT EXISTS (
           SELECT 1
             FROM public.comunicado_audiencia_carreras cac
             JOIN public.carreras car ON car.id = cac.carrera_id
            WHERE cac.comunicado_id = p_id
              AND car.decanato_id = up.decanato_id
         )
         OR EXISTS (
           SELECT 1
             FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
              AND cac.carrera_id = up.carrera_id
         )
       )
       AND (
         NOT EXISTS (
           SELECT 1
             FROM public.comunicado_audiencia_pensums cap
             JOIN public.pensums p ON p.id = cap.pensum_id
             JOIN public.carreras car ON car.id = p.carrera_id
            WHERE cap.comunicado_id = p_id
              AND car.decanato_id = up.decanato_id
         )
         OR EXISTS (
           SELECT 1
             FROM public.comunicado_audiencia_pensums cap
            WHERE cap.comunicado_id = p_id
              AND cap.pensum_id = up.pensum_id
         )
       )
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_trimestres cat
            WHERE cat.comunicado_id = p_id
         )
         OR EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_trimestres cat
            WHERE cat.comunicado_id = p_id
              AND cat.trimestre = CASE
                WHEN up.es_egresado THEN 'EGRESADO'
                ELSE up.trimestre::text
              END
         )
       );
  END IF;

  RETURN coalesce(v_total, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.audiencia_comunicado(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.audiencia_comunicado(uuid) TO app_bff;
