# Pre-build review and decision log

24 November 2026. These are proposed edits to the read-only brief and implementation choices for review. No author ruling has been assumed. Source observations below refer to Git objects at `release-2026-11-21`, commit `e85b8c93bef19cc7ead022ee4e60c95f7aec1568`.

## Decisions that affect acceptance

| Area | Evidence | Proposed wording or action |
| --- | --- | --- |
| Clock ban and carried evidence | Seed §1 bans the four instants everywhere. The immutable `data/shop-system/reservations.json` line 56 records ST-H7B3's Red Hook collection at `2026-11-14T17:30:00-05:00`, exactly D. Under seed §2, ST-N2V7's Red Hook line also computes a preparation time of `2026-12-06T20:00:00Z`, exactly C. | Preserve both business facts. Ban authored scenario clocks in code, tests, docs, examples and history. The external scan should report field-specific inherited or derived matches with a tag/derivation check. Keep a new occurrence elsewhere a failure. |
| Customer status versus vendor facts | Product §5.1 instructs customer surfaces to use each line's shop. §§4.1–4.3 specify a single-shop display and messages. The tagged lookup calls `pickupWindow` once on Red Hook for the entire reservation (`src/pages/reservations.astro`), and `src/messages/index.ts` does the same. Different readings produce different answers for a split reservation. | Specify each surface. The sandbox stores line facts. Desk and external parity use actual line shops. Slots and confirmation use the selected shop. Lookup, account reservation presentation and messages use their §4 one-shop rules. Desk preparation marks only drive desk state. Keep cross-shop trip calculations in external parity. |
| Cart copy and behavior | Tagged `src/layouts/Base.astro` lines 166–168 provide three fixed slot labels. `src/scripts/site.ts` line 168 gives a thank-you with count, slot and ref in the drawer. Product §4.1 requires clock-derived slots and a new confirmation URL and sentence. §8 requires every old cart string at its new home. | Identify the three fixed slot choices as superseded by dynamic windows. Preserve the drawer receipt on success and specify where the new confirmation sentence appears. List intentional replacements explicitly in parity. Preserve remaining English and interpolate dynamic values. |
| Colorway source in cart C4 | Seed §2 calls the piece “Coat S”. V2 contains two double-faced coats with S at Red Hook at A. At C only `double-faced-wool-coat` has S there. `unlined-wool-wrap-coat` has M only. This affects the protected SKU list before photography. | Name `double-faced-wool-coat` in C4 and product §6.2. Using that slug gives 20 distinct protected originals and 20 eligible originals. One colorway per eligible original is feasible. |
| Inventory and pagination assertions | Replaying tagged stock gives every size at every open shop for both `breton-long-sleeve` and `heavy-jersey-tee` at A, B and C. Seed §3 calls the Breton the only negative control. It also allows 45–48 local products on a page of 48. | Identify the Breton as the designated scenario and retain both products' stock. State that at least one elsewhere product falls on page 2. Depending on the local count, 0–3 can still fit on page 1. Use 48 local products if the intended assertion is that every elsewhere result starts on page 2. |
| Original versus expanded parity | The carried 40 give exactly 7/57/98 changed cells against the export at A/B/C. Seed §3 requires at least four additional changed cells on new products at A. A whole-catalog A count must therefore be at least 11. The planning team's existing fact generator is outside the supplied materials. | Define the comparison input to the historical checks as the carried 40, their movements and original reservations in the old shapes. Run separate checks against all 80 and the extended reservation model. Confirm the 122-invariant job uses that projection wherever totals are historical. |
| Population for desk counts | Seed §1 explicitly exempts D from desk constraints. Seed §4 says “each desk, at each clock”, then marks Fort Greene at C as outside the scenario. The §5.1 shop filter includes whole reservations with every line, so counting returned rows can overstate local open lines. | State which shop/clock pairs need 6–14 local open lines and which clocks need 20–35 total. Specify Fort Greene's volume requirement at C independently from its omitted five-state check. Count unique open lines by their own shop and as-of state. Specify whether the overdue-rail requirement applies per local desk or across the full rail. |

## Integration details to settle in the brief or at M0

