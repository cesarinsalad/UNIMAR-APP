-- ═══════════════════════════════════════════════════════════════════
-- Migración: catálogo de pensums y atributo académico del estudiante
--
-- El pénsum (plan de estudios) es un atributo del perfil ESTUDIANTE y un
-- filtro opcional de segmentación. Cada plan pertenece a una carrera y
-- convive con varios planes de la misma carrera (p. ej. Ingeniería de
-- Sistemas 17-5 y 17-6).
--
-- El catálogo replica los planes oficiales de Control de Estudios que ya
-- viven en mobile/assets/pensum/*.md. No es el contenido curricular: es el
-- catálogo estable que usa el BFF para validar y segmentar.
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Catálogo de pensums ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.pensums (
  id         int  GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  carrera_id int  NOT NULL REFERENCES public.carreras(id) ON DELETE RESTRICT,
  codigo     text NOT NULL,
  nombre     text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT pensums_carrera_codigo_unique UNIQUE (carrera_id, codigo),
  -- Destino de la FK compuesta (pensum_id, carrera_id) en usuarios/perfiles.
  CONSTRAINT pensums_id_carrera_unique UNIQUE (id, carrera_id)
);

CREATE INDEX IF NOT EXISTS idx_pensums_carrera
  ON public.pensums (carrera_id);

-- Catálogo inicial (ids canónicos, espejo de mobile/assets/pensum/*.md).
INSERT INTO public.pensums (id, carrera_id, codigo, nombre) OVERRIDING SYSTEM VALUE
SELECT v.id, v.carrera_id, v.codigo, v.nombre
  FROM (VALUES
    (1,  1,  '15-6',  'Licenciatura en Artes (Diseño Gráfico) 15-6'),
    (2,  1,  '15-7',  'Licenciatura en Artes (Diseño Gráfico) 15-7'),
    (3,  2,  '07-A',  'Idiomas Modernos 07-A'),
    (4,  2,  '07-B',  'Idiomas Modernos 07-B'),
    (5,  3,  '26-0',  'Psicología, mención Intervención Social 26-0'),
    (6,  4,  'ÚNICO', 'Licenciatura en Educación Integral'),
    (7,  5,  '27-0',  'Comunicación Social, mención Audiovisual 27-0'),
    (8,  5,  '30-0',  'Comunicación Social, mención Empresarial 30-0'),
    (9,  6,  'ÚNICO', 'Licenciatura en Turismo'),
    (10, 7,  '09-6',  'Derecho 09-6'),
    (11, 8,  '11-4',  'Administración 11-4'),
    (12, 8,  '11-5',  'Administración 11-5'),
    (13, 9,  '12-4',  'Contaduría Pública 12-4'),
    (14, 9,  '12-5',  'Contaduría Pública 12-5'),
    (15, 10, '17-5',  'Ingeniería de Sistemas 17-5'),
    (16, 10, '17-6',  'Ingeniería de Sistemas 17-6'),
    (17, 11, '28-0',  'Ingeniería Industrial 28-0')
  ) AS v(id, carrera_id, codigo, nombre)
 WHERE EXISTS (SELECT 1 FROM public.carreras c WHERE c.id = v.carrera_id)
   AND NOT EXISTS (
     SELECT 1 FROM public.pensums p
      WHERE p.carrera_id = v.carrera_id
        AND p.codigo = v.codigo
   );

SELECT setval(
  pg_get_serial_sequence('public.pensums', 'id'),
  GREATEST(COALESCE((SELECT MAX(id) FROM public.pensums), 1), 1)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pensums TO app_bff;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_bff;

ALTER TABLE public.pensums ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS pensums_select ON public.pensums;
DROP POLICY IF EXISTS pensums_insert ON public.pensums;
DROP POLICY IF EXISTS pensums_update ON public.pensums;
DROP POLICY IF EXISTS pensums_delete ON public.pensums;

CREATE POLICY pensums_select ON public.pensums
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY pensums_insert ON public.pensums
  FOR INSERT TO app_bff
  WITH CHECK (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

CREATE POLICY pensums_update ON public.pensums
  FOR UPDATE TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL)
  WITH CHECK (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

CREATE POLICY pensums_delete ON public.pensums
  FOR DELETE TO app_bff
  USING (NULLIF(current_setting('request.jwt.claims', true), '') IS NULL);

-- ── 2. Atributo de pensum en usuarios y perfiles ────────────────────
ALTER TABLE public.usuarios
  ADD COLUMN IF NOT EXISTS pensum_id int;

ALTER TABLE public.usuarios
  DROP CONSTRAINT IF EXISTS usuarios_pensum_carrera_fk,
  DROP CONSTRAINT IF EXISTS usuarios_pensum_requiere_carrera;

ALTER TABLE public.usuarios
  ADD CONSTRAINT usuarios_pensum_carrera_fk
    FOREIGN KEY (pensum_id, carrera_id)
    REFERENCES public.pensums (id, carrera_id),
  -- MATCH SIMPLE: si pensum_id es NULL no exige nada; permite el caso
  -- legítimo "carrera conocida, pensum aún desconocido".
  ADD CONSTRAINT usuarios_pensum_requiere_carrera
    CHECK (pensum_id IS NULL OR carrera_id IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_usuarios_pensum
  ON public.usuarios (pensum_id)
  WHERE pensum_id IS NOT NULL;

ALTER TABLE public.usuario_perfiles
  ADD COLUMN IF NOT EXISTS pensum_id int;

ALTER TABLE public.usuario_perfiles
  DROP CONSTRAINT IF EXISTS usuario_perfiles_pensum_carrera_fk,
  DROP CONSTRAINT IF EXISTS usuario_perfiles_pensum_requiere_carrera;

ALTER TABLE public.usuario_perfiles
  ADD CONSTRAINT usuario_perfiles_pensum_carrera_fk
    FOREIGN KEY (pensum_id, carrera_id)
    REFERENCES public.pensums (id, carrera_id),
  ADD CONSTRAINT usuario_perfiles_pensum_requiere_carrera
    CHECK (pensum_id IS NULL OR carrera_id IS NOT NULL);

CREATE INDEX IF NOT EXISTS idx_usuario_perfiles_pensum
  ON public.usuario_perfiles (pensum_id)
  WHERE pensum_id IS NOT NULL;

-- ── 3. Protección anti-autoadulteración de usuarios ─────────────────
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
     OR NEW.pensum_id IS DISTINCT FROM OLD.pensum_id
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

-- ── 4. El perfil inicial hereda el pensum ───────────────────────────
CREATE OR REPLACE FUNCTION public.crear_perfil_inicial_usuario()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.usuario_perfiles (
    usuario_id, rol_id, decanato_id, carrera_id, pensum_id, trimestre,
    es_egresado, es_principal
  )
  VALUES (
    NEW.id, NEW.rol_id, NEW.decanato_id, NEW.carrera_id, NEW.pensum_id,
    NEW.trimestre, NEW.es_egresado, true
  )
  ON CONFLICT (usuario_id, rol_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.crear_perfil_inicial_usuario() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.crear_perfil_inicial_usuario() TO app_bff;
