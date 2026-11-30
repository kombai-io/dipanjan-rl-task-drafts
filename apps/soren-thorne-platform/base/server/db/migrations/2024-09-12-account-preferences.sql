ALTER TABLE customers
ADD COLUMN saved_sizes text[] NOT NULL DEFAULT '{}';

--> statement-breakpoint
ALTER TABLE saved_pieces
ADD COLUMN size text;

--> statement-breakpoint
CREATE TABLE customer_sign_in_links (
  token_hash text PRIMARY KEY,
  customer_id text NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL CHECK (expires_at > created_at)
);
