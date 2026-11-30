CREATE TABLE counter_writes (
  key text PRIMARY KEY,
  fingerprint text NOT NULL,
  actor text NOT NULL REFERENCES staff (email),
  at timestamptz NOT NULL,
  result jsonb
);

--> statement-breakpoint
CREATE TABLE counter_count_sheets (
  id text PRIMARY KEY,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0),
  prepared_by text NOT NULL REFERENCES staff (email),
  created_at timestamptz NOT NULL,
  posted_at timestamptz,
  posted_by text REFERENCES staff (email),
  vendor_count_id text,
  lines jsonb NOT NULL
);

--> statement-breakpoint
CREATE INDEX counter_count_sheets_recent ON counter_count_sheets (created_at);
