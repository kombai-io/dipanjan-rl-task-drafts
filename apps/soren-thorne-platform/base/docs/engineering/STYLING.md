# Styling the platform

Run `npm run audit:colours`, `npm run audit:labels` and `npm run audit:image-alt` before merging a screen.

## Loading the kit

All three apps import the public kit at the app entry. The order below makes the palette available before staff and work component rules. A page-level import can disappear on direct navigation to another route. Keep a utility used by several routes in their shared layout.

[styles.css](../../packages/ui/src/styles.css)

```css
@import './tokens.css';
@import './palette.css';
@import './components.css';
@import './staff.css';
@import './work.css';
```

Check a deep link as well as the home page: a native control should get the kit's font and colour on both.

## Reading and display type

The shop typefaces ship with the installation and are set in [tokens.css](../../packages/ui/src/tokens.css). Use the sans token for names and body text. DM Mono is available for captions, hours and compact measurements. The system fonts in each stack stand in while the font files load.

## Paper, field and garment surfaces

Use the lightest surface for the page, the existing field tone for controls and the studio surface behind product imagery. The two wine tokens are a foreground and background pair. Keep garment swatches tied to catalog records. The following are the base values shared by the kits.

[tokens.css](../../packages/ui/src/tokens.css)

```css
  --bg: #ffffff;
  --ink: #111111;
  --ink-2: #3a3835;
  --muted: #76726c;
  --hair: #e2ded8;
  --field: #f3f2ef;
  --surface: #e7e3de; /* matches the studio backdrop of product photos */
  --paper: #f3efe8; /* oat paper: posters, pickup notes */
  --tag: #efe6d1;
  --wine: #5a1d28;
  --wine-ink: #f5ebe6;
  --sold: #b9b4ad;
```

## Overlay colours

Each overlay colour in [palette.css](../../packages/ui/src/palette.css) describes a particular use. A drawer backdrop, poster rule and text placed over photography have different opacity requirements. Reference the palette at the owning element rather than repeating a colour literal in a feature stylesheet.

## Skip navigation and hidden labels

Keep the skip link within keyboard reach. Its focused style brings it into view. A utility that visually hides a label must leave its text available to assistive technology. The storefront shell supplies the classes used on the first render.

[layout.css](../../apps/web/src/layout/layout.css)

```css
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}

.skip {
  position: absolute;
  left: -9999px;
  top: 8px;
  z-index: 100;
  background: var(--ink);
  color: var(--bg);
  padding: 8px 12px;
}
.skip:focus {
  left: 8px;
}

```

Tab once from the address bar and press Enter: focus should land in the content, and the shop menu should stay closed.

## Product cards

Keep a product card as one link, with the brand, name, colour and price inside it. The four-column grid drops to two at the kit breakpoint. Let the browser reserve the image aspect ratio so the grid doesn't shift as images load.

[components.css](../../packages/ui/src/components.css)

```css
.product-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 2px;
}
```

## Selecting a size

Use a labelled radio for every size. The visible label supplies the hit area and its adjacent span carries the focus outline. A struck-through size is a size we can't sell. A sold size can still be chosen. The line below says it's out and offers the stock alert.

[components.css](../../packages/ui/src/components.css)

```css
.size-picker {
  border: 0;
  padding: 0;
}
.size-picker label {
  display: inline-grid;
  position: relative;
  margin-inline-end: 4px;
  cursor: pointer;
}
.size-picker input {
  position: absolute;
  opacity: 0;
}
.size-picker span {
  border: 1px solid var(--hair);
  padding: 8px 12px;
}
.size-picker input:checked + span {
  border-color: var(--ink);
}
.size-picker input:focus-visible + span {
  outline: 2px solid var(--ink);
}
.size-picker [data-sold='true'] span {
  color: var(--muted);
  text-decoration: line-through;
}
```

## Product photography and thumbnails

Keep the large photograph and each thumbnail in their own frame, as [product.css](../../apps/web/src/features/product/product.css) does. Crop within the frame so one portrait does not change the width of the buy controls. Check the image description after selecting a different view.

## Form labels and validation

Use the same form-field container for a visible label, input and error. Invalid controls carry aria-invalid. A field error must give a usable correction in words. Display a form summary when several invalid fields would otherwise be separated by a long scroll.

[components.css](../../packages/ui/src/components.css)