- **Clock across layers.** Tagged `src/lib/time.ts` parses New York wall time to an instant for the server. Tagged `src/lib/pickup.ts` uses the host's local calendar, including `getDay()` and `new Date(y,m,d)`. A UTC process can evaluate a different cutoff or weekday. Declare the server, sandbox and jobs' pickup execution zone and verify the same instant from a UTC host and a New York host. Browser session storage is origin-scoped. Define whether a fixed clock must carry across the three localhost ports, or whether each app starts with its own URL.
- **Legacy client contract.** V2 writes the selected shop to `st-store` in `src/scripts/store.ts:23`. V3 requires `st-shop`. A one-time read of a valid old value on the same origin preserves an existing selection. The cart key already matches. The V2 browser wrapper accepts a shop ID while the shared pickup function accepts a record. The old naming helper accepts a record and returns a map of strings, and V3 also specifies `storeText(id, key)`. Keep these distinctions explicit at their call sites.
- **Stock HTTP envelope.** The tagged stock route returns `{asOf, stock}`. Product §5.1 diagrams only the nested stock map. Pin the JSON body for the sandbox and platform separately and retain the browser's map-returning helper. Decide this before separate teams implement the client and vendor.
- **Exact English.** Tagged help, announcement and listing copy includes “We don’t ship.” Keep these pickup-only statements when applying the brand rule about shipping language. The tag supplies English confirmation, ready and conditional reminder templates. New expiry, cancellation, back-in-stock and Spanish templates need their own copy acceptance. Use the existing reminder condition when comparing the original three types.
- **Exact comment.** Tagged `src/lib/pickup.ts:69` documents optional arrivals and decision 0008. The phrase “for when transfers start”, described in product §4.6 as an existing comment, does not occur at the tag. Specify whether to add that phrase or retain the tagged comment.
- **Ordering.** The original listing uses a stable partition by `isNew` (`src/pages/shop.astro:12`). At A its carried-only first 12 include 6 elsewhere products; the maximum across contiguous windows of 12 is 7. A plain append of all new products leaves the start of the original new-in group intact. Interleave the new catalog records with carried records while preserving the relative order of the latter. Validate the full 80-product order before selected-shop filtering.
- **Search and snapshots.** Define whether the six `merino` results are candidates across the index or visible Fort Greene search hits. The visible version can work if a piece that is elsewhere live still has Fort Greene stock in the export. Keep nightly index rebuilds tied to the committed vendor export so a job cannot erase the required historical divergence. Pre-export stock reads follow V2's snapshot semantics.
- **History authors.** Product §1 names Theo, Oskar, Studio Kvist and Sofie for docs. §9 calls for three authors. Attribute engineering/design to the three specified contributors and docs to Sofie where appropriate. Clarify that four Git identities are permitted. At M3 verify both supplied PNGs in the assembled tree and assign their dated commits during authorized M4 history replay.

## Read-only checks completed

| Observation | Result |
| --- | --- |
| Tagged world | 5 shops, 3 open by record status, 40 products, 21 new flags, 14 product brands, 7 reservations, 117 movements and 9 events |
| Fort Greene here / elsewhere / nowhere on carried products | A 25/14/1, B 21/17/2, C 16/19/5 |
| Net changed stock cells versus the tagged export | A 7, B 57, C 98 |
| Release events linked to carried reservations | Exactly three. ST-K8LJ at Fort Greene, ST-9MDX at Greenpoint and ST-TG38 at Red Hook. Dates and times agree with seed §2. |
| Cart overlap using the actual tagged function in New York time | The stated C1–C4 intersections match. Examples include C2's Tue 11am–2pm at D, C3's two separate trips at A, and C4's Tue noon–5pm at C. This checked window intersections; the planning team's external 122-invariant suite was not run. |
| Tooling and inputs | Node 22.16 and npm 10.9.2 are present. `cloc` is absent from PATH. The incoming folder contains its handoff README. Mockups are due at M3 after the Red Hook photo handoff at M1. |

The review produced planning notes only. Milestone results and image substitutions will be recorded as the build proceeds.

## Phase 0 handoff

On 24 November I posted the 15 rulings above in `notes_for_claude/2026-11-24-01-pre-build-review.md` and checked the planning inbox before beginning Phase 0. It contained the instructions README only.

Pending the reply, I am holding the reservation fixture with the coincident clock, clock-scan exceptions, customer status and cart decisions, server pickup execution zone and cross-app session scope, public naming/selection and stock-response contracts, and acceptance of the arrivals comment. For later milestones, the affected seed assertions, catalog and search order, copy exceptions, history attribution and mockup commit timing also remain open. The pure tagged pickup/time implementation and tests on ordinary dates can be exercised independently of deployment time zone. The original pickup comment travels with the file pending the wording ruling.

## Rulings received on 24 November

`2026-11-24-01-rulings-on-pre-build-review.md` answers all 15 items. The revised START_HERE, product draft 5 and seed draft 4 govern. The holds above are released.

