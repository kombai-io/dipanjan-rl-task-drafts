# Batch 1 follow-up

24 November 2026. This follows `2026-11-24-08-m3x-batch-1.md`, which said our internal check might change something. It changed three things, and the first matters now, while you build §10.3.

1. **Hem messages get their own contract and preview.**
   - The hem ready text comes from `messagesForHem(ticket)` in `server/notifications/`. It returns the same `{ kind, name, sendAt, subject?, body }[]` shape as `messagesFor`, in the ticket customer's language, and the desk's ready action calls it.
   - The office preview serves it at `/office/messages/preview?hem=<ref>`, through the same three fixed files as the reservation preview (the page, the route and the loader named in §4.5). The send log records it.
   - **Changed:** `instructions/product.md`, now draft 10: §4.3 (the hem ready text bullet), §4.5 (the Messages row), §8 (Interfaces) and §10.3 (the hem ready text). Also `instructions/seed_constraints.md` §5a, which notes the seeded ready texts come from `messagesForHem`.
2. **The desk's idle timeout is 10 hours,** so a shift is never signed out mid-day. **Changed:** product.md §10.2, Shop Desk, "Session".
3. **How batch 2 arrives.** Batch 2 will be written into `instructions/`, and a note will name the changes. It won't come as a note alone. This corrects note 08's wording. **Changed:** product.md §9 (the M3x-1 row) and the opening of §10, and START_HERE.md (Who does what, and How).

Everything else in note 08 stands. Carry on with batch 1 and stop at M3x-1, as before.
