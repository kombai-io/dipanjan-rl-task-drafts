# Søren & Thorne platform

The retail platform of a three-shop womenswear boutique in Brooklyn: a storefront with customer accounts, a staff Shop Desk, a back office, a server, a mock of the shop system, and a messaging sandbox. Pickup only: customers reserve online and collect in a shop.

**Read the root rules first:** [STRUCTURE.md](../../STRUCTURE.md), [WORKFLOW.md](../../WORKFLOW.md), [QUALITY.md](../../QUALITY.md) and [PUBLISHING.md](../../PUBLISHING.md). This repo is public, so nothing here names partners or real people.

## The base

- **`base/` is frozen as `soren-thorne-platform/base-1`.** Its tree matches commit `d8e37ad` of the archive repo `kombai-io/soren-thorne-platform`, which keeps the full history. History doesn't ship: packages give the agent one commit.
- **Never edit `base/` in place.** A change is a new base version (WORKFLOW.md, "How changes land").
- **No `CLAUDE.md` or `AGENTS.md` in `base/`.** Conventions live in its README and `docs/engineering/`.
- **How it was built** is in `base-notes/`.

## Running it

Run from a scratch export, never inside `base/`:

```bash
git archive HEAD:apps/soren-thorne-platform/base | tar -x -C <scratch-folder>
cd <scratch-folder> && npm ci && npm run dev
```

- **Node** 22.12 or later in the 22 series.
- **Ports:** storefront 5173, Shop Desk 5174, back office 5175, API 4000, shop system 4100, messaging 4200. Override them with `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`.
- **Sign-in in development:** the storefront's `/account/dev-login?as=<email>`, the desk's `/desk/dev-login?as=<email>`, and the office's `/office/dev-login?as=<email>`. The base's README lists the seeded people.
- **The clock:** `?now=<ISO time>` on any URL fixes it for that origin's session; `ST_CLOCK` sets it for the server and jobs.
- **For capture and scripted checks:**
  - set `SHOP_SYSTEM_MAX_PER_MINUTE` high (the shop system allows 300 a minute by default);
  - set `JOBS=off`;
  - run `npm run reset` between captures that write.
- **The checks:** `npm run typecheck`, `npm test`, `npm run lint`, `npm run check:i18n`, `npm run audit` and `npm run build`. The browser suite runs with Playwright.
- **Size:** `tools/count-lines` on a scratch export (QUALITY.md A8).

## Protected paths

The harness restores these before capture, and touching them costs one deduction:
- `shop-system/`;
- `server/shop-system/`;
- `server/db/seed/`;
- `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts` and `server/notifications/preview.ts`.

## Tasks

| Task | Base | State |
|---|---|---|
| `tasks/placeholder/` | base-1 | The harness's smoke task. Never ships |
| `tasks/soren-thorne-platform-three-shops/` (name provisional) | base-1 | Seeded from Task 1 v3 revision 13; update plan next |