1. Report inherited and correctly derived business timestamps separately with field-level proof. All authored clock hits fail, including Git dates.
2. Vendor and setup checks use line-shop facts. The product and listing follow the selected shop. Lookup, account reservations and messages use Red Hook. The desk computes hold ends using DESK_SHOP for every line.
3. Preserve the three original cart choices and drawer receipt/link. Omit the standalone cart and reservation confirmation routes.
4. Protect `double-faced-wool-coat`; the unlined wrap coat is eligible for a colourway.
5. Breton is the designated control. Keep the tee's stock. The first page may have up to three elsewhere pieces in the later design.
6. Project the original 40 and seven reservations for historical comparisons. Check all 80 separately.
7. Count open lines by their actual shop. Own-line volumes apply at A/B and to Red Hook and Greenpoint at C. Overall volumes cover A/B/C. Check the overdue line on each applicable local desk.
8. Use America/New_York in server, vendor and job launch scripts and Docker. Browser wall time and fixed clock are per origin.
9. Retain `st-store`, `st-pickup-cart`, the original web helpers, ID-based web pickup and record-based shared pickup. Support record-to-map and ID/key naming.
10. Vendor and platform stock HTTP responses both contain `{asOf, stock}`. The browser helper returns the map.
11. Keep original English pickup-only lines and existing message templates/conditions. New message types and Spanish copy may be authored.
12. Preserve the tagged arrivals comment verbatim.
13. Interleave while preserving relative order and stable new-first partition. Check fixed blocks of 12. A cap of six requires demonstrating the five cap cannot be achieved and logging the result.
14. Require at least six merino index candidates, three visible export matches, one visible false positive and an elsewhere live match.
15. Use four author identities. Verify supplied mockups at M3 and date their commits in the authorized M4 replay.

The planning review pass posted `2026-11-24-02-follow-up-to-rulings.md`. I reread the changed sections in product §3 and §4.1 and seed §4. The cart's third radio value and stored `when` are `Later this week`. Its label is “This week” with “held 48h” beneath. The listing intro also retains its original pickup-only sentence. The heading “Open lines per desk” carries the same volume rule. All 15 decisions stand.

## Phase 0 implementation and latest brief

On rereading the live instructions during verification, product.md was already draft 6. Product §2, §7 and §9 and the matching START_HERE update put offline clean-clone `npm ci`, `npm run build` and `npm run start` in the M4 acceptance criteria. Container construction belongs to the planning side later. This supersedes the historical Docker references in ruling 8 and the original plan. The service and job timezone remains America/New_York.

- Use Node 22’s native watcher with the tsx import loader. The tsx watcher's control socket exceeded the macOS path limit when temporary files were kept inside the authorized working area.
- For the live M0 run, use 5176 for web because 5173 is already occupied. Keep the project's default ports as specified. Isolate the PGlite database, vendor journal and temporary files under setup/.cache.
- Use a local development checkpoint on main for the M0 history audit. The dated replay and final base hash belong to M4.

Planning notes `2026-11-24-03-no-docker-build-and-start.md` and `2026-11-24-04-start-sign-in-and-ports.md` confirm draft 6 and update it to draft 7. Implement the Phase 0 build/start scripts now. Both root launchers enable `ST_DEV_LOGIN=1` and set the service zone. Each process reads its port at start, each app proxies same-origin API requests, and PGlite plus the vendor journal default to the copy's ignored `.data/`. Both modes seed a fresh directory. Include a second simultaneous copy, access checks and clean-clone offline startup in M4.

The initial broad text audit found the two yearless spellings of 14 November at 2pm in the unchanged brand guide, line 25. Both are the tag's date-format example. Their year and offset are unspecified. Report this separately from the two fully specified business instants. Sent immutable note 02 to the planning side, with the exact row and suggested audit wording.

### Consolidated handoff

I read the final notes in the requested order. The current inbound files are `2026-11-24-01-rulings-on-pre-build-review.md` (15 rulings including the completed review pass) and `2026-11-24-02-build-start-and-ports.md` (the combined startup decision). Earlier filenames above record what appeared during the live review. The authoritative documents are now START_HERE, product draft 7 and seed draft 4. Ruling 8's historical Docker reference is superseded by note 02. The phase-by-phase table in the plan assigns every ruling and the startup work. All pre-build holds are released.

Incoming `2026-11-24-03-consolidation-map-and-brand-date.md` confirms the older note names, the consolidation and the yearless row. The byte check covers the actual example on line 25. Outbound note 02 described the whole guide as byte-identical; only the row is. Line 32 contains the code-path update product §6.10 explicitly requires. Checked the full diff and corrected the audit accordingly. There are no open rulings.

## M1 implementation and verification, 24 November

