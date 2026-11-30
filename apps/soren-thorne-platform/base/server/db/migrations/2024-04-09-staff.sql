CREATE TABLE IF NOT EXISTS staff (
  email text PRIMARY KEY,
  name text NOT NULL,
  shop_id text,
  role text NOT NULL
);

--> statement-breakpoint
CREATE TABLE IF NOT EXISTS staff_sessions (
  token_hash text PRIMARY KEY,
  email text NOT NULL REFERENCES staff (email),
  area text NOT NULL,
  created_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL
);
