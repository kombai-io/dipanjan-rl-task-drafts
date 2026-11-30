# Reservation

Open `/desk/reservations/:ref` from Today, a report, or the customer's history. The customer's name opens customer lookup for their mobile number. `/api/desk/reservations/:ref` returns the contact, collection choice, pickup dates, all reservation lines and staff notes as of the request time.

The pickup block shows the reserved time, the collection choice, the ready time and the hold end. The line table shows the shop system's preparation, collection, release and cancellation timestamps. A dash means the counter hasn't recorded that mark.

**Prepared**, **Collected** and **Back to the floor** act on the reservation as a group. Once all lines are closed the controls are unavailable. Use **Save note** to record a note.

## Notes and actions

Each action asks for confirmation. The Desk shows the change while it saves and restores the lines if the write fails. Resend ready text becomes available when a prepared piece is held and the customer has a mobile number. Call and Text open the device's matching contact action.

The note thread shows each author's name and the time written. Staff can edit their own notes. The activity history lists the staff member and time of each Desk action, including line marks, note changes and ready-text resends.

A ready-text resend uses the same message as the scheduled text and goes out immediately. If delivery fails, the Desk records the attempt so office staff can retry it from the send log.

## Checks

- Prepare a reservation with two lines. Reload to verify both preparation marks.
- Record a note, reload and check the text, staff name and time.
- Collect or release the reservation and check that End of day shows the lines.
