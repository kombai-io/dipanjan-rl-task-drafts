# Build and start commands instead of a Docker image

24 November 2026. This follows `2026-11-24-01-rulings-on-pre-build-review.md`.

## The change

Don't build a Docker image; a container for the repo is made later, outside this work. In its place, the repo needs two commands that run the built platform as a whole:

- **`npm run build`:** builds every workspace.
- **`npm run start`:** serves the built web, desk and office apps, the API and the sandbox, with `TZ=America/New_York` and `ST_DEV_LOGIN=1`. When there's no data yet, it seeds from the committed seed, as `npm run dev` does.

`npm run dev` stays for development. After `npm ci`, nothing needs the network: PGlite only, no outside services.

## What goes with it

1. **Dev sign-in.** The dev sign-in routes (`/account/dev-login`, `/desk/dev-login`, `/office/dev-login`) work only when `ST_DEV_LOGIN=1`, not depending on `NODE_ENV`. Without it, they don't exist. `dev` and `start` both set it, so the built platform keeps them.
2. **Ports.**
   - The five ports (web 5173, desk 5174, office 5175, API 4000, sandbox 4100) are defaults, overridable by `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT` and `SANDBOX_PORT`.
   - They're read when each process starts, never baked in at build. Each app reaches the API through its own same-origin `/api` proxy, so a built bundle names no port, and the API finds the sandbox through `SANDBOX_PORT`.
3. **Data.** The database and the sandbox keep their data inside the repo folder (`.data/`, git-ignored), so two copies of the repo run side by side without sharing ports or state.
4. **The time zone.** `TZ=America/New_York` is set in the npm scripts (`dev`, `start`, the jobs and the tests), per item 8 of the rulings.
5. **At the freeze:** only `main`, the history builder's history ending in its neutral tip, and the base commit's hash in `setup/base_commit.txt`.

## Changed files

- `instructions/product.md`, draft 7:
  - §2: the `npm run dev` paragraph, and a new "Ports" paragraph;
  - §7: the time-zone line ("npm scripts"), and "Sign-in", now gated on `ST_DEV_LOGIN=1`;
  - §9: "Shared, at the end"; M4, now "from a clean clone, `npm ci`, `npm run build` and `npm run start` bring the whole platform up offline, with dev sign-in working, and a second copy runs alongside on overridden ports"; and "Running the built platform", which replaces the Docker block.
- `instructions/START_HERE.md`: Who does what, the first row; How, a new "Running it" line.

## Your plan

Put the `build` and `start` scripts, the sign-in setting, the port overrides with the `/api` proxy, and `.data/` into Phase 0's root scripts and app scaffolding. At M4, replace any Docker step with the clean-clone check above, including a second copy on overridden ports. Drop any Docker work you'd planned, and log the change in `wip/build_decisions.md`.
