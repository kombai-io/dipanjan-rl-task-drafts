CREATE TABLE IF NOT EXISTS products (
  slug text PRIMARY KEY,
  position integer NOT NULL,
  record jsonb NOT NULL
);

--> statement-breakpoint
CREATE TABLE IF NOT EXISTS events (
  position integer PRIMARY KEY,
  record jsonb NOT NULL
);

--> statement-breakpoint
CREATE TABLE IF NOT EXISTS seed_versions (name text PRIMARY KEY);
