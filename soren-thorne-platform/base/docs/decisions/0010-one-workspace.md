# 0010: One workspace for all three apps

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

The storefront, Shop Desk and the office read the same products, shop records and API contracts. If a response changes shape, every app that reads it has to change in the same commit.

It's been set up like this since 2024, but it was never written down.

## Decision

Everything stays in one repository as npm workspaces: the three apps, `packages/shared`, the two UI kits, the server, and the local shop system and messaging services. Each app has its own Vite build. Shared code lives in the package that owns it, and there's one lockfile at the root.

## Consequences

- `npm run typecheck` from the root checks every reader of a contract.
- The desk and office can take on a dependency without it ending up in the storefront's bundle.
- One `npm ci` installs everything.
