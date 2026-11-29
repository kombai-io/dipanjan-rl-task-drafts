create table lookbook_publications (
  slug text not null,
  version integer not null,
  published_at timestamptz not null,
  record jsonb not null,
  primary key (slug, version)
);
