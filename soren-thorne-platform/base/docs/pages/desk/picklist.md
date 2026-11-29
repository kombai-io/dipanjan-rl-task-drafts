# Pick list

`/desk/print/picklist` reads `/api/desk/print/picklist` and lists open reservation lines in hold-end order, with the reference, customer, piece, size and quantity. On screen, staff can narrow the list and page through it 25 or 50 lines at a time.

Choose **Print pick list** to open the browser's print dialog. The printout has every line, whatever the screen is showing, with the counter details, the date and a box to tick for each line. The staff navigation and print button are hidden. Ticking a box doesn't change the reservation; record preparation marks on the reservation page.

## Checks

- Print a list with a two-line reservation. Check that both rows print with their quantities.
- Check a row and open its reservation. The preparation mark should only change when staff use **Prepared**.
- Preview a list that spans multiple pages and check that the table headers repeat.
