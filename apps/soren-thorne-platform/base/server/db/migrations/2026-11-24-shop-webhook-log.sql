CREATE TABLE shop_webhook_events (
  id text PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('sale', 'delivery')),
  shop text NOT NULL,
  ref text NOT NULL,
  fingerprint text NOT NULL,
  body jsonb NOT NULL,
  at timestamptz NOT NULL,
  received_at timestamptz NOT NULL
);