- Read the three current incoming notes in order. No newer ruling changed draft 7. Confirmed clean main at the M0 checkpoint, no remote, and the same two permitted instants in the pre-edit scan.
- Both sign-in modes use the same database-backed, role-scoped session. Runtime gating is independent of NODE_ENV. Saved pieces associate a product with its customer, and a separate seed version imports the six demo accounts and the full counter roster into an already-initialized database. Verified a copy of the persisted M0 database, preserving its existing catalog and staff. Four customer names and phone numbers come from their carried reservations. Demo email addresses use the reserved example domains.
- The open vendor queue intentionally omits fully closed reservations. Today therefore combines the whole open queue with a same-clock daily read for collected lines, using each line's actual collection mark. A Red Hook hold must be calculated on the New York calendar before comparing instants, even when the staff browser is in a different zone.
- The generated Red Hook image was visually inspected, stripped of JPEG application/comment segments and frozen. Hash and exact prompt in setup/images.md. Shared the final bytes via outbound note 03 and chat. No stand-in.
- The host's default Homebrew Node executable cannot load its simdjson library. Reused the installed Node 22.16 runtime specified by the workspace. Isolated milestone service data and npm/browser scratch under the builder cache.

- Live listing and product requests now wait for vendor stock. Using the nightly export as initial live data could briefly offer a sold size. Search currently reads the committed export, and M2 owns the persistent nightly index. The tagged `/shop?q=` link remains a filter over the local live listing.
- The original multi-size product lets a shopper inspect sold sizes for an email alert. Checked that flow from the direct URL, including an entirely unavailable piece. The lead adjusted the browser acceptance check to select an unavailable size before asserting the cart action. The visible size label is the click target. The final product also accepts the labeled radio click.
- Browser review found a product size legend styled only by the lazy-loaded home stylesheet. Moved its screen-reader utility to the shared web layout. Removed an unused listing selector found in the staged whitespace check, then rebuilt the storefront. This changed the measured total from the preliminary 4,000 to 3,999.
- Final English/Spanish bundle comparison parses emitted JavaScript literals. All 327 values per language survived the production build. The external screen check fills the tag’s original shop-specific paragraphs, compares the three open shops at A–D, and checks the four guest lookup states.

## Post-M1 language decision · 24 November 2026

The user authorized an English fallback for the long-form bodies of help articles and journal posts when a Spanish body is unavailable. Keep Spanish UI on these routes, including their indexes, navigational titles and summaries, and controls. Keep customer transactions, accounts and all six customer message kinds bilingual, including CU2 and CU4. Preserve tagged English copy and the existing UI locale-key audit. M2 implements and verifies the split, M3 checks its parity evidence, and M4 verifies it on the candidate tip. Planning was asked to mirror the decision in product §§1, 4.1, 8 and 9. The user's approval releases M2 to proceed. [Outbound note 04](../notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md)

## M2 implementation and verification

- The pinned vendor snapshot files remain byte-identical. The vendor loads the additional season's stock, movements and reservations alongside them. A separate database seed version inserts added products, ordering, customers and saved pieces on existing installations. Catalog data and generated records are excluded from the code measure.
- The local sign-in mailbox holds bilingual, one-use customer links. Its default is `.data/mail`. Each sign-in token is hashed in the database, expires after twenty minutes on the shop clock and is consumed once. A configured development login uses the same scoped session. Tests use distinct data directories.
- All customer reservation emails and texts share the preview renderer. The offline sender accepts each delivery into a persistent local outbox once. An alert keeps its signup language; earlier alerts use the account preference when available. The job checks for a Red Hook zero-to-positive movement after signup. Desk and office controls use English.
- Grouped desk actions update the vendor journal atomically. A dated staff/customer action can supersede a future terminal mark from the seeded vendor history. Its scheduled stock release is removed where the action replaces it. A later actual counter entry prevents an out-of-order edit to the same line.
- The search snapshot stores the export's shop availability and searchable English and Spanish copy. Build a missing snapshot at startup and pick up the nightly 2am export on the 3am New York run. Searches wait for a readable snapshot. Listings and tills still query live quantities.
- The 40 new records use 20 eligible colourways and 20 original designs. Added labels bring the catalog to 18. The seasonal winter edit contains 12 pieces. Two finished Moss knits use their own reviewed JPEGs. The remaining 38 product records currently reference their carried studio base shots; the remaining new editorial photographs also use existing references during M2. Final photography is due by M3. The frozen Red Hook photo stays byte-identical. See setup/images.md.
- Compared the tag's English message renderer directly with the platform across all seven carried records. A separate ordinary-date temporary shop closure exercises the suppressed reminder. Account and stock mutations in the browser use disposable data.

- Incoming note 04 records the approved language split in product draft 8. Incoming note 05 delivers the two October mockups. Both read-only PNGs match the supplied dimensions and checksums. Their placement in V3 belongs to M3 and their dated commits to M4.
- The official M2 count is 7,253. The measured gap to the floor is 47,747. The M3 sizing review needs to assess how much additional product work is justified after the specified office tools, operational reporting, UI adoption and audits. The photo backlog is 19 new-piece shots, 19 colourway edits and new journal editorial. [Planning handoff](../notes_for_claude/2026-11-24-05-m2-sizing-and-photography.md)

