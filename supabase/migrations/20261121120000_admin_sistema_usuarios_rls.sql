-- ═══════════════════════════════════════════════════════════════════
-- Migración: endurecimiento RLS y protección de usuarios/roles para ADMIN_SISTEMA
--
-- Reemplaza la política abierta `usuarios_app_bff` / `roles_app_bff` por
-- políticas granulares + trigger anti-autodegradación y protección de
-- campos de identidad/rol en `usuarios`:
--   - SELECT en usuarios/roles permanece abierto para `app_bff` (JOINs de
--     autor en comunicados/eventos, resolver cédula, jobs y ADMIN_SISTEMA).
--   - INSERT en usuarios: solo modo sistema (login/upsert/seeds) o ADMIN_SISTEMA.
--   - UPDATE en usuarios: modo sistema, ADMIN_SISTEMA o propio usuario
--     (solo `preferencias`, p. ej. `recordatorio_cuotas`; el trigger bloquea
--     cambios de rol/decanato/identidad por roles no-ADMIN_SISTEMA y prohíbe
--     que ADMIN_SISTEMA cambie su propio rol).
--   - DELETE en usuarios y escrituras en roles: solo modo sistema.
-- ═══════════════════════════════════════════════════════════════════

CREATE INDEX IF NOT EXISTS idx_usuarios_rol
  ON public.usuarios (rol_id);

-- ── usuarios: políticas granulares ──────────────────────────────────
DROP POLICY IF EXISTS usuarios_app_bff ON public.usuarios;
DROP POLICY IF EXISTS usuarios_select ON public.usuarios;
DROP POLICY IF EXISTS usuarios_insert ON public.usuarios;
DROP POLICY IF EXISTS usuarios_update ON public.usuarios;
DROP POLICY IF EXISTS usuarios_delete ON public.usuarios;

CREATE POLICY usuarios_select ON public.usuarios
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY usuarios_insert ON public.usuarios
  FOR INSERT TO app_bff
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
  );

CREATE POLICY usuarios_update ON public.usuarios
  FOR UPDATE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
    OR id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  )
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
    OR (auth.jwt() ->> 'role') = 'ADMIN_SISTEMA'
    OR id = NULLIF(auth.jwt() ->> 'sub', '')::uuid
  );

CREATE POLICY usuarios_delete ON public.usuarios
  FOR DELETE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
  );

-- ── Trigger: protección de rol e identidad en UPDATE ────────────────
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
     OR NEW.cedula IS DISTINCT FROM OLD.cedula
     OR NEW.nombre IS DISTINCT FROM OLD.nombre
     OR NEW.email IS DISTINCT FROM OLD.email THEN
    RAISE EXCEPTION 'Solo ADMIN_SISTEMA puede modificar rol o datos de identidad del usuario'
      USING ERRCODE = '42501';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.proteger_campos_admin_usuario() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.proteger_campos_admin_usuario() TO app_bff;

DROP TRIGGER IF EXISTS trg_proteger_campos_admin_usuario ON public.usuarios;
CREATE TRIGGER trg_proteger_campos_admin_usuario
  BEFORE UPDATE ON public.usuarios
  FOR EACH ROW
  EXECUTE FUNCTION public.proteger_campos_admin_usuario();

-- ── roles: solo lectura para sesiones autenticadas ──────────────────
DROP POLICY IF EXISTS roles_app_bff ON public.roles;
DROP POLICY IF EXISTS roles_select ON public.roles;
DROP POLICY IF EXISTS roles_insert ON public.roles;
DROP POLICY IF EXISTS roles_update ON public.roles;
DROP POLICY IF EXISTS roles_delete ON public.roles;

CREATE POLICY roles_select ON public.roles
  FOR SELECT TO app_bff
  USING (true);

CREATE POLICY roles_insert ON public.roles
  FOR INSERT TO app_bff
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
  );

CREATE POLICY roles_update ON public.roles
  FOR UPDATE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
  )
  WITH CHECK (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
  );

CREATE POLICY roles_delete ON public.roles
  FOR DELETE TO app_bff
  USING (
    NULLIF(current_setting('request.jwt.claims', true), '') IS NULL
  );
