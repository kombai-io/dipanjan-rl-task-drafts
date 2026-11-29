create table audit_archives (
  entry_id integer primary key references audit_log (id),
  archived_at timestamptz not null
);

--> statement-breakpoint
create table audit_archive_runs (
  month text primary key,
  run_at timestamptz not null,
  cutoff timestamptz not null,
  days integer not null,
  archived integer not null
);