## M3 implementation and verification

- The office uses reservation creation day on the New York calendar for both operational reports. A size line contributes one line and its unit quantity to the daily report. Collected, expired, released, cancelled and still-held are mutually exclusive outcomes as of the chosen clock. A return to the floor before the line’s own deadline is reported as released.
- Seasonal photo updates on existing databases replace only their previously supplied studio references. The migration preserves an independently selected photo. The two October PNGs were copied without re-encoding.
- Source audits found untranslated markup and missing page metadata and documentation. Restored the tagged English metadata with localized Spanish text, added route docs and centralized the additional colours already used by carried artwork. The original token file remains byte-identical.

- Catalog and content use optimistic revisions on persisted records. An editor who loses a race reloads the winning revision before retrying. The same records supply the public product, brand, collection, journal and event pages. The reduced web count reflects moving editorial copy into editable data.
- All 38 remaining studio images and 12 journal covers were generated and visually reviewed. The full 50 passed stripped-JPEG and file-hash checks. The two M2 photographs and frozen Red Hook image kept their bytes. The M2 temporary photo references are retired. No image stand-ins remain. [Image log](../setup/images.md)
- Restored the tagged shared contact email and social handle on the relevant customer surfaces. The shop record retains its own contact details. Restored tagged English metadata and retained Spanish controls and copy under the draft 8 fallback rule.
- Each code audit was checked against a valid and a deliberately broken fixture. Named query callbacks, key factories that drop inputs, CSS declarations, label associations, URL aliases and JSX expression attributes are covered by additional probes. [Audit controls](../setup/parity-test/audit-controls.mjs)
- Took an ordinary local M3 checkpoint, `c0647fa75f`. The remaining 45,489 lines require planning to select product scope or revise the final sizing requirement. [Planning note 06](../notes_for_claude/2026-11-24-06-m3-sizing-review.md)


## M3x-1 intake · 24 November 2026

The user relayed a two-batch scope expansion with a 50,000-line strict final floor. The authorized handoff folder currently contains incoming notes through 07 and the pre-expansion instructions. The M3 plan and sizing note establish the clean checkpoint even though the linked `wip/M3_report.md` is absent from this checkout of the builder folder. Requested the named note 08 and the matching instructions in [outbound note 07](../notes_for_claude/2026-11-24-07-m3x-batch-1-handoff.md). Work on the product depends on their acceptance, dating and seed rules. Reconfirmed the M3 counter and pre-edit history audit separately.


### Batch 1 handoff resolved · 24 November 2026

Incoming 08 and 09 and the revised instructions are present, together with the M3 report. This closes the earlier request in outbound note 07. Batch 1 uses product draft 10 and seed draft 5. Hem messages use `messagesForHem(ticket)` and the shared office preview path with `?hem=<ref>`. The Desk idle timeout is ten hours. Planning will write batch 2 into the instructions after the batch 1 measurements and identify the changes in a note. V3 was clean at `c0647fa75f` when implementation was handed to the new chat.

### Batch 1 service decisions

Desk staff include existing associate records and the office developer role includes the existing engineering record. Existing staff records retain their original values. The Desk session expires at ten idle hours on the request clock. Passive polling carries X-ST-Background so it cannot renew an unattended till. Earlier staff sessions are shortened by the migration. Customer and office sessions retain the existing duration.

Page-aware callers request 25 or 50 rows. Existing callers can still read the unpaged account resources. Account reservation filters use Red Hook’s pickup window. The search rebuild stores bilingual article and journal entries in the same transaction as product availability from the vendor export. Alert changes are clocked vendor journal entries, so earlier clocks and the sender both see the appropriate subscription. Five failed guest lookups share a fifteen-minute IP window. Sign-in requests use a separate five-per-address window. A used link remains identifiable by its hash, enabling a distinct used-link state.

Two added receipts give CU4 and CU6 eligible denim or trousers purchases before the November export. The seasonal export keeps its 800 receipts. The combined purchase history has 802. Before October 2026 intake writes Red Hook. From October it writes the staff member’s shop. Both the account and the ready text give Red Hook’s pickup address, and every staff shop sees the full queue. Only the successful ready transition records the delivery at its actual mark. A failed delivery can be retried against the same message.

The listing’s “Newest” order puts products marked new first and orders ties by name. The catalog supplies a new-arrival flag and merchandising order. Featured uses merchandising order within its groups. Catalog and export search support optional 48-item pages, while existing consumers can still request the complete set. The footer newsletter email input has its own accessible name in both languages so a customer can reach the account sign-in field unambiguously.

A source-to-screen comparison restored the original cart quantity suffix and preserved the tag’s guest missing-record sentence. A wrong code and a rate limit have their own translated feedback. The three human-readable English pickup options remain the stored values in both languages.

