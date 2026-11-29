# Hold rail

`/desk/rail` lists prepared lines on hold, from `/api/desk/rail`, ordered by hold end. Open the reservation from any line. Overdue lines are listed until they're collected, released or cancelled.

Lines are grouped by the New York date their hold ends. Overdue rows carry an Overdue label. Search by customer, reference, piece or size, or filter by hold date and whether the hold is overdue. Those filters and the page are part of the URL.

Only a manager can release a reservation from the hold rail. Release asks for confirmation and returns all open lines on that reservation to the floor.

## Checks

- Prepare a line and see it appear on the rail.
- Check that an overdue prepared line remains visible and sorts before a later hold.
- Collect or release a line and confirm it leaves the rail.
