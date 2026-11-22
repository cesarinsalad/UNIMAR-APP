-- ═══════════════════════════════════════════════════════════════════
-- Migración: perfiles con roles mixtos (usuario_perfiles 1:N)
--
-- Separa la persona (`usuarios`) de sus perfiles/vínculos institucionales
-- (`usuario_perfiles`), permitiendo que una misma persona posea varios
-- roles (p. ej. PROFESOR + COMUNICADOR + ESTUDIANTE de Postgrado), con:
--   - Máximo 1 perfil por tipo de rol por persona: UNIQUE (usuario_id, rol_id)
--   - Exactamente 1 perfil principal por defecto: índice único parcial
--   - Exclusividad de ADMIN_SISTEMA (no combinable con ningún otro rol)
--   - Backfill automático de los usuarios existentes y trigger de
--     compatibilidad tras INSERT en `usuarios`
--   - `notificaciones.rol_destino` para cambio guiado de perfil al abrir
--     notificaciones exclusivas de otro rol
--   - Actualización de `audiencia_comunicado`, `alcance_comunicados`,
--     `estadisticas_comunicado` y aislamiento de borradores en RLS
-- ═══════════════════════════════════════════════════════════════════

-- ── 1. Tabla usuario_perfiles ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.usuario_perfiles (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  usuario_id   uuid        NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  rol_id       int         NOT NULL REFERENCES public.roles(id),
  decanato_id  int         REFERENCES public.decanatos(id),
  carrera_id   int         REFERENCES public.carreras(id),
  trimestre    int,
  es_egresado  boolean     NOT NULL DEFAULT false,
  es_principal boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT usuario_perfiles_usuario_rol_unique UNIQUE (usuario_id, rol_id),
  CONSTRAINT usuario_perfiles_trimestre_check
    CHECK (trimestre IS NULL OR (trimestre >= 1 AND trimestre <= 12)),
  CONSTRAINT usuario_perfiles_egresado_trimestre_check
    CHECK (NOT (es_egresado AND trimestre IS NOT NULL))
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_usuario_perfiles_principal_unico
  ON public.usuario_perfiles (usuario_id)
  WHERE es_principal = true;

CREATE INDEX IF NOT EXISTS idx_usuario_perfiles_usuario
  ON public.usuario_perfiles (usuario_id);

CREATE INDEX IF NOT EXISTS idx_usuario_perfiles_rol
  ON public.usuario_perfiles (rol_id);

CREATE INDEX IF NOT EXISTS idx_usuario_perfiles_decanato
  ON public.usuario_perfiles (decanato_id)
  WHERE decanato_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_usuario_perfiles_carrera
  ON public.usuario_perfiles (carrera_id)
  WHERE carrera_id IS NOT NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuario_perfiles TO app_bff;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app_bff;

ALTER TABLE public.usuario_perfiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS usuario_perfiles_select ON public.usuario_perfiles;
DROP POLICY IF EXISTS usuario_perfiles_insert ON public.usuario_perfiles;
DROP POLICY IF EXISTS usuario_perfiles_update ON public.usuario_perfiles;
DROP POLICY IF EXISTS usuario_perfiles_delete ON public.usuario_perfiles;

CREATE POLICY usuario_perfiles_select ON public.usuario_perfiles
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY usuario_perfiles_insert ON public.usuario_perfiles
  FOR INSERT TO app_bff
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
  );

CREATE POLICY usuario_perfiles_update ON public.usuario_perfiles
  FOR UPDATE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
  )
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
  );

CREATE POLICY usuario_perfiles_delete ON public.usuario_perfiles
  FOR DELETE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
  );

-- ── 2. Backfill de usuarios existentes ──────────────────────────────
INSERT INTO public.usuario_perfiles (
  usuario_id, rol_id, decanato_id, carrera_id, trimestre, es_egresado, es_principal
)
SELECT id, rol_id, decanato_id, carrera_id, trimestre, es_egresado, true
  FROM public.usuarios
ON CONFLICT (usuario_id, rol_id) DO NOTHING;

-- ── 3. Trigger de compatibilidad tras INSERT en usuarios ────────────
CREATE OR REPLACE FUNCTION public.crear_perfil_inicial_usuario()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.usuario_perfiles (
    usuario_id, rol_id, decanato_id, carrera_id, trimestre, es_egresado, es_principal
  )
  VALUES (
    NEW.id, NEW.rol_id, NEW.decanato_id, NEW.carrera_id, NEW.trimestre, NEW.es_egresado, true
  )
  ON CONFLICT (usuario_id, rol_id) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.crear_perfil_inicial_usuario() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.crear_perfil_inicial_usuario() TO app_bff;

DROP TRIGGER IF EXISTS trg_usuarios_crear_perfil_inicial ON public.usuarios;
CREATE TRIGGER trg_usuarios_crear_perfil_inicial
  AFTER INSERT ON public.usuarios
  FOR EACH ROW
  EXECUTE FUNCTION public.crear_perfil_inicial_usuario();

-- ── 4. Trigger de validación en usuario_perfiles ────────────────────
-- Garantiza exclusividad de ADMIN_SISTEMA y protección anti-autodegradación
-- cuando un ADMIN_SISTEMA opera con claims activos.
CREATE OR REPLACE FUNCTION public.validar_usuario_perfiles()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_claims jsonb;
  v_sub uuid;
  v_rol_nombre text;
  v_old_rol_nombre text;
