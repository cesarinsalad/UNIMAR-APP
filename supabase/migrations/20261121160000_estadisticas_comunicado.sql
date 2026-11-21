-- ═══════════════════════════════════════════════════════════════════
-- Migración: estadisticas_comunicado
-- Agregados por publicación para la vista de Estadísticas de la consola:
--   lecturas, interesados y audiencia destinataria.
--
-- La audiencia se centraliza en `audiencia_comunicado` para que el Resumen
-- (alcance_comunicados) y el detalle por publicación no diverjan.
-- `estadisticas_comunicado` es SECURITY DEFINER porque necesita contar
-- lecturas/interés/usuarios sin depender de la RLS de filas propias, y
-- revalida el alcance del staff dentro de la propia función.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Audiencia destinataria de una publicación ───────────────────
-- AVISO_DECANATO: estudiantes del decanato emisor (con carreras/trimestres).
-- COMUNICADO: estudiantes, profesores y personal de los decanatos/carreras/
-- trimestres; sin audiencias = toda la comunidad académica.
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
    SELECT count(*)::int
      INTO v_total
      FROM public.usuarios u
      JOIN public.roles r ON r.id = u.rol_id
     WHERE r.nombre = 'ESTUDIANTE'
       AND u.decanato_id = v_emisor
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
         )
         OR EXISTS (
           SELECT 1 FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
              AND cac.carrera_id = u.carrera_id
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
                WHEN u.es_egresado THEN 'EGRESADO'
                ELSE u.trimestre::text
              END
         )
       );
  ELSE
    SELECT count(DISTINCT u.id)::int
      INTO v_total
      FROM public.usuarios u
      JOIN public.roles r ON r.id = u.rol_id
     WHERE r.nombre IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL')
       AND (
         NOT EXISTS (
           SELECT 1 FROM public.comunicado_audiencias ca
            WHERE ca.comunicado_id = p_id
         )
         OR u.decanato_id IN (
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
              AND car.decanato_id = u.decanato_id
         )
         OR EXISTS (
           SELECT 1
             FROM public.comunicado_audiencia_carreras cac
            WHERE cac.comunicado_id = p_id
              AND cac.carrera_id = u.carrera_id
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
                WHEN u.es_egresado THEN 'EGRESADO'
                ELSE u.trimestre::text
              END
         )
       );
  END IF;

  RETURN coalesce(v_total, 0);
END;
$$;

-- Solo la consumen otras funciones SECURITY DEFINER del esquema.
REVOKE ALL ON FUNCTION public.audiencia_comunicado(uuid) FROM PUBLIC;

-- ── 2. Resumen: reutilizar la audiencia centralizada ────────────────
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
  SELECT
    c.id,
    c.titulo,
    c.publicado_at,
    (SELECT count(*)::int
       FROM public.comunicado_lecturas l
      WHERE l.comunicado_id = c.id) AS lecturas,
    public.audiencia_comunicado(c.id) AS audiencia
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
   ORDER BY c.publicado_at DESC, c.id DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.alcance_comunicados(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.alcance_comunicados(integer) TO app_bff;

-- ── 3. Estadísticas por publicación ─────────────────────────────────
CREATE OR REPLACE FUNCTION public.estadisticas_comunicado(p_id uuid)
RETURNS TABLE (
  lecturas integer,
  interesados integer,
  audiencia integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_claims jsonb;
  v_sub uuid;
  v_rol text;
  v_decanato integer;
  v_tipo text;
  v_emisor integer;
  v_autor uuid;
  v_autorizado boolean;
BEGIN
  v_claims := NULLIF(current_setting('request.jwt.claims', true), '')::jsonb;
  IF v_claims IS NULL THEN
    RAISE EXCEPTION 'estadisticas_comunicado requiere claims de usuario activos';
  END IF;

  v_sub := NULLIF(v_claims ->> 'sub', '')::uuid;
  v_rol := v_claims ->> 'role';
  v_decanato := NULLIF(v_claims ->> 'decanato_id', '')::integer;

  IF public.rol_editorial() < 1 THEN
    RAISE EXCEPTION 'rol no autorizado para consultar estadísticas';
  END IF;

  SELECT c.tipo, c.decanato_emisor_id, c.autor_id
    INTO v_tipo, v_emisor, v_autor
    FROM public.comunicados c
   WHERE c.id = p_id
     AND c.deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_autorizado :=
    (v_rol = 'ADMIN' AND v_tipo = 'COMUNICADO')
    OR v_autor = v_sub
    OR (
      v_rol = 'COMUNICADOR'
      AND (
        (v_tipo = 'AVISO_DECANATO' AND v_emisor = v_decanato)
        OR (
          v_tipo = 'COMUNICADO'
          AND (
            NOT EXISTS (
              SELECT 1 FROM public.comunicado_audiencias ca
               WHERE ca.comunicado_id = p_id
            )
            OR EXISTS (
              SELECT 1 FROM public.comunicado_audiencias ca
               WHERE ca.comunicado_id = p_id
                 AND ca.decanato_id = v_decanato
            )
          )
        )
      )
    );

  IF NOT v_autorizado THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT
    (SELECT count(*)::int
       FROM public.comunicado_lecturas l
      WHERE l.comunicado_id = p_id) AS lecturas,
    (SELECT count(*)::int
       FROM public.comunicado_interes i
      WHERE i.comunicado_id = p_id) AS interesados,
    public.audiencia_comunicado(p_id) AS audiencia;
END;
$$;

REVOKE ALL ON FUNCTION public.estadisticas_comunicado(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.estadisticas_comunicado(uuid) TO app_bff;
