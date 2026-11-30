# Web batch 2 checkpoints

Per-item path changes use successive snapshots of the listed files. Workspace totals are snapshots of the shared V3 checkout and include work from other owners. Strict numbers omit tests and JSON locale bundles.

## Reservation changes

- **apps/web** +401 strict, +470/−6 raw diff.
- **packages/shared** +70 strict, +167/−0 raw diff.
- **server** +156 strict, +163/−0 raw diff.
- **docs** +0 strict, +17/−0 raw diff.
- **tests** +0 strict, +150/−0 raw diff.

- `apps/web/src/features/account/Account.tsx`: +9 strict, +10/−1 raw diff.
- `apps/web/src/features/account/Reservations.tsx`: +3 strict, +5/−2 raw diff.
- `apps/web/src/features/account/ChangeReservation.tsx`: +332 strict, +336/−0 raw diff.
- `apps/web/src/features/account/change-form.ts`: +22 strict, +24/−0 raw diff.
- `apps/web/src/features/account/account.css`: +30 strict, +31/−0 raw diff.
- `apps/web/src/features/account/presentation.ts`: +3 strict, +6/−3 raw diff.
- `apps/web/src/i18n/en/reservationChange.json`: +0 strict, +28/−0 raw diff.
- `apps/web/src/i18n/es/reservationChange.json`: +0 strict, +28/−0 raw diff.
- `apps/web/src/main.tsx`: +1 strict, +1/−0 raw diff.
- `apps/web/src/routes.ts`: +1 strict, +1/−0 raw diff.
- `packages/shared/contracts/customer-reservation.ts`: +70 strict, +80/−0 raw diff.
- `packages/shared/contracts/customer-reservation.test.ts`: +0 strict, +87/−0 raw diff.
- `server/db/queries/customer-reservation.ts`: +111 strict, +116/−0 raw diff.
- `server/routes/web/customer-reservation.ts`: +35 strict, +36/−0 raw diff.
- `server/routes/web/customer-session.ts`: +10 strict, +11/−0 raw diff.
- `docs/pages/web/reservation-change.md`: +0 strict, +5/−0 raw diff.
- `docs/releases/2025-09-18-change-a-reservation.md`: +0 strict, +5/−0 raw diff.
- `docs/specs/2025-09-04-changing-your-reservation.md`: +0 strict, +7/−0 raw diff.
- `tests/e2e/web-batch2-reservation.spec.ts`: +0 strict, +150/−0 raw diff.

## Customer navigation and integration

- **apps/web** +341 strict, +679/−318 raw diff.
- **server** +88 strict, +132/−31 raw diff.
- **tests** +0 strict, +287/−0 raw diff.

- `apps/web/src/routes.ts`: +6 strict, +6/−0 raw diff.
- `apps/web/src/main.tsx`: +39 strict, +198/−158 raw diff.
- `apps/web/src/features/account/Account.tsx`: +17 strict, +20/−3 raw diff.
- `apps/web/src/features/account/Activities.tsx`: +10 strict, +158/−148 raw diff.
- `apps/web/src/features/account/Notifications.tsx`: +239 strict, +245/−0 raw diff.
- `apps/web/src/features/account/account.css`: +22 strict, +23/−0 raw diff.
- `apps/web/src/features/home/NewsletterForm.tsx`: +8 strict, +11/−3 raw diff.
- `apps/web/src/i18n/en/account.json`: +0 strict, +7/−2 raw diff.
- `apps/web/src/i18n/en/home.json`: +0 strict, +2/−1 raw diff.
- `apps/web/src/i18n/es/account.json`: +0 strict, +7/−2 raw diff.
- `apps/web/src/i18n/es/home.json`: +0 strict, +2/−1 raw diff.
- `server/db/customer-notification-schema.ts`: +61 strict, +66/−0 raw diff.
- `server/db/migrations/2026-03-12-customer-notification-settings.sql`: +25 strict, +33/−0 raw diff.
- `server/db/queries/account.ts`: -7 strict, +8/−15 raw diff.
- `server/routes/web/account.ts`: -7 strict, +6/−13 raw diff.
- `server/routes/web/batch2.ts`: +16 strict, +17/−0 raw diff.
- `server/routes/web/catalog.test.ts`: +0 strict, +2/−3 raw diff.
- `tests/e2e/web-batch2-customer.spec.ts`: +0 strict, +287/−0 raw diff.

