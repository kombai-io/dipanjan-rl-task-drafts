CREATE TABLE office_editions (
  domain text NOT NULL,
  record_id text NOT NULL,
  version integer NOT NULL,
  value jsonb NOT NULL,
  action text NOT NULL,
  actor text NOT NULL,
  at timestamptz NOT NULL,
  PRIMARY KEY (domain, record_id, version)
);

--> statement-breakpoint
CREATE INDEX office_editions_asof ON office_editions (domain, record_id, at DESC, version DESC);
