CREATE TABLE message_deliveries (
  id text PRIMARY KEY,
  ref text,
  recipient text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'es')),
  kind text NOT NULL CHECK (kind IN ('email', 'text')),
  name text NOT NULL,
  subject text,
  body text NOT NULL,
  send_at timestamptz NOT NULL,
  sent_at timestamptz NOT NULL CHECK (sent_at >= send_at)
);

--> statement-breakpoint
CREATE INDEX message_deliveries_ref ON message_deliveries (ref, send_at);

--> statement-breakpoint
CREATE INDEX message_deliveries_recent ON message_deliveries (sent_at DESC, id);
