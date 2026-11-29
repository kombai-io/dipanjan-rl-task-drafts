CREATE TABLE desk_notes (
  id serial PRIMARY KEY,
  ref text NOT NULL,
  body text NOT NULL,
  author_email text NOT NULL REFERENCES staff (email),
  created_at timestamptz NOT NULL
);

--> statement-breakpoint
CREATE INDEX desk_notes_reservation ON desk_notes (ref, created_at, id);
