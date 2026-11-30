CREATE TABLE event_rooms (
  slug text PRIMARY KEY,
  capacity integer NOT NULL CHECK (capacity > 0),
  revision integer NOT NULL DEFAULT 1
);

--> statement-breakpoint
CREATE TABLE event_bookings (
  id text PRIMARY KEY,
  event_slug text NOT NULL REFERENCES event_rooms (slug),
  name text NOT NULL,
  email text NOT NULL,
  guests integer NOT NULL CHECK (guests BETWEEN 1 AND 6),
  locale text NOT NULL CHECK (locale IN ('en', 'es')),
  token_hash text UNIQUE NOT NULL,
  created_at timestamptz NOT NULL,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  checked_at timestamptz
);

--> statement-breakpoint
CREATE INDEX bookings_by_room ON event_bookings (event_slug, created_at, id);

--> statement-breakpoint
CREATE INDEX bookings_by_email ON event_bookings (email);
