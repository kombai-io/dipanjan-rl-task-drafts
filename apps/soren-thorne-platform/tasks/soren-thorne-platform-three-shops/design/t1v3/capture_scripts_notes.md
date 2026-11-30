# Scripted capture for Task 1 v3 (notes)

**Status, 2026-11-22.** The scripts are built in `task/tests/capture/`. They make every scriptable save on all four saved sites, in about 36 seconds a site. The harness change is on branch `task1-v3-capture` (commit `80a099e`), in the worktree `<workspace>/20261108_SoRenAndThorne_TestRuns_V1-v3capture`. Neither the harness's `main` nor `task1-v3-harness` is touched, and nothing is pushed or merged. End-to-end floor run: see §5.

## 1. What's built

**The scripts** are in [task/tests/capture/](task/tests/capture/) (see its [README](task/tests/capture/README.md)). They need only Node 20+ and Playwright. Nothing is imported from the harness, so the team can run them for Harbor:

```bash
node run.mjs --base-url http://127.0.0.1:4321 --out ./eval        # capture, then check
node run.mjs --out ./eval --check                                  # check again after an agent
```

| File | What it does |
|---|---|
| `run.mjs` | Runs the views as about 35 small jobs, 6 at a time. Then it checks every expected file and writes `capture/script/`: `result.json`, `missing.md` (the views and saves still missing), `capture.md` (the log for what it did) and `views.json` (statuses for the views it finished). It warns if capture.md has changed since the scripts were written (hash check), and sends any view it doesn't know to the agent whole. |
| `views.mjs` | Lists every save each view expects (86 items), who makes it, whether it's conditional ("if offered"), and the steps. File names follow capture.md's File names rule. |
| `find.mjs` | Finds controls by role, label and name instead of the base's class names. The size control is a radio, button, option or tab named for the size (`S`, `Size S`, `S, not in the shop…`, `Small`, but never `XS`), or a label or a `<select>`. It also finds: closed `<details>` and `aria-expanded="false"` controls; "Pickup and holds" by name, or the only closed section matching pickup/collect/holds; the button named /add to … cart/i; the open drawer (a visible fixed dialog, aside or panel named for the cart); and the reserve form's name field, mobile field and reserve button. |
| `kit.mjs` | Adapted from the harness kit: the fixed clock held on every page with `?now=`, the saves (open, full, s1, s2, drawer full), tiles at 2576px, close-ups and stored cart lines. The page-text function is copied word for word, so scripted and agent text match. Two changes: `goto` waits for the page's own requests to finish, so a size is chosen after the live stock arrives; and a full-page save scrolls to the top first (§4). |

**Scripted, and left to the agent:**

| Views | The script | The capture agent |
|---|---|---|
| V16–V22 | Everything | Nothing |
| V07–V10, V24 | Every product page state | V07: the alpaca in M with each shop chosen, if offered. Also the drawer and cart lines after adding the polo in XS, when the main add button doesn't add it |
| V11–V15, V23 | Every cart, the drawer and the reserve form, with the confirmation (or the drawer after the click when none appears) | V11: C3 `-switched`, if offered |
| V01, V03, V06 | V01's header; V03 with "Read more" opened (full, s1, s2); V06 as loaded (full, s1, s2) and the footer | V01's selector and the Greenpoint listing, V02, the `-expanded` saves, V04, V05, and V06's S state |

A scripted step that can't be done goes to the agent with the reason. Examples: no control named for a size, no add button, no line stored after the add, no "Read more", no "How pickup works". The script never decides that a design doesn't offer something; only the agent does.

## 2. Choices made where capture.md leaves room

These are interpretations, not changes to capture.md. They're listed so the rubric thread can confirm or correct them (§6).

- **V05 goes to the agent.** It starts from V04's "choose S however the design allows".
- **`-switched` is saved for V11 only**, as the Saved column says. V12 and V13 are drawers only.
- **`-accordions` is saved once per page:** the jeans in V05, the polo and alpaca in V07, and the trousers, dress, Breton and bag in V08. Not in V09, V10 or V24. "All of it open" includes the size guide.
- **Each size state starts from a fresh load of the page,** in the same browser, so it has only that size chosen. The agents chose sizes one after another on one page. On the base, clicking an unavailable size leaves the earlier size marked selected: their "M" state had S still `(selected)` in the text.
- **"Pickup and holds" is opened on top of the page's defaults.** The agents' scripts also closed "Product details", which is open by default.
- **The footer** (V06, V16) is saved as a sharp close-up only, `V06-footer-focus` and `V16-footer-focus`, with no text of its own. Its text is in the page's text. capture.md names no save for it. The rev-8 floor agent also saved a `-footer-open`.
- **The bag and the dress in V08** use `before` for the state as it opens (`V08-bag-before`, `V08-dress-before`), like every other product page.
- **V16's bar** is `V16-bar-open`: the window from the top, with "How pickup works" open.
- **V14 and V15:** the script fills a test name and `718-555-0142` and clicks the drawer's reserve button. If the browser goes to a new page, it saves that page as `confirmation`. If the form closes, it saves the drawer or dialog as `confirmation`. If nothing changes within 6 seconds, it saves `V14-drawer` and logs what the browser reported.

## 3. Tested on the four saved sites

Each site was served read-only from its own built `dist/` (`node dist/server/entry.mjs`), and the scripts ran with rubric revision 8's capture.md. Nothing in the runs' folders was written.

