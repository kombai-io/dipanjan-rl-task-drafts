# Collected and expired

This report compares the outcomes of lines reserved within the selected dates, as of the request clock. It lives at `/office/reports/collections` and reads `GET /api/office/reports/collections`. A reservation may contribute lines to different shops and outcomes.

A collected or cancelled mark is recorded under that outcome. The pickup shop and reservation creation time determine the hold end. An uncollected line expires at its hold end, including if it remains on the rail. A line released before then remains in Released early. A line without a terminal mark or elapsed hold remains in Holding. When more than one shop is shown, an All shops row totals each column.

## Checks

- Compare a collected line with an expired line from another reservation at the same shop.
- Confirm that a line released early remains in its own column as the clock advances.
- Select a shop and dates without any lines to see the empty state.
