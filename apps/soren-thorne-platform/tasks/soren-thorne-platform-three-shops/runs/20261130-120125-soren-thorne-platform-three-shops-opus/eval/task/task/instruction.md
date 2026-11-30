This is the platform behind Søren & Thorne: our website and customer accounts, the Shop Desk our staff use at the counter, and the back office. We sell womenswear in Brooklyn, and we now have three shops: Red Hook, Fort Greene and Greenpoint. Fort Greene and Greenpoint opened in October.

Most of the platform was built when Red Hook was our only shop. When the new shops opened, we added them to our shop system and gave each one a page on the site, but the rest still mostly assumes there's one shop. Customers only see what's at one shop, so pieces at the other two never reach them, and we're losing those sales. Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed, and someone who crosses Brooklyn for nothing doesn't come back. Our staff have the same problem behind the counter, with tools that were built for one shop.

We want everything a customer sees on the site or gets from us, and everything our staff use in the shops, to be right for three shops. We haven't made a list of what needs to change, and working that out is part of the job.

Customers should be able to choose their shop in the header, and a shop is always selected. Our designer has mocked up the shop menu and the shops on the home page (in docs/design/), and that's how we'd like them to look. When the selected shop has the piece someone wants in their size, the site already works well, so keep that piece's card and page as they are, and the same for a cart or a reservation from a single shop. Leave alone anything the move to three shops doesn't affect.

Some things to know:
- The shop system is the source of truth for shops, stock and reservations. docs/shop-system.md explains how the platform reads it.
- The team's other notes are in docs/. Check if there's anything useful in there. Requests from the team aren't agreed until we've said yes.
- It's still pickup only. We don't move pieces between shops: you collect from the shop that has it.
- Keep ?store=<id> working. We link to each shop from Instagram.
- Leave what the shop pages (/shops/<id>) say as it is. The header and footer around them can change.
- Don't change the shop system and its seed (shop-system/), our client for it (server/shop-system/), the seed data in server/db/seed/, or the back office's message preview (apps/office/src/features/messages/PreviewPage.tsx, server/routes/office/messages-preview.ts and server/notifications/preview.ts).
- Leave docs/ as it is, apart from the page guides in docs/pages/ and the release notes in docs/releases/.
- The checks in the README should still pass.
