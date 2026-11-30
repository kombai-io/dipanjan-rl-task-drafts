create table customer_request_versions (
  request_id text not null,
  version integer not null check (version > 0),
  shop_id text not null,
  changed_at timestamptz not null,
  actor text not null references staff (email),
  record jsonb not null,
  body text not null,
  primary key (request_id, version)
);

--> statement-breakpoint
create index customer_request_shop_date on customer_request_versions (shop_id, changed_at, request_id);
