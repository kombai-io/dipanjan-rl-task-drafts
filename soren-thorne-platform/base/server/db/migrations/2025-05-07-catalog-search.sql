CREATE TABLE search_snapshots (
  id text PRIMARY KEY,
  exported_at timestamptz NOT NULL,
  built_at timestamptz NOT NULL,
  record jsonb NOT NULL
);
