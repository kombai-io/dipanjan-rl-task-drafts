CREATE TABLE saved_pieces (
  customer_id text NOT NULL REFERENCES customers (id) ON DELETE CASCADE,
  slug text NOT NULL REFERENCES products (slug),
  saved_at timestamptz NOT NULL,
  PRIMARY KEY (customer_id, slug)
);