## Rsvps

- **apps/web** +497 strict, +598/−0 raw diff.
- **packages/shared** +12 strict, +13/−0 raw diff.
- **server** +205 strict, +212/−0 raw diff.
- **docs** +0 strict, +10/−0 raw diff.

- `apps/web/src/features/account/AccountEvents.tsx`: +88 strict, +89/−0 raw diff.
- `apps/web/src/features/events/Booking.tsx`: +169 strict, +173/−0 raw diff.
- `apps/web/src/features/events/EventRsvp.tsx`: +193 strict, +197/−0 raw diff.
- `apps/web/src/features/events/events.css`: +47 strict, +47/−0 raw diff.
- `apps/web/src/i18n/en/rsvp.json`: +0 strict, +46/−0 raw diff.
- `apps/web/src/i18n/es/rsvp.json`: +0 strict, +46/−0 raw diff.
- `packages/shared/contracts/customer-events.ts`: +12 strict, +13/−0 raw diff.
- `server/db/queries/customer-events.ts`: +86 strict, +91/−0 raw diff.
- `server/routes/web/customer-events.ts`: +119 strict, +121/−0 raw diff.
- `docs/pages/web/event-bookings.md`: +0 strict, +5/−0 raw diff.
- `docs/releases/2025-06-05-book-a-shop-event.md`: +0 strict, +5/−0 raw diff.

## Purchase receipts

- **apps/web** +183 strict, +252/−0 raw diff.
- **packages/shared** +21 strict, +23/−0 raw diff.
- **server** +175 strict, +181/−0 raw diff.
- **docs** +0 strict, +10/−0 raw diff.

- `apps/web/src/features/account/PurchaseDetail.tsx`: +183 strict, +184/−0 raw diff.
- `apps/web/src/i18n/en/receipt.json`: +0 strict, +34/−0 raw diff.
- `apps/web/src/i18n/es/receipt.json`: +0 strict, +34/−0 raw diff.
- `packages/shared/contracts/customer-retail.ts`: +21 strict, +23/−0 raw diff.
- `server/db/queries/customer-retail.ts`: +122 strict, +127/−0 raw diff.
- `server/routes/web/customer-retail.ts`: +53 strict, +54/−0 raw diff.
- `docs/pages/web/purchase-receipt.md`: +0 strict, +5/−0 raw diff.
- `docs/releases/2026-10-20-purchase-receipt-returns.md`: +0 strict, +5/−0 raw diff.

## Gift card balance

- **apps/web** +176 strict, +221/−2 raw diff.
- **docs** +0 strict, +10/−0 raw diff.

- `apps/web/src/features/gift-cards/BalanceLookup.tsx`: +139 strict, +142/−0 raw diff.
- `apps/web/src/features/gift-cards/GiftCards.tsx`: +3 strict, +3/−0 raw diff.
- `apps/web/src/features/gift-cards/balance.css`: +34 strict, +34/−0 raw diff.
- `apps/web/src/i18n/en/giftCards.json`: +0 strict, +21/−1 raw diff.
- `apps/web/src/i18n/es/giftCards.json`: +0 strict, +21/−1 raw diff.
- `docs/releases/2025-05-22-check-your-gift-card.md`: +0 strict, +5/−0 raw diff.
- `docs/specs/2025-05-12-online-gift-card-balance.md`: +0 strict, +5/−0 raw diff.

## Newsletter digest and privacy

- **apps/web** +342 strict, +502/−0 raw diff.
- **packages/shared** +39 strict, +42/−0 raw diff.
- **server** +765 strict, +796/−0 raw diff.
- **docs** +0 strict, +29/−0 raw diff.