```css
.form-field {
  display: grid;
  gap: 6px;
}
.form-field input,
.form-field select {
  border: 1px solid var(--hair);
  padding: 9px 12px;
  background: var(--bg);
}
.form-field [aria-invalid='true'] {
  border-color: var(--wine);
}
.check-field {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
```

A corrected field should lose its invalid state on the next submit.

## Dialogs, drawers and sheets

The three presentations use the same labelled dialog. The desktop drawer sits at the right edge and the sheet at the foot of the viewport. Give each opening action a focusable trigger, each dialog a heading and each close button an accessible name. Escape should close it and put focus back on the trigger.

[components.css](../../packages/ui/src/components.css)

```css
.overlay {
  padding: 24px;
  border: 1px solid var(--ink);
  background: var(--bg);
  color: var(--ink);
  max-height: 100dvh;
}
.overlay header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-block-end: 20px;
}
.overlay.drawer {
  margin: 0 0 0 auto;
  height: 100dvh;
  width: min(440px, 100%);
}
.overlay.sheet {
  margin: auto auto 0;
  width: min(640px, 100%);
}
```

## Pickup cart at phone height

The cart uses the dynamic viewport height. It is removed from layout while closed. Let the open drawer scroll when a receipt or a long list of pieces runs below the fold. A backdrop tap should not activate a control underneath the drawer.

[dialog.css](../../apps/web/src/layout/dialog.css)

```css
dialog.cart {
  margin: 0 0 0 auto;
  padding: 0;
  max-width: 100vw;
  max-height: 100dvh;
  height: 100dvh;
  border: 0;
}
dialog.cart:not([open]) {
  display: none;
}
dialog.cart::backdrop {
  background: var(--drawer-scrim);
}
```

On a phone, the last button in a long cart has to be reachable in both orientations.

## Pending catalog and product views

Use a skeleton shaped like the result it replaces ([dialog.css](../../apps/web/src/layout/dialog.css)). Catalog cards have the same proportions as the product photography. The detail view reserves its two primary regions. Preserve the page heading while the request is pending and show an explicit retry if the read fails.

## The staff shell

Shop Desk and the office share staff typography and a table baseline from [staff.css](../../packages/ui/src/staff.css). A feature sets the columns and the accessible caption. Allow the staff identity to fit beside the brand and app name before moving actions into a second row; try it with a long name at laptop width.

## Dense tables and reading order

Scroll a wide table within its own container. A sticky header keeps columns identifiable while scrolling vertically. Cells remain in the same source order as their headers. Compact rows need clickable headings and a visible focus ring too.

[work.css](../../packages/ui/src/work.css)

```css
.kit-scroll {
  max-width: 100%;
  max-height: 65vh;
  overflow: auto;
}
.kit-scroll table {
  width: 100%;
  border-collapse: collapse;
}
.kit-scroll td,
.kit-scroll th {
  padding: 0.7rem;
  text-align: left;
  border-bottom: 1px solid var(--hair);
}
.kit-scroll [data-density='compact'] :is(td, th) {
  padding: 0.3rem;
}
.kit-scroll thead {
  position: sticky;
  top: 0;
  background: var(--field);
  z-index: 1;
}
.kit-scroll th button {
  font: inherit;
  color: inherit;
}
```

In the staff apps the page scrolls instead, and the header row stays under the top bar. A table scrolls sideways only on a narrow screen.

[staff.css](../../packages/ui/src/staff.css)

```css
.shell .kit-scroll {
  position: relative;
  max-height: none;
  overflow: visible;
  border: 1px solid var(--hair);
  border-radius: 3px;
}
.shell .kit-scroll thead {
  top: var(--top-h);
}
```

## Office filters and editors

Office filters, set in [work.css](../../apps/office/src/features/work/work.css), need room for date ranges and translated record names. Keep controls within the labelled group and place field errors alongside the field. Leave room for a row action to show its own error without disturbing the rest of the list.

## Queues on the desk

Group the four queue summaries as related counts with links to their lists. Tabular numerals keep the figures stable. Use the queue label in the accessible link text.

[styles.css](../../apps/desk/src/styles.css)

```css
.desk-summary {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin-bottom: 20px;
  border: 1px solid var(--hair);
  border-radius: 3px;
  overflow: hidden;
}

.desk-summary a {
  display: flex;
  flex-direction: column-reverse;
  justify-content: start;
  gap: 8px;
  padding: 14px 18px 16px;
  background: var(--bg);
}

.desk-summary a + a {
  border-left: 1px solid var(--hair);
}

.desk-summary a:hover .micro {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.desk-count {
  font-size: 28px;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
```

