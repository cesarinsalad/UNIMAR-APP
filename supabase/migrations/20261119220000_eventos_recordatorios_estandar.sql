-- ═══════════════════════════════════════════════════════════════════
-- Migración: recordatorios estándar automáticos para todos los eventos
--
-- Reemplaza el campo manual `recordatorio_minutos` por un estándar fijo
-- de dos hitos (DIA_ANTES y PROXIMO) aplicado a todos los eventos:
--   - Eventos con hora (`dia_completo = false`):
--       * DIA_ANTES: 24 h antes de `inicio_at`
--       * PROXIMO: 2 h antes de `inicio_at`
--   - Eventos de todo el día (`dia_completo = true`):
--       * DIA_ANTES: día anterior a las 9:00 a. m. (America/Caracas)
--       * PROXIMO: mismo día a las 8:00 a. m. (America/Caracas)
--
-- `evento_recordatorios_enviados` suma la columna `hito` a su clave
-- primaria para garantizar idempotencia independiente por hito, y un
-- trigger SECURITY DEFINER limpia los envíos previos cuando el evento se
-- reprograma (cambia `inicio_at` o `dia_completo`), ya que los updates
-- del API corren bajo claims de usuario y la tabla es solo-sistema.
-- ═══════════════════════════════════════════════════════════════════

ALTER TABLE eventos DROP COLUMN IF EXISTS recordatorio_minutos;

ALTER TABLE evento_recordatorios_enviados
  ADD COLUMN hito text;

UPDATE evento_recordatorios_enviados
   SET hito = 'DIA_ANTES'
 WHERE hito IS NULL;

ALTER TABLE evento_recordatorios_enviados
  ALTER COLUMN hito SET NOT NULL,
  ADD CONSTRAINT evento_recordatorios_enviados_hito_check
    CHECK (hito IN ('DIA_ANTES', 'PROXIMO'));

ALTER TABLE evento_recordatorios_enviados
  DROP CONSTRAINT evento_recordatorios_enviados_pkey,
  ADD PRIMARY KEY (evento_id, hito, usuario_id);

CREATE OR REPLACE FUNCTION public.reiniciar_recordatorios_al_reprogramar()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.inicio_at IS DISTINCT FROM NEW.inicio_at
     OR OLD.dia_completo IS DISTINCT FROM NEW.dia_completo THEN
    DELETE FROM public.evento_recordatorios_enviados
     WHERE evento_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER eventos_reiniciar_recordatorios
  AFTER UPDATE OF inicio_at, dia_completo ON public.eventos
  FOR EACH ROW
  EXECUTE FUNCTION public.reiniciar_recordatorios_al_reprogramar();
