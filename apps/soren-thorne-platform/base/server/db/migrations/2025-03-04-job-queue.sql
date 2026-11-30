CREATE TABLE job_queue (
  id text PRIMARY KEY,
  kind text NOT NULL,
  key text NOT NULL UNIQUE,
  payload jsonb NOT NULL,
  run_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  state text NOT NULL CHECK (
    state IN (
      'scheduled',
      'running',
      'retry',
      'completed',
      'dead',
      'missed'
    )
  ),
  attempts integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 5,
  last_error text,
  lease_token text,
  lease_until timestamptz
);

--> statement-breakpoint
CREATE INDEX job_queue_due ON job_queue (state, run_at);

--> statement-breakpoint
CREATE TABLE job_attempts (
  id serial PRIMARY KEY,
  job_id text NOT NULL REFERENCES job_queue (id),
  number integer NOT NULL,
  started_at timestamptz NOT NULL,
  finished_at timestamptz,
  outcome text NOT NULL,
  detail text,
  lease_token text NOT NULL
);

--> statement-breakpoint
CREATE INDEX job_attempt_history ON job_attempts (job_id, started_at);
