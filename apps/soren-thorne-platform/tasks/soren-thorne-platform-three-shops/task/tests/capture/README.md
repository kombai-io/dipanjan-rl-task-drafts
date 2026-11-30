# Scripted capture

Scripts that bring a running platform into the views of [../capture.md](../capture.md) and save them under its file names, across the storefront, the Shop Desk and the back office at every clock. They do every step that works the same way on any design. A step that depends on what the design built is left for a capture agent, and the scripts list it.

They drive the harness's capture kit, which knows each clock's stack and the sign-ins:

```bash
CAPTURE_KIT_MODULE=<harness>/tools/capture-kit.mjs \
  node run.mjs --base-url <clock A's storefront> --kit <eval>/capture/kit.json --out <eval>
```

- `--views V07,V11` runs only those views; `--jobs 6` sets how many pages run at once; `--fresh` deletes the selected views' earlier files first.
- `node run.mjs --out <eval> --check` checks a folder again after an agent has added its saves. It doesn't open a browser.
- Each clock needs its own stack, with the server's clock set to it, as the harness runs them: a desk or office session is checked at the server's clock.

## What the scripts do, and what they leave

| Views | Scripted | Left for the agent |
|---|---|---|
| V01-V03 | The header; the shop menu, when the header has a control named for a shop (a menu, a select, or a button naming the selected shop); choosing Greenpoint in it | The menu and the switch, when the script finds no such control |
| V04-V09 | The home page at A, B and C, with the announcement bar and the footer; the listings at A and C; every page of the S listing (`&size=S`, `&page=n`); the jeans from their card on the S listing; `/new`, the collection, the brand and the search | A control that reveals more pieces, if the listing has one |
| V10-V14 | Every product page state: before a size, each size (by the size control's role and name), the collapsed sections opened, "Pickup and holds" opened; adding a size another shop has with the page's own add button, then the drawer and the stored cart lines | The alpaca in M with each shop chosen, if the page offers a choice; an add the page's main button doesn't do |
| V15-V20 | Each cart from empty, through "Add to … cart" on each product page; the drawer; the reserve form and what confirms it | C3 with the switch taken, if the drawer offers one |
| V21-V26 | Pages reached by URL: the lookup, the accounts (signed in as each customer), help | Nothing |
| V27-V35 | The Shop Desk signed in at each shop: Today, a reservation, the stock search, the rail, the pick list, end of day, the slip, the count sheet, deliveries, the October tools, hems | The polo's own stock view, if the search result opens one |
| V36-V40 | The back office as the owner: the message previews (reservations, hems, digests), reports, staff, merchandising | Nothing |

A scripted step that fails also goes to the agent, with the reason.

## What they write

The pictures go in `screens/`, as `<view>-<detail>-<save>.png`, with tiles `-full-01.png` and so on. The page text goes in `text/<view>.txt`, one section per state. Both come from the harness kit. The rest goes in `capture/script/`:

- `result.json`: every expected save, marked as made or left for the agent (with the step and the reason).
- `missing.md`: the same, for people.
- `capture.md`: the capture log for what the script did, one `## Vxx` section per view.
- `views.json`: capture-log statuses for the views the script finished.
- `check.json` and `check.md`: written by `--check`.

## Files

- `run.mjs`: runs the views in parallel, then checks every expected file and writes the outputs above.
- `views.mjs`: every save each view expects (`EXPECTED`) and the steps (`JOBS`). If capture.md changes, change this file.
- `find.mjs`: finds controls by role, label and name: the size control, collapsed sections, "Add to … cart", the drawer and the reserve form.
- `scenario.json`: the ids the views open (references and codes, customers, hem tickets, the collection, the brand), taken from the base's seed.

`run.mjs` warns when capture.md has changed since these scripts were written. It hashes capture.md for this.
