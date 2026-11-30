CREATE TABLE counter_issues (
  id text PRIMARY KEY,
  shop_id text NOT NULL,
  title text NOT NULL,
  kind text NOT NULL CHECK (
    kind IN ('callback', 'piece', 'hold-extension', 'handover')
  ),
  owner_email text NOT NULL REFERENCES staff (email),
  due_on text NOT NULL,
  reservation_ref text,
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved')),
  created_at timestamptz NOT NULL,
  updated_at timestamptz NOT NULL,
  resolved_at timestamptz,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0)
);

--> statement-breakpoint
CREATE INDEX counter_issues_shop_status ON counter_issues (shop_id, status, due_on);

--> statement-breakpoint
CREATE TABLE counter_issue_notes (
  id text PRIMARY KEY,
  issue_id text NOT NULL REFERENCES counter_issues (id),
  author_email text NOT NULL REFERENCES staff (email),
  body text NOT NULL,
  created_at timestamptz NOT NULL,
  edited_at timestamptz,
  version integer NOT NULL DEFAULT 1 CHECK (version > 0)
);

--> statement-breakpoint
CREATE INDEX counter_issue_notes_thread ON counter_issue_notes (issue_id, created_at);

--> statement-breakpoint
ALTER TABLE desk_notes
ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version > 0);

--> statement-breakpoint
ALTER TABLE desk_customer_notes
ADD COLUMN version integer NOT NULL DEFAULT 1 CHECK (version > 0);
