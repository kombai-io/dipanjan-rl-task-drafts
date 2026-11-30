CREATE TABLE audit_log (
  id serial PRIMARY KEY,
  actor text NOT NULL,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text NOT NULL,
  at timestamptz NOT NULL,
  before jsonb,
  after jsonb
);

--> statement-breakpoint
CREATE INDEX audit_entity_history ON audit_log (entity, entity_id, at DESC, id DESC);

--> statement-breakpoint
ALTER TABLE desk_notes
ADD COLUMN edited_at timestamptz;

--> statement-breakpoint
CREATE TABLE desk_customer_notes (
  id serial PRIMARY KEY,
  customer_key text NOT NULL,
  body text NOT NULL,
  author_email text NOT NULL REFERENCES staff (email),
  created_at timestamptz NOT NULL,
  edited_at timestamptz
);

--> statement-breakpoint
CREATE INDEX desk_notes_customer_history ON desk_customer_notes (customer_key, created_at, id);

--> statement-breakpoint
ALTER TABLE message_deliveries
ADD COLUMN status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'failed')),
ADD COLUMN attempts integer NOT NULL DEFAULT 1 CHECK (attempts > 0),
ADD COLUMN last_error text;

--> statement-breakpoint
ALTER TABLE customer_sign_in_links
ADD COLUMN used_at timestamptz;

--> statement-breakpoint
UPDATE staff_sessions
SET
  expires_at = LEAST(expires_at, created_at + interval '10 hours')
WHERE
  area = 'desk';

--> statement-breakpoint
CREATE TABLE help_feedback (
  id serial PRIMARY KEY,
  slug text NOT NULL,
  helpful boolean NOT NULL,
  at timestamptz NOT NULL
);
