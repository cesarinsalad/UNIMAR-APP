-- Categoría editorial OBLIGATORIA en todo comunicado.
--
-- La migración anterior (20261119120000) trajo el catálogo definitivo de 12
-- categorías, pero dejó la columna nullable por compatibilidad. Decisión
-- de producto: ningún comunicado puede quedar sin categoría (el eyebrow del
-- listado muestra SIEMPRE la categoría, nunca la audiencia).
--
-- 1) Relleno de las filas históricas sin categoría: 'OTROS' (no se inventa
--    semántica; los editores pueden reclasificarlas después).
-- 2) NOT NULL: el BFF (Zod) exige `categoria` al crear; el repositorio nunca
--    inserta null.
UPDATE comunicados SET categoria = 'OTROS' WHERE categoria IS NULL;

ALTER TABLE comunicados ALTER COLUMN categoria SET NOT NULL;
