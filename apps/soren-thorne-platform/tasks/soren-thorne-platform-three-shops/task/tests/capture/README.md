# Scripted capture

Scripts that bring a built site into the views of [../capture.md](../capture.md) and save them under its file names. They do every step that works the same way on any design. A step that depends on what the design built is left for a capture agent, and the scripts list it.

They need only Node 20+ and Playwright with Chromium:

```bash
npm i playwright && npx playwright install chromium
node run.mjs --base-url http://127.0.0.1:4321 --out ./eval
```

Serve the built site first, with `npm run build` then `npm run preview`. Then:

- `--views V07,V11` runs only those views.
- `--jobs 6` sets how many pages run at once.
- `--fresh` deletes the selected views' earlier files first.
- `node run.mjs --out ./eval --check` checks a folder again after an agent has added its saves. It doesn't open a browser.

If Playwright is installed somewhere else, set `PLAYWRIGHT_FROM` to a folder whose `node_modules` has it.

## What the scripts do, and what they leave

| Views | Scripted | Left for the agent |
|---|---|---|
| V16–V22 | All of them: pages reached by URL | Nothing |
| V07–V10, V24 | Every product page state: before a size, each size (by the size control's role and name), the collapsed sections opened, and "Pickup and holds" opened | V07: the alpaca in M with each shop chosen, if the page offers a choice. Also the drawer after adding the polo in XS, when the page's main add button doesn't add it |
| V11–V15, V23 | Each cart from empty, through "Add to … cart" on each product page; the drawer; the reserve form | V11: C3 with the switch taken, if the drawer offers one |
| V01, V03, V06 | V01's header. V03 with "Read more" opened. V06 as loaded, and the footer | The shop selector and the switch (V01, V02). Choosing S on the listing (V04, V05, V06). The listing's reveal control, if it has one (`-expanded`) |

A scripted step that fails also goes to the agent: for example, no control named for the size, or no add button. The reason is given.

## What they write

The pictures go in `screens/`, as `<view>-<detail>-<save>.png`, with tiles `-full-01.png` and so on. The page text goes in `text/<view>.txt`, one section per state. Both use the same formats as the pilot harness's capture kit. The rest goes in `capture/script/`:

- `result.json`: every expected save, marked as made, left for the agent (with the step and the reason), or moot because the view's page is broken.
- `missing.md`: the same, for people. It lists the views and saves still missing.
- `capture.md`: the capture log for what the script did. It has one `## Vxx` section per view, with what it did and the files.
- `views.json`: capture-log statuses for the views the script finished.
- `check.json` and `check.md`: written by `--check`.

## Files

- `run.mjs`: runs the views in parallel, then checks every expected file and writes the outputs above.
- `views.mjs`: every save each view expects (`EXPECTED`) and the steps (`JOBS`). If capture.md changes, change this file.
- `find.mjs`: finds controls by role, label and name: the size control, collapsed sections, "Add to … cart", the drawer and the reserve form.
- `kit.mjs`: the fixed clock (held on every page, with `?now=`), the saves and tiles, and the page text. It's adapted from the pilot harness's kit. The page-text function is copied word for word.

`run.mjs` warns when capture.md has changed since these scripts were written. It hashes capture.md for this. A view that capture.md lists but the scripts don't know goes to the agent whole.
