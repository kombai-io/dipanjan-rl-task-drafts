CREATE TABLE IF NOT EXISTS newsletter_subscriptions (
  email text PRIMARY KEY,
  subscribed_at timestamptz NOT NULL
);