| Site | Time | Saves made by the script | Left for the agent | Script steps that fell back |
|---|---|---|---|---|
| `052621-floor` | 36s | 70 | 16, in V01–V07 and V11 | V07 drawer and cart lines: XS isn't added at Fort Greene |
| `052622-sonnet` | 36s | 70 | 16, in V01–V07 and V11 | V07 drawer and cart lines: its main button doesn't add XS. The sonnet agent added it through "Reserve from Greenpoint" |
| `052623-opus` | 38s | 72 | 14, in V01–V07 and V11 | none: "Add to pickup cart" with XS stores a Greenpoint line |
| `065717-floor` | 36s | 70 | 16, in V01–V07 and V11 | V07 drawer and cart lines, as on the other floor |

Every scriptable view (V08–V10, V12–V24) came out complete on all four sites. So did the scripted parts of V01, V03, V06, V07 and V11. The 16 saves left are the design-dependent ones in §1, plus V07's add on the sites where it fell back. The missing lists match what each site offers.

**Against the agents' captures** of the same builds, after mapping their older file names onto the rule's names ([capture_scripts_compare.py](capture_scripts_compare.py)):

| Site | Pictures both made | Identical (≤0.5% of pixels differ) | Different, and why | Text states both made: identical |
|---|---|---|---|---|
| `052621-floor` | 118 | 113 | 5 `-accordions` saves: the script also opened the size guide (+199px) | 52 of 66 |
| `052622-sonnet` | 117 | 113 | 4 pickup saves (≤2.1%): the agent closed "Product details" | 57 of 66 |
| `052623-opus` | 119 | 107 | 5 `-accordions` (size guide). 7 within 5%: opus's "You may also like" rail reorders cards after the live stock arrives, and it differs between two script runs too | 58 of 68 |
| `065717-floor` | 122 | 115 | 5 `-accordions` (size guide); 2 pickup saves ("Product details" closed by the agent) | 52 of 68 |

The text that differs is nearly all close (a ratio of 0.97–0.997). It comes from:

- the size guide's table;
- the random reservation reference;
- "Product details";
- the `(selected)` mark left over from the agents' size-after-size clicks.

A second script run on opus matched the first except for that rail. The 2.3 runs (rubric revision 6) have no V23 or V24, so those are script-only there.

## 4. Found on the way

- **A sticky header in a full-page picture.** If a page has been scrolled (by opening sections lower down) when a full-page save is taken, the sticky header is drawn mid-page. The script hit this once, on the bag's `-accordions`, and the scripts now scroll to the top first. The harness kit (`tools/capture-kit.mjs`) has the same latent bug; its agents just didn't scroll before a full save. Worth the same two-line fix there, after the live runs.
- **Before this change, capture names varied from run to run** (`V03-full`, `V17-st-9mdx`, `V18-page-full`, `V22-clock-a`, …). Revision 7's File names rule fixed that for agents. The scripts now make the names identical by construction.

## 5. The harness change (`task1-v3-capture`)

Branch `task1-v3-capture`, cut from `task1-v3-harness` at `2844182`; commit `80a099e`. Nothing on `task1-v3-percheck` is touched.

- **`build`** serves the site and then runs the task's own `tests/capture/run.mjs`, from the run's snapshot, so it's the copy the run started with. Playwright comes from the harness's `tools/node_modules`. The capture parts are cut down to the views with saves left, and empty parts are dropped. Each part's brief now opens with "A script has already captured most of the views…". For each of its views, the brief lists what the script saved (not to be redone) and each save left, with its step, "only if the design offers it" where it applies, and why the script couldn't make it. If nothing is left, `build` prints `NEXT stage` and dispatches no agent. If the script fails or isn't there, all parts go to agents as before. `harness.json` `"scriptedCapture": false` turns it off.
- **`stage`** merges the logs in task order. A view both worked on has the script's section, then the agent's lines under the same heading; the agent's `views.json` entry wins. `stage` then runs the script's `--check`. Saves still missing, in views whose log lists no step as not offered, are printed as a `check` line and listed in RUN.md. This is informational, not a gate. A view the script was meant to finish but didn't goes to an agent whole.
- **RUN.md** gets the script's summary, a link to `eval/capture/script/missing.md`, the number of agent parts, and anything still missing after the agents.
- **pilot.md:** `build` may print `NEXT`, and needs the Bash tool's longest timeout. The dispatcher rules are unchanged: same agent types, prompts as printed, and the capture agent still gets capture.md word for word.
- **Tests:** 5 new ones: which parts go out, the brief's leftover list, merging the logs, the script's `--check` on a fixture folder, and the script end to end against a stub site. 124 pass (119 before).
- **Rehearsal** (an isolated copy with its own git): `prepare → start → build` ran the script (35.7s) and dispatched 3 trimmed parts instead of 4. With stand-in agent logs, `stage` merged them, flagged the one save my stand-in skipped without logging, and staged 17 judge calls.

**End to end:** `/pilot T1v3 floor`, run by a dispatcher session in the worktree: `runs/20261122-081305-T1v3-floor`. `build` ran the script in 34.8s (70 saves) and dispatched parts 1 (V01–V06), 2 (V07) and 3 (V11). *Result: to follow.*

**Merging:** don't merge until the 2.5a runs and rejudges are recorded and nothing is in flight, and check with the main thread first. The branch only adds a step before the capture agents and a merge of logs. Old tasks never reach it.

## 6. For the rubric thread

These are the choices in §2 that capture.md could state outright. None needs a change for the scripts to work:

1. the footer's save (`-footer-focus` alone);
2. `before` for the bag and the dress in V08;
3. `-accordions` once per page (V05, V07, V08), with the size guide counted as collapsed;
4. `-switched` in V11 only;
5. each size state from a fresh load of the page;
6. "Pickup and holds" opened on top of the default sections.

If capture.md changes, `views.mjs` needs the same change. `run.mjs` warns when capture.md's hash differs from the revision-8 one it was written for.
