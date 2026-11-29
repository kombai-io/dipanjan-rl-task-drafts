# 0012: PGlite on laptops, Postgres in production

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

The desk and office need a proper relational database, with transactions and migrations. I didn't want starting the platform on a laptop to mean installing and running a Postgres server first.

## Decision

Locally the server runs PGlite, with its files in `.data/db`. With `DATABASE_URL` set, it connects to PostgreSQL instead. Both run the same SQL files from `server/db/migrations`, and each one is recorded in `schema_migrations` once it has run.

## Consequences

Edits survive a restart. Each copy of the platform has its own data directory, so a second copy never touches the first one's database.
