-- ═══════════════════════════════════════════════════════════════════
-- Migración: comunicado_interes
-- Confirmación positiva y opcional del lector ("me resultó interesante
-- o relevante"). Sin pulgar abajo ni reacciones negativas.
--
-- Es independiente de `comunicado_lecturas`: la lectura se registra sola
-- al abrir el detalle, mientras que el interés es una acción explícita.
-- PK compuesta: un usuario confirma una sola vez por comunicado.
-- ═══════════════════════════════════════════════════════════════════

CREATE TABLE comunicado_interes (
  comunicado_id uuid NOT NULL REFERENCES comunicados(id) ON DELETE CASCADE,
  usuario_id    uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  created_at    timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (comunicado_id, usuario_id)
);

CREATE INDEX idx_interes_comunicado ON comunicado_interes (comunicado_id);

GRANT SELECT, INSERT, DELETE ON comunicado_interes TO app_bff;

ALTER TABLE comunicado_interes ENABLE ROW LEVEL SECURITY;

-- ── SELECT ──
-- Mismo alcance que `comunicado_lecturas`: el usuario ve su propia fila;
-- autor y ADMIN ven las filas del comunicado para poder agregar el conteo.
-- La API nunca expone `usuario_id`: solo devuelve números.
CREATE POLICY interes_select ON comunicado_interes FOR SELECT USING (
  usuario_id = (auth.jwt() ->> 'sub')::uuid
  OR (auth.jwt() ->> 'role') = 'ADMIN'
  OR EXISTS (
    SELECT 1 FROM comunicados c
    WHERE c.id = comunicado_id
      AND c.autor_id = (auth.jwt() ->> 'sub')::uuid
  )
);

-- ── INSERT ──
-- Solo la fila propia, sobre un comunicado PUBLICADO y visible (la RLS de
-- `comunicados` aplica al EXISTS). El autor no se auto-confirma: su fila
-- ensuciaría la estadística de lectores.
CREATE POLICY interes_insert ON comunicado_interes FOR INSERT
  WITH CHECK (
    usuario_id = (auth.jwt() ->> 'sub')::uuid
    AND EXISTS (
      SELECT 1 FROM comunicados c
      WHERE c.id = comunicado_id
        AND c.estado = 'PUBLICADO'
        AND c.autor_id <> (auth.jwt() ->> 'sub')::uuid
    )
  );

-- ── DELETE ──
-- Retirar la confirmación es potestad exclusiva de quien la emitió.
CREATE POLICY interes_delete ON comunicado_interes FOR DELETE USING (
  usuario_id = (auth.jwt() ->> 'sub')::uuid
);
