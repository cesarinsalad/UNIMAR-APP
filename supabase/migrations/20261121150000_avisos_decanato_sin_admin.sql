-- ═══════════════════════════════════════════════════════════════════
-- Migración: avisos de decanato reservados al decanato emisor
--
-- El ADMIN (Dirección de Comunicación) ya no ve, lista, mide ni gestiona
-- publicaciones de tipo AVISO_DECANATO: los avisos pertenecen al
-- decanato emisor (su autor y colegas comunicadores del mismo decanato
-- para no-borradores) y a sus estudiantes destinatarios.
--
-- Se acotan:
--   1. RLS SELECT / UPDATE en `comunicados` y políticas ADMIN de tablas hijas.
--   2. Acceso de lectura para colegas COMUNICADOR del decanato emisor en
--      avisos no-borradores (consistente con gestión y alcance).
--   3. Función `alcance_comunicados(p_dias)` del panel de resumen.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. RLS SELECT de comunicados ────────────────────────────────────
-- ADMIN ve únicamente COMUNICADO. El autor ve todo lo suyo (incluidos
-- borradores). Colegas COMUNICADOR del decanato emisor ven avisos ya
-- publicados/archivados de su decanato. Los lectores públicos siguen
-- viendo COMUNICADO vigentes y los estudiantes sus avisos segmentados.
DROP POLICY IF EXISTS comunicados_select ON public.comunicados;
CREATE POLICY comunicados_select ON public.comunicados FOR SELECT USING (
  ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
  OR autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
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

-- ── 2. RLS UPDATE de comunicados ────────────────────────────────────
-- ADMIN actualiza únicamente COMUNICADO; el autor actualiza lo propio.
DROP POLICY IF EXISTS comunicados_update ON public.comunicados;
CREATE POLICY comunicados_update ON public.comunicados FOR UPDATE
  USING (
    deleted_at IS NULL
    AND (
      ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
      OR autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
    )
  )
  WITH CHECK (
    ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
    OR autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  );

-- ── 3. Políticas ADMIN en tablas hijas acotadas a COMUNICADO ────────
DROP POLICY IF EXISTS audiencia_carreras_insert ON public.comunicado_audiencia_carreras;
CREATE POLICY audiencia_carreras_insert ON public.comunicado_audiencia_carreras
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
          SELECT 1 FROM public.carreras car
           WHERE car.id = carrera_id
             AND car.decanato_id = NULLIF(auth.jwt() ->> 'decanato_id', '')::int
        )
      )
    )
  );

DROP POLICY IF EXISTS audiencia_carreras_delete ON public.comunicado_audiencia_carreras;
CREATE POLICY audiencia_carreras_delete ON public.comunicado_audiencia_carreras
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

DROP POLICY IF EXISTS audiencia_trimestres_insert ON public.comunicado_audiencia_trimestres;
CREATE POLICY audiencia_trimestres_insert ON public.comunicado_audiencia_trimestres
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
      OR EXISTS (
        SELECT 1 FROM public.comunicados c
         WHERE c.id = comunicado_id
           AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
      )
    )
  );

DROP POLICY IF EXISTS audiencia_trimestres_delete ON public.comunicado_audiencia_trimestres;
CREATE POLICY audiencia_trimestres_delete ON public.comunicado_audiencia_trimestres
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

DROP POLICY IF EXISTS adjuntos_insert ON public.comunicado_adjuntos;
CREATE POLICY adjuntos_insert ON public.comunicado_adjuntos FOR INSERT WITH CHECK (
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

DROP POLICY IF EXISTS adjuntos_delete ON public.comunicado_adjuntos;
CREATE POLICY adjuntos_delete ON public.comunicado_adjuntos FOR DELETE USING (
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

DROP POLICY IF EXISTS lecturas_select ON public.comunicado_lecturas;
CREATE POLICY lecturas_select ON public.comunicado_lecturas FOR SELECT USING (
  usuario_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  OR (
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

DROP POLICY IF EXISTS interes_select ON public.comunicado_interes;
CREATE POLICY interes_select ON public.comunicado_interes FOR SELECT USING (
  usuario_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  OR (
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

-- ── 4. Dashboard: excluir avisos del alcance del ADMIN ──────────────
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
             AND (
               NOT EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_carreras cac
                  WHERE cac.comunicado_id = c.id
               )
               OR EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_carreras cac
                  WHERE cac.comunicado_id = c.id
                    AND cac.carrera_id = u.carrera_id
               )
             )
             AND (
               NOT EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_trimestres cat
                  WHERE cat.comunicado_id = c.id
               )
               OR EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_trimestres cat
                  WHERE cat.comunicado_id = c.id
                    AND cat.trimestre = CASE
                      WHEN u.es_egresado THEN 'EGRESADO'
                      ELSE u.trimestre::text
                    END
               )
             )
        )
        ELSE (
          SELECT count(DISTINCT u.id)::int
            FROM public.usuarios u
            JOIN public.roles r ON r.id = u.rol_id
           WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
             AND (
               NOT EXISTS (
                 SELECT 1 FROM public.comunicado_audiencias ca
                  WHERE ca.comunicado_id = c.id
               )
               OR u.decanato_id IN (
                 SELECT ca.decanato_id
                   FROM public.comunicado_audiencias ca
                  WHERE ca.comunicado_id = c.id
               )
             )
             AND (
               NOT EXISTS (
                 SELECT 1
                   FROM public.comunicado_audiencia_carreras cac
                   JOIN public.carreras car ON car.id = cac.carrera_id
                  WHERE cac.comunicado_id = c.id
                    AND car.decanato_id = u.decanato_id
               )
               OR EXISTS (
                 SELECT 1
                   FROM public.comunicado_audiencia_carreras cac
                  WHERE cac.comunicado_id = c.id
                    AND cac.carrera_id = u.carrera_id
               )
             )
             AND (
               NOT EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_trimestres cat
                  WHERE cat.comunicado_id = c.id
               )
               OR EXISTS (
                 SELECT 1 FROM public.comunicado_audiencia_trimestres cat
                  WHERE cat.comunicado_id = c.id
                    AND cat.trimestre = CASE
                      WHEN u.es_egresado THEN 'EGRESADO'
                      ELSE u.trimestre::text
                    END
               )
             )
        )
      END AS audiencia
      FROM public.comunicados c
     WHERE c.estado = 'PUBLICADO'
       AND c.deleted_at IS NULL
       AND c.publicado_at >= v_desde
       AND (c.programado_para IS NULL OR c.programado_para <= now())
       AND (
         (v_rol = 'ADMIN' AND c.tipo = 'COMUNICADO')
         OR c.autor_id = NULLIF(v_claims ->> 'sub', '')::uuid
         OR (
           v_rol = 'COMUNICADOR'
           AND c.tipo = 'AVISO_DECANATO'
           AND c.decanato_emisor_id = v_decanato
         )
         OR (
           v_rol = 'COMUNICADOR'
           AND c.tipo = 'COMUNICADO'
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
