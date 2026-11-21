-- ═══════════════════════════════════════════════════════════════════
-- Migración: catálogo de roles extendido
--
-- Se agregan los roles que el sistema reserva para futuros desarrollos:
--   PROFESOR       → lector (su decanato + global)
--   PERSONAL       → lector global (no pertenece a un decanato)
--   ADMIN_SISTEMA  → administración de usuarios/roles/permisos (futuro)
--
-- `ADMIN` se conserva con su semántica actual: Dirección de Comunicación
-- (aprueba/rechaza/publica y crea eventos institucionales). ADMIN_SISTEMA
-- es ortogonal y NO hereda permisos editoriales.
--
-- Para no repetir listas de roles en cada política se centralizan dos
-- funciones que leen los claims del JWT:
--   rol_editorial(): ADMIN=2, COMUNICADOR=1, lectores=0,
--                    ADMIN_SISTEMA=-1, sin claims=-1 (fail-closed)
--   rol_conocido():  true para cualquiera de los 6 roles
-- ═══════════════════════════════════════════════════════════════════

INSERT INTO roles (nombre) VALUES
  ('PROFESOR'),
  ('PERSONAL'),
  ('ADMIN_SISTEMA')
ON CONFLICT (nombre) DO NOTHING;

-- ── Funciones de apoyo para RLS ─────────────────────────────────────
CREATE OR REPLACE FUNCTION public.rol_editorial()
RETURNS integer
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT CASE coalesce(auth.jwt() ->> 'role', '')
    WHEN 'ADMIN' THEN 2
    WHEN 'COMUNICADOR' THEN 1
    WHEN 'ESTUDIANTE' THEN 0
    WHEN 'PROFESOR' THEN 0
    WHEN 'PERSONAL' THEN 0
    ELSE -1
  END;
$$;

COMMENT ON FUNCTION public.rol_editorial() IS
  'Rango editorial del rol del JWT: ADMIN 2, COMUNICADOR 1, lectores 0, ADMIN_SISTEMA y desconocidos -1.';

CREATE OR REPLACE FUNCTION public.rol_conocido()
RETURNS boolean
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT coalesce(auth.jwt() ->> 'role', '') IN (
    'ESTUDIANTE', 'PROFESOR', 'PERSONAL',
    'COMUNICADOR', 'ADMIN', 'ADMIN_SISTEMA'
  );
$$;

COMMENT ON FUNCTION public.rol_conocido() IS
  'Verdadero si el rol del JWT pertenece al catálogo de roles del sistema.';

REVOKE ALL ON FUNCTION public.rol_editorial() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.rol_conocido() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.rol_editorial() TO app_bff;
GRANT EXECUTE ON FUNCTION public.rol_conocido() TO app_bff;

-- ── eventos: INSERT ─────────────────────────────────────────────────
-- PERSONAL: cualquier rol conocido (privado del dueño).
-- OFICIAL: COMUNICADOR/ADMIN (rango >= 1).
-- INSTITUCIONAL/FERIADO: solo ADMIN (rango >= 2).
-- ADMIN_SISTEMA queda fuera de la escritura editorial por rango -1.
DROP POLICY IF EXISTS eventos_insert ON public.eventos;
CREATE POLICY eventos_insert ON public.eventos FOR INSERT WITH CHECK (
  (
    tipo = 'PERSONAL'
    AND public.rol_conocido()
    AND usuario_id = (auth.jwt() ->> 'sub')::uuid
  ) OR (
    tipo = 'OFICIAL'
    AND public.rol_editorial() >= 1
  ) OR (
    tipo IN ('INSTITUCIONAL', 'FERIADO')
    AND public.rol_editorial() >= 2
  )
);

-- ── comunicados: INSERT ─────────────────────────────────────────────
-- COMUNICADOR/ADMIN. Se reemplaza la lista literal por el rango editorial
-- para que futuros roles lectores no ganen escritura por accidente.
DROP POLICY IF EXISTS comunicados_insert ON public.comunicados;
CREATE POLICY comunicados_insert ON public.comunicados FOR INSERT WITH CHECK (
  public.rol_editorial() >= 1
  AND autor_id = (auth.jwt() ->> 'sub')::uuid
);

-- ── Dashboard: audiencia con todos los lectores ─────────────────────
-- El denominador de alcance ya no es solo estudiantil: incluye PROFESOR y
-- PERSONAL. PERSONAL no tiene decanato, así que solo suma en comunicados
-- GLOBALES; en los dirigidos a un decanato queda fuera por su decanato NULL.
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
         OR NOT EXISTS (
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
  SELECT p.id, p.titulo, p.publicado_at, p.lecturas, p.audiencia
    FROM publicados p
   ORDER BY p.publicado_at DESC, p.id DESC;
END;
$$;

REVOKE ALL ON FUNCTION public.alcance_comunicados(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.alcance_comunicados(integer) TO app_bff;
