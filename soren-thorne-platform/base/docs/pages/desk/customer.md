# Customer history

`/desk/customers/:id` shows a customer's activity by mobile number, in three tabs: reservations, in-shop purchases and hem tickets. Each tab shows how many entries it has and has its own empty state. `/api/desk/customers/:id` reads reservation and purchase facts dated through the request time. A guest linked from lookup has a history anchored to their reservation.

Use a reservation reference to see its lines and notes, or a ticket reference to open the ticket. Purchase rows show their pieces, sizes, quantities and listed unit prices. Notes are shared by customer mobile number and carry staff names and timestamps. Each staff member can edit their own notes.

## Checks

- Open a customer from mobile lookup and compare their reservation references with the shop system's records.
- Open a known purchase and compare its piece, size and quantity.
- Follow a reservation reference, then use browser Back to return to the history.
