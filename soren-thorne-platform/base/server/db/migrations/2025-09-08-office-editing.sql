create table office_records (
  kind text not null,
  id text not null,
  record jsonb not null,
  revision integer not null default 1 check (revision > 0),
  primary key (kind, id)
);
