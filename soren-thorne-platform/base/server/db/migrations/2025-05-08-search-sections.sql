CREATE TABLE search_sections (
  id text PRIMARY KEY,
  built_at timestamptz NOT NULL,
  record jsonb NOT NULL
);