- `apps/web/src/features/notifications/EmailActions.tsx`: +294 strict, +298/−0 raw diff.
- `apps/web/src/features/notifications/email-actions.css`: +48 strict, +48/−0 raw diff.
- `apps/web/src/i18n/en/notifications.json`: +0 strict, +78/−0 raw diff.
- `apps/web/src/i18n/es/notifications.json`: +0 strict, +78/−0 raw diff.
- `packages/shared/contracts/customer-notifications.ts`: +39 strict, +42/−0 raw diff.
- `server/db/migrations/2025-05-19-newsletter-consent-and-topics.sql`: +15 strict, +21/−0 raw diff.
- `server/db/queries/customer-notifications.ts`: +232 strict, +242/−0 raw diff.
- `server/db/queries/customer-privacy.ts`: +179 strict, +186/−0 raw diff.
- `server/routes/web/customer-mail.ts`: +98 strict, +103/−0 raw diff.
- `server/routes/web/customer-notifications.ts`: +143 strict, +144/−0 raw diff.
- `server/routes/web/customer-privacy-jobs.ts`: +98 strict, +100/−0 raw diff.
- `docs/pages/web/notifications-and-privacy.md`: +0 strict, +7/−0 raw diff.
- `docs/releases/2025-08-21-weekly-wishlist-digest.md`: +0 strict, +5/−0 raw diff.
- `docs/releases/2026-03-19-notifications-and-privacy.md`: +0 strict, +5/−0 raw diff.
- `docs/specs/2025-08-05-wishlist-digest.md`: +0 strict, +7/−0 raw diff.
- `docs/support/2026-11-20-wishlist-digest.md`: +0 strict, +5/−0 raw diff.

## Public page states

- **apps/web** +1056 strict, +1562/−410 raw diff.
- **docs** +0 strict, +7/−0 raw diff.
- **tests** +0 strict, +83/−0 raw diff.

- `apps/web/src/features/public/Visit.tsx`: +330 strict, +523/−192 raw diff.
- `apps/web/src/features/catalog/listing.ts`: +13 strict, +15/−1 raw diff.
- `apps/web/src/features/public/Editorial.tsx`: +236 strict, +366/−128 raw diff.
- `apps/web/src/features/public/EditorialFilters.tsx`: +145 strict, +153/−0 raw diff.
- `apps/web/src/features/public/page.tsx`: +34 strict, +54/−20 raw diff.
- `apps/web/src/features/public/public.css`: +298 strict, +367/−67 raw diff.
- `apps/web/src/i18n/en/public.json`: +0 strict, +42/−1 raw diff.
- `apps/web/src/i18n/es/public.json`: +0 strict, +42/−1 raw diff.
- `docs/pages/web/editorial-navigation.md`: +0 strict, +7/−0 raw diff.
- `tests/e2e/web-batch2-editorial.spec.ts`: +0 strict, +83/−0 raw diff.

## Legacy account kit

- **apps/web** -22 strict, +16/−38 raw diff.
- **packages/legacy-ui** +275 strict, +375/−0 raw diff.
- **docs** +0 strict, +7/−0 raw diff.

- `apps/web/src/features/account/ListControls.tsx`: -22 strict, +16/−38 raw diff.
- `packages/legacy-ui/src/index.tsx`: +2 strict, +3/−0 raw diff.
- `packages/legacy-ui/src/styles.css`: +108 strict, +125/−0 raw diff.
- `packages/legacy-ui/src/AccountList.tsx`: +165 strict, +174/−0 raw diff.
- `packages/legacy-ui/src/AccountList.test.tsx`: +0 strict, +73/−0 raw diff.
- `docs/pages/web/legacy-account-kit.md`: +0 strict, +7/−0 raw diff.

## Checkout idempotency

- **apps/web** +72 strict, +117/−10 raw diff.

- `apps/web/src/layout/CartDrawer.tsx`: +6 strict, +8/−2 raw diff.
- `apps/web/src/shop/cart.ts`: +1 strict, +4/−3 raw diff.
- `apps/web/src/shop/index.ts`: +9 strict, +14/−5 raw diff.
- `apps/web/src/shop/reservation-attempt.ts`: +56 strict, +65/−0 raw diff.
- `apps/web/src/shop/reservation-attempt.test.ts`: +0 strict, +26/−0 raw diff.

