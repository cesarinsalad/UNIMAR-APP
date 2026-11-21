-- ═══════════════════════════════════════════════════════════════════
-- Migración: segmentación en 3 niveles (Decanato → Carrera → Trimestre/Egresado)
--
-- Extiende la audiencia de comunicados y avisos de decanato con dos
-- niveles opcionales adicionales al decanato:
--   Nivel 2: Carreras (`carreras` + `comunicado_audiencia_carreras`)
--   Nivel 3: Trimestres 1–12 y Egresados (`comunicado_audiencia_trimestres`)
--
-- Los eventos conservan únicamente sus categorías/decanatos actuales.
--
-- Reglas clave:
--   - `COMUNICADO`: la lectura permanece abierta para la comunidad; los 3
--     niveles determinan notificación (fan-out), destacado (carrusel) y
--     denominador en `alcance_comunicados`.
--   - `AVISO_DECANATO`: los 3 niveles restringen lectura (RLS), fan-out
--     y alcance exclusivamente a los estudiantes que coinciden.
--   - Refinamiento por decanato en multi-decanato: si el comunicado incluye
--     carreras de un decanato D, los usuarios de D deben pertenecer a esas
--     carreras; para otro decanato D2 en la audiencia sin carreras elegidas,
--     aplican todos sus usuarios.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Catálogo de carreras ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.carreras (
  id          int  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  decanato_id int  NOT NULL REFERENCES public.decanatos(id),
  nombre      text NOT NULL UNIQUE
);

CREATE INDEX IF NOT EXISTS idx_carreras_decanato
  ON public.carreras (decanato_id);

-- Catálogo inicial de carreras de pregrado por decanato (ids canónicos).
-- Los decanatos 1 (Estudios Generales), 6 (Postgrado) y 7 (Extensión) no
-- tienen carreras de pregrado registradas, por lo que omiten el Nivel 2.
INSERT INTO public.carreras (id, decanato_id, nombre) OVERRIDING SYSTEM VALUE
SELECT v.id, v.decanato_id, v.nombre
  FROM (VALUES
    (1,  2, 'Artes, mención Diseño Gráfico'),
    (2,  2, 'Idiomas Modernos'),
    (3,  2, 'Psicología, mención Intervención Social'),
    (4,  2, 'Educación Integral'),
    (5,  2, 'Comunicación Social'),
    (6,  2, 'Turismo'),
    (7,  4, 'Derecho'),
    (8,  3, 'Administración'),
    (9,  3, 'Contaduría Pública'),
    (10, 5, 'Ingeniería de Sistemas'),
    (11, 5, 'Ingeniería Industrial')
  ) AS v(id, decanato_id, nombre)
 WHERE EXISTS (SELECT 1 FROM public.decanatos d WHERE d.id = v.decanato_id)
   AND NOT EXISTS (SELECT 1 FROM public.carreras c WHERE c.nombre = v.nombre)
   AND NOT EXISTS (SELECT 1 FROM public.carreras c WHERE c.id = v.id);