BEGIN
  v_claims := NULLIF(current_setting('request.jwt.claims', true), '')::jsonb;

  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    SELECT nombre INTO v_rol_nombre FROM public.roles WHERE id = NEW.rol_id;

    IF v_rol_nombre = 'ADMIN_SISTEMA' THEN
      IF EXISTS (
        SELECT 1
          FROM public.usuario_perfiles up
         WHERE up.usuario_id = NEW.usuario_id
           AND up.id IS DISTINCT FROM NEW.id
      ) THEN
        RAISE EXCEPTION 'El rol ADMIN_SISTEMA es exclusivo y no puede combinarse con otros roles'
          USING ERRCODE = '23514';
      END IF;
    ELSIF EXISTS (
      SELECT 1
        FROM public.usuario_perfiles up
        JOIN public.roles r ON r.id = up.rol_id
       WHERE up.usuario_id = NEW.usuario_id
         AND up.id IS DISTINCT FROM NEW.id
         AND r.nombre = 'ADMIN_SISTEMA'
    ) THEN
      RAISE EXCEPTION 'El rol ADMIN_SISTEMA es exclusivo y no puede combinarse con otros roles'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  IF v_claims IS NOT NULL AND (v_claims ->> 'role') = 'ADMIN_SISTEMA' THEN
    v_sub := NULLIF(v_claims ->> 'sub', '')::uuid;

    IF TG_OP = 'DELETE' THEN
      SELECT nombre INTO v_old_rol_nombre FROM public.roles WHERE id = OLD.rol_id;
      IF OLD.usuario_id = v_sub AND v_old_rol_nombre = 'ADMIN_SISTEMA' THEN
        RAISE EXCEPTION 'Un administrador del sistema no puede modificar su propio rol'
          USING ERRCODE = '42501';
      END IF;
      RETURN OLD;
    END IF;

    IF TG_OP = 'INSERT' AND NEW.usuario_id = v_sub THEN
      RAISE EXCEPTION 'Un administrador del sistema no puede modificar su propio rol'
        USING ERRCODE = '42501';
    END IF;

    IF TG_OP = 'UPDATE' AND OLD.usuario_id = v_sub AND (
      NEW.rol_id IS DISTINCT FROM OLD.rol_id
      OR NEW.decanato_id IS DISTINCT FROM OLD.decanato_id
      OR NEW.es_principal IS DISTINCT FROM OLD.es_principal
    ) THEN
      RAISE EXCEPTION 'Un administrador del sistema no puede modificar su propio rol'
        USING ERRCODE = '42501';
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.validar_usuario_perfiles() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.validar_usuario_perfiles() TO app_bff;

DROP TRIGGER IF EXISTS trg_validar_usuario_perfiles ON public.usuario_perfiles;
CREATE TRIGGER trg_validar_usuario_perfiles
  BEFORE INSERT OR UPDATE OR DELETE ON public.usuario_perfiles
  FOR EACH ROW
  EXECUTE FUNCTION public.validar_usuario_perfiles();

-- ── 5. Notificaciones: rol_destino opcional ─────────────────────────
ALTER TABLE public.notificaciones
  ADD COLUMN IF NOT EXISTS rol_destino text NULL;

ALTER TABLE public.notificaciones
  DROP CONSTRAINT IF EXISTS notificaciones_rol_destino_check;

ALTER TABLE public.notificaciones
  ADD CONSTRAINT notificaciones_rol_destino_check
    CHECK (
      rol_destino IS NULL
      OR rol_destino IN ('ESTUDIANTE', 'PROFESOR', 'PERSONAL', 'COMUNICADOR', 'ADMIN', 'ADMIN_SISTEMA')
    );

-- ── 6. RLS de comunicados: aislar borradores por perfil editorial ───
-- Un usuario mixto (p. ej. COMUNICADOR + ESTUDIANTE) no debe ver sus
-- borradores ni avisos en edición cuando navega bajo su perfil ESTUDIANTE,
-- y un ADMIN que también sea COMUNICADOR no ve avisos al estar en ADMIN.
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

DROP POLICY IF EXISTS comunicados_update ON public.comunicados;
CREATE POLICY comunicados_update ON public.comunicados FOR UPDATE
  USING (
    deleted_at IS NULL
    AND (
      ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
      OR (
        (auth.jwt() ->> 'role') = 'COMUNICADOR'
        AND autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
      )
    )
  )
  WITH CHECK (
    ((auth.jwt() ->> 'role') = 'ADMIN' AND tipo = 'COMUNICADO')
    OR (
      (auth.jwt() ->> 'role') = 'COMUNICADOR'
      AND autor_id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
    )
  );

-- ── 7. Audiencia, alcance y estadísticas sobre usuario_perfiles ─────
-- Cuenta personas únicas (DISTINCT up.usuario_id) evaluando todos sus
-- perfiles lectores en `usuario_perfiles`.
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

-- Acota la cláusula `autor_id` en `alcance_comunicados` y
-- `estadisticas_comunicado` para que un ADMIN que también posea rol
-- COMUNICADOR no vea ni mida avisos propios al operar como ADMIN.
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
       OR (
         v_rol = 'COMUNICADOR'
         AND c.autor_id = NULLIF(v_claims ->> 'sub', '')::uuid
       )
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
    OR (v_rol = 'COMUNICADOR' AND v_autor = v_sub)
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
