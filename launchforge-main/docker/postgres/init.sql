CREATE TABLE IF NOT EXISTS startup_ideas (
  id BIGSERIAL PRIMARY KEY,
  prompt TEXT NOT NULL,
  name TEXT NOT NULL,
  pitch TEXT NOT NULL,
  customer TEXT NOT NULL,
  pain TEXT NOT NULL,
  offer TEXT NOT NULL,
  mvp TEXT NOT NULL,
  wedge TEXT NOT NULL,
  launch_move TEXT NOT NULL,
  biggest_assumption TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS startup_ideas_created_at_idx
  ON startup_ideas (created_at DESC);
