# Staff member

`/office/staff/:id` shows the staff member's name, email, role and assigned shop. The email is the directory identifier. Head-office users have no shop assignment. For shop staff, the page also lists their shifts this week and next from that shop's rota, with a link to the rota.

The detail comes from `GET /api/office/staff/:id`. A missing member shows an error. The back link restores the directory filters when the detail was opened from the list.

## Checks

- Compare a shop manager and a head-office member.
- Open a staff email that is absent from the directory and check the missing member message.