SELECT setval(
  pg_get_serial_sequence('public.carreras', 'id'),
  GREATEST(COALESCE((SELECT MAX(id) FROM public.carreras), 1), 1)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.carreras TO app_bff;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_bff;

ALTER TABLE public.carreras ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS carreras_select ON public.carreras;
DROP POLICY IF EXISTS carreras_insert ON public.carreras;
DROP POLICY IF EXISTS carreras_update ON public.carreras;
DROP POLICY IF EXISTS carreras_delete ON public.carreras;

CREATE POLICY carreras_select ON public.carreras
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY carreras_insert ON public.carreras
  FOR INSERT TO app_bff
  WITH CHECK (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

CREATE POLICY carreras_update ON public.carreras
  FOR UPDATE TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL)
  WITH CHECK (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

CREATE POLICY carreras_delete ON public.carreras
  FOR DELETE TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

-- ── 2. Atributos de segmentación en usuarios ────────────────────────
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS carrera_id  int REFERENCES public.carreras(id),
  ADD COLUMN IF NOT EXISTS trimestre   int,
  ADD COLUMN IF NOT EXISTS es_egresado boolean NOT NULL DEFAULT false;

ALTER TABLE public.usuarios
  DROP CONSTRAINT IF EXISTS usuarios_trimestre_check,
  DROP CONSTRAINT IF EXISTS usuarios_egresado_trimestre_check;

ALTER TABLE public.usuarios
  ADD CONSTRAINT usuarios_trimestre_check
    CHECK (trimestre IS NULL OR (trimestre >= 1 AND trimestre <= 12)),
  ADD CONSTRAINT usuarios_egresado_trimestre_check
    CHECK (NOT (es_egresado AND trimestre IS NOT NULL));

CREATE INDEX IF NOT EXISTS idx_usuarios_carrera
  ON public.usuarios (carrera_id)
  WHERE carrera_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_usuarios_trimestre
  ON public.usuarios (trimestre)
  WHERE trimestre IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_usuarios_egresado
  ON public.usuarios (es_egresado)
  WHERE es_egresado = true;

-- Extiende la protección del trigger de usuarios (20261121120000) a las
-- nuevas columnas académicas para que un estudiante no pueda adulterar su
-- carrera, trimestre o condición de egresado con claims propios.
CREATE OR REPLACE FUNCTION public.proteger_campos_admin_usuario()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_claims jsonb;
BEGIN
  v_claims := NULLIF(current_setting('request.jwt.claims', true), '')::jsonb;
  IF v_claims IS NULL THEN
    RETURN NEW;
  END IF;

  IF (v_claims ->> 'role') = 'ADMIN_SISTEMA' THEN
    IF NEW.id = NULLIF(v_claims ->> 'sub', '')::uuid
       AND NEW.rol_id IS DISTINCT FROM OLD.rol_id THEN
      RAISE EXCEPTION 'Un administrador del sistema no puede modificar su propio rol'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.rol_id IS DISTINCT FROM OLD.rol_id
     OR NEW.decanato_id IS DISTINCT FROM OLD.decanato_id
     OR NEW.carrera_id IS DISTINCT FROM OLD.carrera_id
     OR NEW.trimestre IS DISTINCT FROM OLD.trimestre
     OR NEW.es_egresado IS DISTINCT FROM OLD.es_egresado
     OR NEW.cedula IS DISTINCT FROM OLD.cedula
     OR NEW.nombre IS DISTINCT FROM OLD.nombre
     OR NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'Solo ADMIN_SISTEMA puede modificar rol o datos de identidad del usuario'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

-- ── 3. Tablas pivote de segmentación en comunicados ─────────────────
CREATE TABLE IF NOT EXISTS public.comunicado_audiencia_carreras (
  comunicado_id uuid NOT NULL REFERENCES public.comunicados(id) ON DELETE CASCADE,
  carrera_id    int  NOT NULL REFERENCES public.carreras(id),
  PRIMARY KEY (comunicado_id, carrera_id)
);

CREATE INDEX IF NOT EXISTS idx_audiencia_carreras_carrera
  ON public.comunicado_audiencia_carreras (carrera_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.comunicado_audiencia_carreras TO app_bff;

ALTER TABLE public.comunicado_audiencia_carreras ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audiencia_carreras_select ON public.comunicado_audiencia_carreras;
DROP POLICY IF EXISTS audiencia_carreras_insert ON public.comunicado_audiencia_carreras;
DROP POLICY IF EXISTS audiencia_carreras_delete ON public.comunicado_audiencia_carreras;

CREATE POLICY audiencia_carreras_select ON public.comunicado_audiencia_carreras
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY audiencia_carreras_insert ON public.comunicado_audiencia_carreras
  FOR INSERT WITH CHECK (
    public.rol_editorial() >= 1
    AND (
      (auth.jwt() ->> 'role') = 'ADMIN'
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

CREATE POLICY audiencia_carreras_delete ON public.comunicado_audiencia_carreras
  FOR DELETE USING (
    (auth.jwt() ->> 'role') = 'ADMIN'
    OR EXISTS (
      SELECT 1 FROM public.comunicados c
       WHERE c.id = comunicado_id
         AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
    )
  );

-- Garantiza integridad jerárquica: toda carrera en la audiencia debe
-- pertenecer a un decanato incluido en `comunicado_audiencias` (para
-- COMUNICADO) o al `decanato_emisor_id` (para AVISO_DECANATO).
CREATE OR REPLACE FUNCTION public.comunicado_audiencia_carreras_validar_decanato()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_tipo text;
  v_emisor integer;
  v_carrera_decanato integer;
BEGIN
  SELECT c.tipo, c.decanato_emisor_id
    INTO v_tipo, v_emisor
    FROM public.comunicados c
   WHERE c.id = NEW.comunicado_id;

  IF v_tipo IS NULL THEN
    RAISE EXCEPTION 'Comunicado inexistente para audiencia de carrera';
  END IF;

  SELECT car.decanato_id
    INTO v_carrera_decanato
    FROM public.carreras car
   WHERE car.id = NEW.carrera_id;

  IF v_carrera_decanato IS NULL THEN
    RAISE EXCEPTION 'Carrera inexistente';
  END IF;

  IF v_tipo = 'AVISO_DECANATO' THEN
    IF v_emisor IS DISTINCT FROM v_carrera_decanato THEN
      RAISE EXCEPTION 'La carrera no pertenece al decanato emisor del aviso';
    END IF;
  ELSE
    IF NOT EXISTS (
      SELECT 1 FROM public.comunicado_audiencias ca
       WHERE ca.comunicado_id = NEW.comunicado_id
         AND ca.decanato_id = v_carrera_decanato
    ) THEN
      RAISE EXCEPTION 'La carrera seleccionada no pertenece a los decanatos de la audiencia del comunicado';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS comunicado_audiencia_carreras_validar_decanato ON public.comunicado_audiencia_carreras;
CREATE TRIGGER comunicado_audiencia_carreras_validar_decanato
  BEFORE INSERT OR UPDATE ON public.comunicado_audiencia_carreras
  FOR EACH ROW
  EXECUTE FUNCTION public.comunicado_audiencia_carreras_validar_decanato();

CREATE TABLE IF NOT EXISTS public.comunicado_audiencia_trimestres (
  comunicado_id uuid NOT NULL REFERENCES public.comunicados(id) ON DELETE CASCADE,
  trimestre     text NOT NULL CHECK (trimestre IN ('1','2','3','4','5','6','7','8','9','10','11','12','EGRESADO')),
  PRIMARY KEY (comunicado_id, trimestre)
);

CREATE INDEX IF NOT EXISTS idx_audiencia_trimestres_valor
  ON public.comunicado_audiencia_trimestres (trimestre);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.comunicado_audiencia_trimestres TO app_bff;

ALTER TABLE public.comunicado_audiencia_trimestres ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS audiencia_trimestres_select ON public.comunicado_audiencia_trimestres;
DROP POLICY IF EXISTS audiencia_trimestres_insert ON public.comunicado_audiencia_trimestres;
DROP POLICY IF EXISTS audiencia_trimestres_delete ON public.comunicado_audiencia_trimestres;

CREATE POLICY audiencia_trimestres_select ON public.comunicado_audiencia_trimestres
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY audiencia_trimestres_insert ON public.comunicado_audiencia_trimestres
  FOR INSERT WITH CHECK (
    public.rol_editorial() >= 1
    AND (
      (auth.jwt() ->> 'role') = 'ADMIN'
      OR EXISTS (
        SELECT 1 FROM public.comunicados c
         WHERE c.id = comunicado_id
           AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
      )
    )
  );

CREATE POLICY audiencia_trimestres_delete ON public.comunicado_audiencia_trimestres
  FOR DELETE USING (
    (auth.jwt() ->> 'role') = 'ADMIN'
    OR EXISTS (
      SELECT 1 FROM public.comunicados c
       WHERE c.id = comunicado_id
         AND c.autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
    )
  );

-- ── 4. RLS SELECT de comunicados con segmentación de avisos ─────────
DROP POLICY IF EXISTS comunicados_select ON public.comunicados;
CREATE POLICY comunicados_select ON public.comunicados FOR SELECT USING (
  (auth.jwt() ->> 'role') = 'ADMIN'
  OR autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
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

-- ── 5. Dashboard: alcance considerando decanato, carrera y trimestre ─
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