## Popovers and menu actions

Anchor the overlay at the triggering control. Constrain its height and let long choices scroll. The menu uses menu items, while the table options panel holds a fieldset and checkboxes. Choosing a menu item should execute the same action from keyboard and pointer.

[work.css](../../packages/ui/src/work.css)

```css
.kit-popover [role='menuitem'] {
  display: block;
  width: 100%;
  text-align: left;
  padding: 0.45rem;
}
```

## Displaying comparisons

Use a bar chart for groups and a line chart for a time series. Supply ordered, labelled values and state the unit. Up to 16 bars carry their label and value; a long list of groups reads better as rows, with `orientation="horizontal"`, each group's rows largest first. The chart includes a figures table for readers who need precise numbers. A negative value belongs on the other side of the baseline. Bars are wine, and the points and line are ink; the line keeps its weight when the chart scales.

[work.css](../../packages/ui/src/work.css)

```css
.kit-chart {
  margin: 0;
}
.kit-chart svg {
  max-width: 100%;
  width: 100%;
  height: 220px;
}
.kit-bar {
  fill: var(--wine);
}
.kit-dot {
  fill: var(--ink);
}
.kit-baseline {
  stroke: var(--hair);
}
.kit-line {
  stroke: var(--ink);
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}
```

## Print and wide week views

Print only the information staff need to carry to the rail. Remove pagination and editing controls from the printed page. Let the contents of a scroll container print beyond its on-screen height. Keep the last printable section from adding a trailing blank page.

[work.css](../../packages/ui/src/work.css)

```css
@media print {
  .kit-no-print,
  .kit-calendar header button,
  .kit-pagination,
  .kit-table-tools {
    display: none !important;
  }
  .kit-print {
    break-after: page;
  }
  .kit-print:last-child {
    break-after: auto;
  }
  .kit-scroll {
    max-height: none;
    overflow: visible;
  }
  .kit-week {
    grid-template-columns: repeat(7, 1fr);
  }
}
```

Print-preview a pick list and a week view; every page should show which column is which.

## Boxed account forms

Run `npm run audit:legacy-ui` to check the import boundary for account and help forms. The older kit is still in use on account and help routes. Its boxed regions and labelled rows have their own spacing. Keep changes to shared account components inside the legacy stylesheet and use the legacy import audit when moving a screen.

[styles.css](../../packages/legacy-ui/src/styles.css)

```css
.old-card,
.old-store-banner,
.old-info-box {
  border: 1px solid var(--hair);
  padding: 20px;
}
.old-card > h2 {
  font-size: 18px;
  margin-bottom: 14px;
}
.old-form-row {
  display: grid;
  grid-template-columns: minmax(7rem, 1fr) 2fr;
  gap: 12px;
  align-items: center;
}
.old-info-box {
  background: var(--paper);
}
.old-store-banner {
  background: var(--field);
}
```

## Account history on a narrow screen

The history list uses one flexible content column and a separate end column for totals or actions. Keep the event name and date together. Permit long purchase references to wrap. The same list can show a small secondary line without consuming the primary action.

[styles.css](../../packages/legacy-ui/src/styles.css)

```css
.old-data-list {
  list-style: none;
  padding: 0;
  margin-block: 0.65rem;
}

.old-data-list > li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 0.8rem;
  padding-block: 0.7rem;
  border-bottom: 1px solid var(--hair);
}

.old-data-content {
  min-width: 0;
  overflow-wrap: anywhere;
}

.old-data-secondary {
  font-size: 0.875rem;
  color: var(--ink-2);
  margin-top: 0.2rem;
}

.old-data-end {
  display: flex;
  align-items: end;
  flex-direction: column;
  gap: 0.35rem;
  text-align: end;
}
```

## Date labels and active history tabs

Account history tabs expose the selected view through aria-current; their styles are in [styles.css](../../packages/legacy-ui/src/styles.css). Numeric badges and dates are secondary information. Preserve the labelled date pair when the viewport narrows rather than hiding the value to gain width.

## A rota in print

[work.css](../../packages/ui/src/work.css) gives the weekly rota seven columns on paper and two on a narrow display.

```css
.kit-week {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.25rem;
}
.kit-week > section {
  padding: 0.5rem;
  border: 1px solid var(--hair);
  overflow-wrap: anywhere;
}
```