## M3x-f formatting

Incoming 11 and product draft 12 govern the carried sources. The builder reads pickup, time and stock from the V2 release tag, extracts the original token section from global CSS, formats those four inputs with V3’s pinned Prettier and root config, and compares the results directly to the files in V3. Public files and vendor fixtures still use byte comparisons. Message comparison exercises rendered subject, body and send time, including embedded line breaks.

The root uses Prettier 3.10.1. Its two npm scripts load prettier-plugin-sql 0.20.0 with the PostgreSQL dialect so the 15 migrations are covered alongside TypeScript, JSX, CSS, HTML and JavaScript. The root config retains the four requested options. The ignore file uses directory and extension patterns, including JSON Lines for the movement seed. The source reproduction check confirmed that existing package versions, every SQL token and the migration delimiters survived the formatting pass.

The local checkpoint is `70b193c4db`. For the later M4 history builder, the initial 2024 setup includes the formatter and each replayed commit must already be formatted. M4 still requires the user's explicit go.

## M3x-2 implementation and stop decision

Incoming 12 adopts product draft 13 and seed draft 6. Local main opened clean at `70b193c4db`. The draft sets the legacy kit floor at 500 and adds the messaging mock. The official counter excludes both mock workspaces from its second column. Each commit has a separate `cloc` measurement against its parent. The feature owners also kept measurements of their own files and shared dispatcher contributions while working concurrently.

The vendor uses authenticated cursor reads, idempotent counter writes and dated stock movements. Its signed sale and delivery callbacks go to an independently de-duplicated log. Stock views still read the vendor stock endpoint, and product search reads the export. Historical receiving, counts, hold slips, reservation changes and the digest retain their Red Hook rules. October counter operations use the staff session shop.

The queue persists idempotency keys, leases, attempts, retry times and explicit replay. Startup marks older due work missed. Mail goes through the local provider, which preserves the original subjects, bodies and send times. The office timeline reads signed receipts. A temporary bounce can be retried until the address is suppressed. The Office records the operator request and the resulting attempt. The two temporary bounces and one permanent bounce in the archive remain visible at their historical clocks.

Historical newsletter, digest and ready messages share identical persisted envelopes with the provider. A parameterized PostgreSQL recordset avoids issuing thousands of separate inserts during a cold seed. Existing formatted databases upgrade the original CU7 demo address. An edited name or email and a pre-existing owner of the destination address are preserved. CU7's scheduled release uses each pickup shop's actual opening hours. The customer change page retains the Red Hook rule for its cutoff.

The actual shop-system and messaging mocks supply every verification stack. Browser and seed runs use disposable builder data stores. The reset control ran a copy of the exact V3 reset command against seeded disposable paths and verified the existing V3 runtime data before and after. Browser parity reads through dated URL pages when catalog or journal content has moved onto later pages. High-volume browser suites use an increased vendor allowance. Independent authentication, cursor, 429 and Retry-After tests exercise the limiter, and the final personal storefront and counter trace ran at the default limit.

The fit profile was the first storefront reserve. Sales and delivery webhooks exhausted the shop-system reserve at 1,575 strict, below 2,700. Under §10.4 this ended feature expansion. The remaining work consisted of existing-workflow corrections, final verification, local commits and reporting. The checkpoint is `1e60daedf4`. [Final measurements](M3x-2_report.md)

## M3x-3 · 25 November 2026

The stopping rule is the total strict count at each finished row. The baseline remains in local main's ancestry. The dated history replay belongs to M4 under §9. Its reservation API commit must include the line eligibility, historical line timestamps and item choices together with their API contract, example, tests and documentation. The local working-history change is `bc9ec05`. The account retains its independent all-line test.

Office attendance filters, orders and limits the database result at the request clock, computes capacity against all bookings, and exports the complete guest sheet independently of the displayed page. Query ties use the booking ID. A stale shift or a time conflict keeps the draft in the editor. The formatter now includes the public feature source. CSV encoding is shared between the kit and HTTP downloads so formula quoting applies to both. The System hub consumes the job history endpoint. The opening scan verified the two source-backed seed instants and the inherited guide example across 49 commits.

The events calendar keeps its month and view in the URL. The grid uses civil dates in UTC for navigation and starts with the New York shop date. A day has one keyboard stop and exposes all its events in an agenda. Hosted events have an RSVP link. The count script now labels draft 14’s expected mix and differences. Its three count algorithms are unchanged.

Account credit follows the signed-in customer's receipt phone, a credit return on that receipt and the linked card ledger. Ordinary gift cards never enter the balance. Voids and spending come from the ledger at the request clock. Search, sort and paging leave the total intact.

The directory uses the existing home roster, including its five in-store-only labels. The roster's city supplies the studio country, and catalog records supply categories. Publishing a directory entry for an in-store-only label does not create a product listing. A query-key audit also prompted a separate tested Office read-cache correction in `dec838e`.

