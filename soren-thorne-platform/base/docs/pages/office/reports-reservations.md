# Reservations by shop and day

`/office/reports/reservations` reads `GET /api/office/reports/reservations`. The response contains the inclusive dates, eligible shops and one row per shop and date with reservations.

The date is when the line was reserved in New York. Every line counts once for its pickup shop. If a line reserves more than one piece, the additional pieces appear in the piece count. Collection, release and cancellation do not alter the original line count.

## Checks

- Choose the pickup shop and compare a reservation with its row for the day.
- Include a reservation with a quantity greater than one and check the line and piece counts separately, then sort by count.
