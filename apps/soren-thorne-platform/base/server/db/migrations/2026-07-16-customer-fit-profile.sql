CREATE TABLE customer_fit_profile (
  customer_id TEXT NOT NULL REFERENCES customers (id),
  brand TEXT NOT NULL,
  size TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  changed_at TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (customer_id, brand)
);
