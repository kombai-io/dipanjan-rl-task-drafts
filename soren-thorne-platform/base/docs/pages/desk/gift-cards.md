# Gift cards

`/desk/gift-cards` shows cards issued by this shop. Staff can look up any card by number. `/desk/gift-cards/:number` shows the balance and history, including the shop for each use. A manager can confirm a void; the unused balance is removed.

At `/desk/gift-cards/issue`, enter or pick the amount, then the buyer, recipient and a gift message. Once issued, print the insert from `/desk/gift-cards/:number/insert`. A newly issued card's insert includes its PIN.

## Checks

Issue a card, print its insert and look up its balance and history at a different shop. Then try to void it as staff, and confirm the void as a manager.