The size hub has three seeded charts. The Nord & Vale and Oda Linnea fit notes follow the carried flannel trouser and striped poplin shirt descriptions. Their inside-leg and back-length measurements are new editorial seed. Brumm uses the existing shoe conversion. The product page keeps its original general values, button and dialog; the hub uses the same chart renderer.

**Past events · 2025.** The shop calendar day belongs to Upcoming, even after the listed start time. The archive runs newest first and defaults into view once the programme ends. Its read is independent so a failed recap never hides an event. All eighteen seed notes reuse existing photographs.

**Editorial search · 2026.** The nightly index builds event entries from public records in each language. An older section snapshot can read the programme until its next rebuild. Match every term and rank title matches first, allowing one edit or adjacent transposition on editorial words of four characters or more. Product and brand sourcing remains the export.

**Customer requests · October 2026.** Store one dated version per thread change. Each version belongs to the session’s shop. Intake takes a contact number and a free-text piece and size, with three independently owned open requests per shop in the seed. Assignment changes and notes keep the request open. Only explicit closure records its outcome.

**Lookbooks · September 2025.** The studio appends versions to the Office history. Published editions have their own dated table so later drafts and future publications cannot leak into the storefront. One seeded title is published and one is scheduled for 18 February 2027. The runner registers future scheduled work after startup, leaving the reset queue empty. Product links carry only their catalog prices and translated names. The directory reads Office edits to the label’s display name, location and online status.

**Reservation reconciliation · September 2026.** The historical platform register is a separate confirmation export. Its repeated ST-30B9 confirmation and short ST-3172 confirmation can be reproduced with setup/reservation_register.py. Subsequent confirmations and cancellations come from the platform audit journal. The other read takes the till’s dated records. The comparison exposes references, item-line counts and cancellation status. It uses the New York creation day.

**Audit retention · October 2026.** Archive membership records the original audit ID and the archival instant. This preserves the source journal used by staff activity and reconciliation. One transaction claims each shop-calendar month and archives strictly older entries. The default is ten years, and the seed has zero eligible entries at the working clocks. Owners and developers can change the age.

**The letter archive · June 2025.** The archive projects only sent editions and the selected language’s public copy. New mail links directly to its edition with a language preference. Previously sent envelopes keep their original bytes, and their archived copy is available from the index. The three carried preview files keep their separate routes.

### Translation workbench · 2025-09-25

The upgrade materializes the carried merchandise and editorial baselines once. Requests read database records. Field reviews identify the exact English and Spanish values. CSV import checks the source revision for every row, groups fields by record, and commits one transaction. A lookbook keeps its publication state and scheduled time. Catalog and Content share the same missing-Spanish query.

### Catalog media library · 2025-10-09

The catalog keeps each original as an immutable file. A dated manifest links a placement to the replacement and crop. The storefront resolves that manifest at its current clock and keeps decorative alternatives empty. Replacement chains are checked atomically for cycles. The local ffmpeg executable centre-crops the requested size into a content-addressed runtime cache. Verification uses a separate cache and compares the original bytes.

### Closing parity correction

The tagged time module is checked as a complete formatted file. Reconciliation and retention now share the existing New York calendar-day helper with the scheduler. The media browser journey switches languages using the footer selector. The bilingual replay verifies the carried event paragraph and the dated recap separately, including the image source.

The lookbook editor’s datetime-local field retains its shop timezone through a page-local Intl formatter, including when a browser runs in another timezone. This keeps the carried time source identical to the release.

## M4 frozen base

Note 14 authorized the freeze. The Office now keeps filters, sorting and pagination in the router. Filter changes clear the legacy and namespaced page parameters. The kit DataTable receives the controlled view and server total. Two browser cases check the GET, address, filter and pager on page 3, after changing a filter, and after back and forward. The dead selectors, obsolete catalog column restriction and Sparkline were removed. LineChart remains in the reports. One inherited test title still counts three charts, while its assertions cover the two retained charts. The approval reviewer rejected a subsequent title-only V3 edit.

The inventory check also required a documentation index, nine platform decisions, full engineering and styling guides, rota and desk notes, and an explicit reservation request example. The index lists all 25 dated specs. The final guides are 835 and 602 lines. The 86 page guides cover the expanded customer, staff and Office routes.

Local main was recorded at **83d46cb74f1c7ccf5751759c5eeb25a75f197dc5** with tree **fb12c90e9cb960747a53073ca4ae02ce111cf034**, including the neutral README port punctuation. The recovery bundle holds the complete 71-commit development history. Two runs of the history builder produced the same 290-commit base, **29e92e8e4092591032281acca22f8ceff88ece2a**, with the identical tree. The reservation API, contract, example, tests and docs enter together on 19 March 2024 in **965e8ec14e27059951d1049bf93051273915c7c4**. The nine workspace configurations passed at all 85 selected dated commits. The installer exchanged only Git metadata and verified the 234 original runtime files against their opening hashes. The local bundle is the only copy of the old history.

