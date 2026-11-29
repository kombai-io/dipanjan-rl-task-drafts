# Shop system webhook receipts

24 November 2026

When a delivery is received, or an exchange hands over a replacement piece, the shop system sends the platform a signed event. It saves each event with its stock movement and tries again if the platform doesn't accept it. The platform logs each event once, however many times it arrives.

A delivery event carries the quantities received and damaged.
