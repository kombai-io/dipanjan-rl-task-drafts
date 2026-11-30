CREATE TABLE provider_receipts (
  id text PRIMARY KEY,
  message_id text NOT NULL,
  client_id text NOT NULL,
  status text NOT NULL,
  occurred_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL,
  reason text,
  recipient text NOT NULL,
  kind text NOT NULL
);

--> statement-breakpoint
CREATE INDEX receipt_message_history ON provider_receipts (client_id, occurred_at);