## Reserve 1 · Fit profile

- **apps/web** +331 strict, +400/−4 raw diff.
- **packages/shared** +21 strict, +22/−0 raw diff.
- **server** +209 strict, +217/−1 raw diff.
- **docs** +0 strict, +5/−0 raw diff.
- **tests** +0 strict, +112/−0 raw diff.

- `apps/web/src/main.tsx`: +1 strict, +1/−0 raw diff.
- `apps/web/src/routes.ts`: +1 strict, +1/−0 raw diff.
- `apps/web/src/features/account/Account.tsx`: +3 strict, +3/−0 raw diff.
- `apps/web/src/features/account/FitProfile.tsx`: +283 strict, +288/−0 raw diff.
- `apps/web/src/features/account/account.css`: +18 strict, +19/−0 raw diff.
- `apps/web/src/features/fit/hint.ts`: +18 strict, +19/−0 raw diff.
- `apps/web/src/features/product/ProductPage.tsx`: +7 strict, +7/−0 raw diff.
- `apps/web/src/i18n/en/account.json`: +0 strict, +4/−2 raw diff.
- `apps/web/src/i18n/es/account.json`: +0 strict, +4/−2 raw diff.
- `apps/web/src/i18n/en/fit.json`: +0 strict, +27/−0 raw diff.
- `apps/web/src/i18n/es/fit.json`: +0 strict, +27/−0 raw diff.
- `packages/shared/contracts/customer-fit.ts`: +21 strict, +22/−0 raw diff.
- `server/db/migrations/2026-07-16-customer-fit-profile.sql`: +8 strict, +8/−0 raw diff.
- `server/db/queries/customer-fit.ts`: +146 strict, +152/−0 raw diff.
- `server/db/queries/customer-privacy.ts`: +2 strict, +2/−0 raw diff.
- `server/routes/web/customer-fit.ts`: +40 strict, +41/−0 raw diff.
- `server/routes/web/customer-privacy-jobs.ts`: +11 strict, +12/−1 raw diff.
- `server/routes/web/batch2.ts`: +2 strict, +2/−0 raw diff.
- `docs/pages/web/fit-profile.md`: +0 strict, +5/−0 raw diff.
- `tests/e2e/web-batch2-fit.spec.ts`: +0 strict, +112/−0 raw diff.

## Amended guest lookup

- **apps/web** +1 strict, +4/−3 raw diff.

- `apps/web/src/features/reservations/Lookup.tsx`: +1 strict, +4/−3 raw diff.

## Final regression adjustments

The tagged editorial and Spanish browser journeys now locate the three old posts through the new journal pagination, keeping the tagged title, image, summary, body, dates and metadata assertions. The fit profile is the only installed web reserve. Drafts for later reserve entries were not copied into the V3 tree or counted.

The CU7 seed generator now calculates each line’s release using its own shop record. It chooses the first open trading interval after the hold and records the release 31 minutes into that interval. Regeneration reproduced all three installed files byte for byte. This changed only Greenpoint’s scheduled release and matching inventory movement.

## Verification

- Focused Vitest covered the storefront, legacy kit and reservation contract. Fifteen tests passed.
- The nine batch-2 browser state cases and the fit profile case passed. The existing three public route cases passed against the built stack after their pagination assertions were updated.
- Built English and Spanish sweep passed 41 route patterns and 199 visits in each language. This included all 80 product pages, all 18 event details and checkout, lookup and account activity.
- Tagged storefront copy and tagged help/journal copy passed. The production locale bundle contained all 1,821 values in each language.
- The built API smoke completed newsletter confirmation and unsubscribe, RSVP email and cancellation, masked gift card balance and private data export through the queue.
- The last web snapshot reports 12,448 strict web lines and 409 strict legacy kit lines, short of the 15,300 and 450 lower bands. Fit profile was the only reserve installed before stopping.
