create table copy_sources (
  kind text not null,
  record_id text not null,
  record jsonb not null,
  primary key (kind, record_id)
);
