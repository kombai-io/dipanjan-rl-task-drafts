# Customer message preview

Open **Message preview** at `/office/messages/preview`. Enter the reference and the six-character code from the customer's reservation link. A signed-in office user can open a bookmarked preview with both fields in the URL.

The heading identifies the reservation and its language. Each email or text shows its scheduled shop time and full body. An email also has a subject. The office uses the reservation's language even when the operator reads English. The confirmation lists quantities, prices, the collection address and the pickup window. A reminder appears when the last collection period begins on a different day from the ready time.

For trouser hems, choose **Hem ticket** and enter the HM reference. The bookmark uses `/office/messages/preview?hem=<ref>`. Before the pair is marked ready, the preview has no text. After the ready mark it shows the collection message in the customer's language, Red Hook's collection address and the time the counter recorded. **Find deliveries** opens the log filtered to that reference.

## Checks

- Check a valid reference, an incorrect code and a reservation created after the selected clock.
- Preview a reservation, then open the send log and confirm that nothing was sent.
