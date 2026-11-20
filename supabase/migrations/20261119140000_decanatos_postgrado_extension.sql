-- Catálogo de decanatos completo: se suman Postgrado y Extensión.
--
-- Los ids van explícitos (1-7) a propósito. En un `supabase db reset` las
-- migraciones corren ANTES del seed: si este INSERT tomara el siguiente id de
-- la secuencia, en una tabla vacía Postgrado y Extensión ocuparían 1 y 2 y
-- desplazarían al resto. Todo el repo asume los ids canónicos (el seed apunta
-- al decanato 5 = Ingeniería y Afines; las pruebas RLS y docs/e2e también).
--
-- Idempotente: omite las filas cuyo nombre o id ya existan, así una BD con el
-- catálogo previo solo recibe las dos nuevas.
INSERT INTO decanatos (id, nombre) OVERRIDING SYSTEM VALUE
SELECT v.id, v.nombre
  FROM (VALUES
    (1, 'Estudios Generales'),
    (2, 'Humanidades, Artes y Educación'),
    (3, 'Ciencias Económicas y Sociales'),
    (4, 'Ciencias Jurídicas y Políticas'),
    (5, 'Ingeniería y Afines'),
    (6, 'Postgrado'),
    (7, 'Extensión')
  ) AS v(id, nombre)
 WHERE NOT EXISTS (SELECT 1 FROM decanatos d WHERE d.nombre = v.nombre)
   AND NOT EXISTS (SELECT 1 FROM decanatos d WHERE d.id = v.id);

-- Los INSERT con id explícito no avanzan la secuencia: se deja en el máximo
-- para que futuras altas del catálogo no choquen.
SELECT setval(
  pg_get_serial_sequence('decanatos', 'id'),
  (SELECT MAX(id) FROM decanatos)
);
