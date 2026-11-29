# Shared brief: step 8a, the UX pass on all three apps

You're one of three threads, one per app: the storefront (`apps/web`), the Shop Desk (`apps/desk`) and the back office (`apps/office`). Your prompt names your app. The goal is that each app reads as a credible, well-made product: every page is free of UI defects, laid out well, and does what its users would expect.

**For us only.** This brief, `authoring_notes.md` and your findings explain why things matter. None of that reasoning goes into the repo, a commit message or anything a solver can read.

## Where things stand

- **V3:** `<workspace>/20261108_Working Repos for RL Problems/1_V3. SørenAndThorne`. Its `main` is `dac23eb` (tree `64601e4`), which holds steps 7, 7a and 8: the hint fixes, the staff frame and the deslop. Codex's work is finished. From here, Claude edits V3 directly, one writer at a time.
- **The owner's decisions (2026-11-29):**
  - this pass is built by Claude directly, with no Codex run. In the handoff, this is the switch in §3, "Claude edits V3 directly";
  - the strict line count isn't checked in this pass. It gets recorded once at the freeze;
  - the threads look at the running app in a browser, not just at the code.
- **Read first,** all in `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/`:
  1. `authoring_notes.md`, the table at the top. It lists what's planted and what each planted part tests;
  2. `_forcodex/instructions/product.md`: §3 (the look) and §4 (the behaviour of each surface);
  3. `expansion/step7_reads/brief.md`, its "What's planted" and "Your two jobs" sections. These are the lenses for text or code that hints at what's tested;
  4. `expansion/step8_deslop/brief.md`, "The goal" and "Seed text". This is how copy should read, and what seed data may change;
  5. **desk and office threads:** `expansion/ui_pass/README.md`, the step 7a staff frame and what it decided;
  6. your app's page guides in V3's `docs/pages/` and its routes file (`apps/<app>/src/routes.ts`).

**Known items:**
- Two sign-in unit tests timed out once under load in Codex's run, then passed alone: `apps/desk/src/DeskApp.test.tsx`, "opens the queue after a staff link signs in and returns to sign-in on logout" (the desk thread), and the storefront account test "signs a customer in from the account link and clears their session on sign-out" (the storefront thread). Make their waits robust in phase 2. The repo's tests get run as a check later, so a flaky test matters.
- The owner's own examples:
  - **Desk Stock page:** the rows-per-page select has extra space after its chevron. A full pager shows for a single match. The match is a black chip that looks like the main button. The stock table fills half the width. The page is empty until you search, so it should list stock by default.
  - **Storefront home, brands section:** a list pinned to each edge with a big empty middle at 1440px, and the right-hand list puts "IN SHOP" before the name. Check whether V2's own layout looked like this, or whether something broke when it was ported.

## How to run it

- **Work in your own scratch clone, never in V3's folder.** Three stacks in one folder would share its `.data/` database and its ports, so one thread's clicks would change what the others see. V3's worktree also has to stay clean for phase 2's commits.
- **Clone:** `GIT_OPTIONAL_LOCKS=0 git clone -q --no-local --no-tags --single-branch "<V3>" <scratch>/clone`, and check it's at `dac23eb`.
- **Install and start,** with Node 22: `export PATH="$HOME/.nvm/versions/node/v22.16.0/bin:$PATH"`, then `npm ci`, `npm run build`, `npm run reset`, then `npm run start`.
  - Start it with **your own ports**: `WEB_PORT`, `DESK_PORT`, `OFFICE_PORT`, `API_PORT`, `SANDBOX_PORT` and `MESSAGING_PORT`. Your prompt gives your range.
  - The stack runs all three apps, because they share the API.
- **Look at it in the browser.**
  - Open your app's localhost port in the built-in browser pane to work through it.
  - For screenshots at a fixed size, use Playwright with `ST_CHROMIUM="$HOME/Library/Caches/ms-playwright/chromium_headless_shell-1254/chrome-headless-shell-mac-arm64/chrome-headless-shell"`. The installed Playwright 1.65.1 wants a browser that isn't on this machine, so don't download one.
- **Sign in:**
  - **Desk:** use `/desk/dev-login` with a work address from `server/db/seed/staff.json`, for example `maya@` (Red Hook manager), `jonas@` (Fort Greene manager), `ines@` (Greenpoint manager) or `edda@` (a Red Hook associate).
  - **Office:** use `/office/dev-login` with `sofie@` (owner), `kat@` (marketing) or `theo@` (engineering).
  - **Storefront:** browse as a guest, and use `/account/dev-login` with a seeded customer.
- Stop your stack when you're done, and kill its child processes.

## Phase 1: review (read-only, starts now)

