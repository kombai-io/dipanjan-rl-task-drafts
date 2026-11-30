CREATE TABLE hem_tickets (
  ref text PRIMARY KEY CHECK (ref ~ '^HM-[A-Z0-9]{4}$'),
  customer_id text NOT NULL REFERENCES customers (id),
  customer_name text NOT NULL,
  phone text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('en', 'es')),
  purchase_id text NOT NULL,
  slug text NOT NULL REFERENCES products (slug),
  size text NOT NULL,
  inseam double precision NOT NULL CHECK (inseam > 0),
  unit text NOT NULL CHECK (unit IN ('cm', 'in')),
  pinned_note text NOT NULL,
  notes text NOT NULL,
  promised_date date NOT NULL,
  status text NOT NULL CHECK (
    status IN (
      'taken-in',
      'with-tailor',
      'back',
      'ready',
      'collected'
    )
  ),
  taken_at timestamptz NOT NULL,
  out_at timestamptz CHECK (out_at >= taken_at),
  back_at timestamptz CHECK (
    out_at IS NOT NULL
    AND back_at >= out_at
    OR back_at IS NULL
  ),
  ready_at timestamptz CHECK (
    back_at IS NOT NULL
    AND ready_at >= back_at
    OR ready_at IS NULL
  ),
  collected_at timestamptz CHECK (
    ready_at IS NOT NULL
    AND collected_at >= ready_at
    OR collected_at IS NULL
  ),
  taken_by text NOT NULL REFERENCES staff (email),
  out_by text REFERENCES staff (email),
  back_by text REFERENCES staff (email),
  ready_by text REFERENCES staff (email),
  collected_by text REFERENCES staff (email)
);

--> statement-breakpoint
CREATE INDEX hem_customer_history ON hem_tickets (customer_id, taken_at DESC);

--> statement-breakpoint
CREATE INDEX hem_tailor_round ON hem_tickets (promised_date, status);
