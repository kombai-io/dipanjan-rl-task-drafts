# End of day

`/desk/day` reconciles reservation lines created, collected or released on the chosen New York date (today by default). Each section counts reservation lines, and each row shows its quantity. For sales totals, use the till.

A line may appear in Reserved and in a second section if it was collected or released on the same day. The sections show the latest event first. Empty sections show their own messages.

Choose a report date to list that day's activity through the Desk clock. One search covers all three sections. The date, the search and each section's sort and page are part of the URL. Download CSV exports every event on the chosen date with a UTC timestamp and separate activity, reference, piece, size and quantity columns.

## Checks

- Reserve two lines, then collect them as a group. Check that both lines appear in Reserved and Collected.
- Release another reservation and check Released.
- Check that yesterday's activity isn't in today's counts.
