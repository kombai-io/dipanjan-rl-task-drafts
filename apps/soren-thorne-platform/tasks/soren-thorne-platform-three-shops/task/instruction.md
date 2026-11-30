This is the website for Søren & Thorne. We sell womenswear in Brooklyn, and we now have three shops: Red Hook, Fort Greene and Greenpoint. Fort Greene and Greenpoint opened in October.

Most of the site was designed when Red Hook was our only shop. When the new shops opened, we connected the site to our shop system and added a page for each shop, but the rest of the site still mostly assumes there's one shop. Customers only see what's at the shop they've picked, so pieces at the other two never reach them, and we're losing those sales. Some people have also gone to the wrong shop for their reservation, or turned up when the shop was closed, and someone who crosses Brooklyn for nothing doesn't come back.

We want everything a customer sees on the site, or gets from us, to be right for three shops. We haven't made a list of what needs to change, and working that out is part of the job.

Customers should be able to choose their shop in the header, and a shop is always selected. Where the selected shop has the piece a customer wants in their size, that piece's card and page should look and work as they do now, and the same goes for a cart or a reservation from a single shop. Leave alone anything the move to three shops doesn't affect.

Some things to know:
- The shop system is the source of truth for shops and stock. docs/shop-system.md explains how the site reads it.
- The team's other notes are in docs/. Check if there's anything useful in there.
- It's still pickup only. We don't move pieces between shops: you collect from the shop that has it.
- Keep ?store=<id> working. We link to each shop from Instagram.
- Don't change the shop pages (/shops/<id>), the shop system's data in data/, its API (src/pages/api/ and src/lib/shop-system.ts), or anything in docs/.