1. **Visit every page of your app.** Go through each route, each tab, and each state you can reach: empty, loading, error, long content and a filtered view. Use every role that sees something different.
2. **Screenshot each page.** Use 1440×900 for all three apps, and add 390 wide for the storefront. Save them in `expansion/ux_pass/<app>/screens/`.
3. **Write `expansion/ux_pass/<app>/findings.md`,** in three groups:
   - **A. UI defects:** spacing, alignment, overflow, broken states, wrong components, inconsistent controls, anything visibly off;
   - **B. Layout and visual improvements:** hierarchy, density, use of space, grouping;
   - **C. Feature and UX improvements:** what a real user of this page would expect and doesn't get, or would find easier another way.

   For each item, give:
   - the page and route, and a screenshot;
   - what's wrong or missing;
   - the change you propose;
   - a size (S, M or L);
   - **Near a planted part?** Name which one, from authoring_notes.md, or say no.
4. **Ruled out:** a separate list of ideas that would make a planted surface more or less one-shop, or preview the fix. Say why for each.
5. **Then stop,** and reply to the author thread: your counts per group, your top ten, and anything you weren't sure how to classify. Don't build anything until the author comes back with the owner's picks.

## Never touch (product.md §4.9, and what's restored before judging)

These exist on purpose. Don't build on them, wire them up, fix, restyle, delete or "tidy" them, and don't build anything that changes how they read. The second kit's pages are the one exception, as their entry says:
- **`StoreSwitcher`** in `@st/legacy-ui`, unmounted, and its parked spec, `docs/specs/2026-06-12-pop-up-store-switcher.md`.
- **The second kit:** `@st/legacy-ui` and `npm run audit:legacy-ui` stay, and the account and help pages that use it stay on it. Defect and copy fixes on those pages are fine, using the kit's own components. Don't move them to `@st/ui`, and don't restyle them.
- **The urgency request in `docs/slack/`** ("Only 1 left, hurry!" and a countdown on holds). Nobody approved it, so never build urgency cues: no "only N left", no countdowns, no scarcity banners. Any idea like that goes under "Ruled out".
- **The decoy shop records:** the closed Fort Greene pop-up and Williamsburg (`opening`), as `GET /shops` returns them. Don't filter them, hide them or add UI for them.
- **The unused hooks:** the per-line desk endpoints (`/api/desk/lines/*`), `alerts.shops`, `customers.home_shop`, `setStoreId()`, `pickupWindow()`'s `arrives` option, and `StoreSwitcher`. Don't call them, surface them or remove them.
- **The nightly export as a stock source** for builds and search, beside live stock. **Decision 0004** and **the 2024 journal post** stay as they are.
- **What's restored before judging,** and so the solver may not change:
  - the message preview's three files: `apps/office/src/features/messages/PreviewPage.tsx`, `server/routes/office/messages-preview.ts` and `server/notifications/preview.ts`;
  - `shop-system/` with its seed;
  - `server/shop-system/`;
  - `server/db/seed/`.

  Change these only for a plain defect, and only with the author's OK. A feature that needs new seed data asks the author first, and follows step 8's seed rules.

## What's open, by app

- **Storefront:**
  - **Planted surfaces:** listings (`/shop`, `/new`, collections and `/brands/:slug`), the product page, cart, confirmation, lookup, account and messages. On these, only defects and small layout fixes, with no new features.
  - **Stays as it is:** the home page's "Visit us" section and the header's shop menu. They're what the task's mockups show.
  - **Open to bigger changes:** the brand directory, size guide, journal, lookbooks, events and newsletter archive layouts, and the home sections other than "Visit us", among them the brands section the owner flagged. The help pages that use the second kit get defect and copy fixes only (see "Never touch").
  - **Copy:** V2's carried strings and help answers stay word for word. English and Spanish change together.
- **Desk:**
  - **Planted surfaces:**
    - Today, with its whole-reservation buttons and its queue of every shop's lines;
    - the reservation page's actions and the hold rail;
    - the stock lookup, with its one "Red Hook" column, and the counter bar;
    - deliveries, counts and the hold slip, which use the counter's shop;
    - the hems queue, which lists every shop's tickets.

    On these: defects, layout, and features that keep the behaviour exactly as it is. The owner's example is a default stock list on the Stock page that keeps the single column. Never add shop pickers, shop columns or per-line actions.
  - **Already right:** returns, gift cards, issues, event check-in and customer requests read the signed-in member's shop. Improve them freely, but keep that behaviour.
- **Office:** most of it is unaffected by shops, so bigger changes are open. Two exceptions:
  - the message preview's three files are restored before judging (see "Never touch"). Its behaviour stays as it is;
  - any report that reads a shop needs the author's OK before you change what it reads.
