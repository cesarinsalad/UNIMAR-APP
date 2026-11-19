-- Categorías editoriales DEFINITIVAS del comunicado (12 temáticas).
--
-- La migración anterior (20261006110000) fijó un CHECK con tres categorías
-- genéricas (ACADEMICO / EVENTO / INSTITUCIONAL). Aquí se reemplaza por el
-- catálogo definitivo decidido por la universidad. Las filas existentes se
-- reasignan a 'OTROS' (no se inventa semántica); el seed y los nuevos
-- comunicados usan las claves nuevas.
--
-- Las claves son ASCII y estables en el wire (las etiquetas con acentos y
-- espacios viven en la UI: mobile/src/features/comunicaciones/categorias.ts).
ALTER TABLE comunicados
  DROP CONSTRAINT IF EXISTS comunicados_categoria_check;

UPDATE comunicados
   SET categoria = 'OTROS'
 WHERE categoria IN ('ACADEMICO', 'EVENTO', 'INSTITUCIONAL');

ALTER TABLE comunicados
  ADD CONSTRAINT comunicados_categoria_check
  CHECK (categoria IN (
    'DECANATOS',
    'EXTENSION',
    'CULTURA',
    'POSTGRADO',
    'DEPORTE',
    'RELIGION',
    'PRENSA',
    'FERIAS_EXPOSICIONES',
    'CONFERENCIAS_TALLERES',
    'PROMOCIONES_GRADO',
    'INSCRIPCIONES',
    'OTROS'
  ));
