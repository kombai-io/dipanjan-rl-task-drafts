CREATE TABLE customer_notification_preferences (
  customer_id TEXT PRIMARY KEY REFERENCES customers (id),
  reminders BOOLEAN NOT NULL DEFAULT true,
  digest BOOLEAN NOT NULL DEFAULT true,
  newsletter BOOLEAN NOT NULL DEFAULT false,
  events BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL
);

--> statement-breakpoint
CREATE TABLE customer_data_exports (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers (id),
  requested_at TIMESTAMPTZ NOT NULL,
  ready_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('queued', 'ready', 'failed')),
  document JSONB
);

--> statement-breakpoint
CREATE INDEX customer_exports_by_customer_idx ON customer_data_exports (customer_id, requested_at);

--> statement-breakpoint
CREATE TABLE customer_deletion_requests (
  token_hash TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers (id),
  requested_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  used_at TIMESTAMPTZ
);

--> statement-breakpoint
CREATE INDEX customer_deletion_by_customer_idx ON customer_deletion_requests (customer_id);