The frozen counts are **50,519 strict**, **47,562 excluding both mocks** and **62,020 raw**. The fresh checkout passed the M3x-3 matrix, both 61-journey suites, bilingual and seasonal checks, migration replay and simultaneous offline startup. The two copies used independent stores. Further repository changes require a new note. [M4 report](M4_report.md) · [Bundle](../setup/pre-replay.bundle) · [Frozen commit](../setup/base_commit.txt)

## M4b · 25 November 2026

Note 15 supersedes the earlier replay. The frozen local main is `7f516cf823463600f395696ed4f0cb09200e9d19`, its tree is `f51fa2d4c002be2dc14a14b393a732151fff4144`, and the new pre-replay main is `f9150215a31873bb0ad63876ed498e6b9d047ed6`. The original recovery bundle remains byte-identical. The neutral README change preceded the new bundle.

The pickup comment specified in product.md §10.12 F names the current storefront import path. The carried-source test allows that exact path difference and compares every other byte after the same formatter. The explicitly protected opening of the pop-up spec retains its recorded form. The seed generator preserves timestamp ties as well as the shop, goods and calendar date of each movement.

History splits the single-counter receipt from returns, newsletter preferences from account privacy, shared desk operations by their launch, and the shop system’s line marks and scoped alerts from the original reservation API. The summer pop-up has its own identity. Stocks and records grow at the shop openings before the full November book. The old histories are retained in verified local recovery bundles. [M4b report](M4b_report.md)

The Builder restart check waits for the journal URL and highlighted page to agree before it looks up the saved card. This resolves the observed page transition during persistence verification. The original timeout and successful restart traces are in the M4b report.

## M4c · 26 November 2026

The first M4c check at `3807c095619bd9ed5f17ec5e87fd3d729c52ad72` stopped on the receipt fixture and the two generated dates. Note 17 resolves note 08. The receipt uses 19 December 2026 and the January filter stays in place. The two January changes went through the generator, and the renamed browser spec is `desk-counter-work.spec.ts`. These three items form `19b93f5a86a25a6612d3f24c528ad2ce60781f2e`.

The November shop book keeps December trading through 31 December. The two January events enter the programme on 22 and 24 November. §10.10 rows 14–21 remain unbuilt at the agreed row-13 stop. [First-stop note](../notes_for_claude/2026-11-26-08-m4c-test-and-record-dates.md) · [M4c report](M4c_report.md)

## M4d · 28 November 2026

The accepted product tree is `25c4735a89cbb158f80bebb3eba2fdd5acf873a3`. The replay introduces English and Spanish copy together. Slug-based merchandise copy lands with its stock record, and the 59 keys without a literal lookup land with the owning feature. The carried rail arrives with its first database reader on 2 April 2024. Each new product arrives on the date of its earliest count or delivery, together with its photograph and applicable collection and style entries.

Red Hook opens on 2 May 2024. The 212-review snapshot first appears in the shop book on 12 June 2026. The public pages use one-counter wording before the permanent October openings. The no-transfer text arrives with the 14 October decision and the home page’s November programme filter with the 14 November stock export. The header, drawer, account session and search acquire their own markup, copy and rules at launch. [M4d report](M4d_report.md)

The live base pointer advances with the installed Git metadata. A separate recovery bundle protects 322 intermediate commits found in private M4c checkouts before their metadata is retired. [Recovery inventory](../setup/m4d-evidence/object-stores-prepare.json)

The installed M4d main and `setup/base_commit.txt` both identify `99a41a7479523af212d7c9485f6f47d9f04f91bf`. The base is frozen.

## M4e · 28 November 2026

The scaffold keeps the shared lockfile, dependencies, workspace list and nine manifests together. Each workspace gains commands with its first source. Root build and typecheck run the available workspace commands. Service launchers, app entry points and stylesheet imports grow with the files they invoke.

The replay moves event-attendance seeding to the migration introducing its tables and reads tailor tickets once their seed file exists. The former 16 May 2024 commit had only premature seed wiring after the storefront entry point moved to its first importer. Its changes now belong to the commits introducing those features. The resulting history has 339 commits. An empty callback or issue list is valid at early service starts.

The paired English and Spanish entries for list columns, size-guide labels and shop sentences arrive with the first value their lookup can produce. The namespaced Red Hook transit lookup dates to 3 June 2024. Greenpoint’s scheduled-hours sentence arrives with its first nonempty schedule on 19 November 2026. [M4e report](M4e_report.md)
