ALTER TABLE newsletter_subscriptions
ADD COLUMN locale TEXT NOT NULL DEFAULT 'en',
ADD COLUMN topics JSONB NOT NULL DEFAULT '[]'::jsonb,
ADD COLUMN confirmed_at TIMESTAMPTZ,
ADD COLUMN unsubscribed_at TIMESTAMPTZ;

--> statement-breakpoint
UPDATE newsletter_subscriptions
SET
  confirmed_at = subscribed_at;

--> statement-breakpoint
CREATE TABLE newsletter_access (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL REFERENCES newsletter_subscriptions (email) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

--> statement-breakpoint
CREATE INDEX newsletter_access_email_idx ON newsletter_access (email);
