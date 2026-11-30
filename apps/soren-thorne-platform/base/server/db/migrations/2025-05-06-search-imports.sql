CREATE TABLE search_export_imports (
  exported_at timestamptz PRIMARY KEY,
  imported_at timestamptz NOT NULL,
  stock jsonb NOT NULL
);

--> statement-breakpoint
CREATE INDEX search_export_imported_at ON search_export_imports (imported_at);