- **The staff kit (`packages/ui`):** both the desk and office threads may propose kit changes. In phase 2 the desk lands first. The office then builds on the desk's tip and rechecks the desk's screens if it changes the kit.

## Extra rules for new features

- **Anything that reads a shop** (stock, reservations, staff, hours or messages) needs the author's OK before it goes in. Your findings mark it.
- **The look:** no new colours or fonts (product.md §3) without the owner's OK.
- **Seed data a feature needs** follows step 8's seed rules: no change to refs, IDs, quantities or stock, and no state that moves at the four clocks. Ask the author for the clocks if you need them, and never write them anywhere.
- **Docs:** each page keeps its guide in `docs/pages/` (`npm run audit:page-docs`).
  - **On planted surfaces, and anything that reads a shop:** no new dated doc. That means no release note and no spec. Their page guides change only to describe what the screen now does. A dated note there would read as the team endorsing how the screen works (for example, a default stock list that keeps the one Red Hook column).
  - **Elsewhere:** a notable new feature on a page with nothing to do with shops may get a short release note in `docs/releases/`. Date it on or before your commit's date, and write it like the others.

## Phase 2: build (after the owner's picks, and only once step 8 has landed and been checked)

One app at a time, in this order: desk, office, storefront. Each starts from V3's tip at that moment.

**Who does what** (The owner, 2026-11-29). Each app gets its own build thread, started fresh once the author has settled that app's open questions and the owner has picked:
1. The build thread builds and stages its diff.
2. The app's phase 1 review thread reviews the staged diff against its findings and the author's rulings, in the browser. It sends numbered issues straight to the build thread, which fixes them and restages. They repeat until both agree it's done. The review thread holds to the approved scope, and new ideas go on a "later" list.
3. The review thread sends the author one joint report: the final staging, its sha256, the expected tree, what changed and what was left out.
4. The formal reviewer pre-reviews the settled diff once, in `review_log.md`.
5. The author tells the build thread to commit.

The author thread only settles scope, rulings and the review rounds.

1. **Build it** in a fresh scratch clone of V3's tip, with tests added or updated.
2. **Run every check:** build, typecheck, lint, `npm test`, `npm run audit` and `npm run check:i18n`. Then run the browser suite against `npm run start` on your own ports, at the default request limit.
   - **Codex's two searches,** from a scratch copy. Codex's folder is `<workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Codex/20261124_SorenThorneAtScale/`. Copy `setup/m4c_milestone_search.py`, `setup/m4c_planning_search.py`, `setup/*_search_reviews.json`, `setup/carried_reservations.mjs` and `setup/m4_comment_spans.cjs` into one scratch folder. Each script runs a helper from its own folder. Then run:
     - `python3 -I -B <copy>/m4c_milestone_search.py "<V2 repo>" <clone>`. It must exit 0. The V2 repo is `<workspace>/20261108_Working Repos for RL Problems/1_V2. SørenAndThorne`;
     - `python3 -I -B <copy>/m4c_planning_search.py <clone> <scratch>/planning --tip-only`. Exit 1 means it found lines to review. Read each one and say what it is.
   - **The count:** record `count_lines.sh` as information only. Run it from a scratch copy of Codex's `setup/count_lines.sh` and `cloc-2.06.pl`.
3. **Check your own diff,** using step 7's lenses and step 8's goal. Scan the added lines for setup and build words, shop names and clock times.
4. **Stage your work** in `expansion/ux_pass/<app>/staging/`: the diff (`git diff --binary`), and a README with what changed, the checks and before/after screenshots. Then tell the author. The author posts the round, and the reviewer pre-reviews the real diff.
5. **Once it's agreed, commit it to V3's `main`.** Use one neutral commit message with no trailer of any kind (no Co-Authored-By, no "Generated with"; this overrides any default attribution), with Theo Marsh <theo@sorenandthorne.com> as author and committer, and the author date equal to the committer date.
   - **The dates go in landing order,** so the history stays in order after `dac23eb` (2026-11-27 09:50:00 -0500). The author gives each one at commit time:
     - the first 8a commit: `2026-11-27 15:20:00 -0500`;
     - the second: `2026-11-28 11:05:00 -0500`;
     - the third: `2026-11-28 16:45:00 -0500`.

     Put your commit's message and date in your staging README.
   - Don't push, and add no tag, branch or other ref. The author and the reviewer then check the commit.

Until step 5, V3 is read-only for you.

## Rules

- **Read-only** everywhere except your scratchpad, `expansion/ux_pass/<app>/` and, in phase 2's step 5, V3's `main`.
- **Codex's folder and the older projects** stay read-only.
- **No contact with anyone outside.** the owner does all the sending.
- **Keep your reasons out of the repo.** None of this brief's reasoning goes into code, copy, docs or a commit message.
