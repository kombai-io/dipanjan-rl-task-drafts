# Desk build review (step 8a, phase 2)

**Us only.** The review thread's record of checking the desk build against [../findings.md](../findings.md) and its "Author's rulings".

| | |
|---|---|
| **Verdict** | Agreed with the build thread, 2026-11-29. Ready for the formal pre-review |
| **Final staging** | [../staging/desk-ux-pass.patch](../staging/desk-ux-pass.patch), `git diff --binary f60fc87 e359ac9` |
| **sha256** | `aee79b120accd7bea88cb0104df9b71388cf7b9176e0f0e885a7024f1369215e` |
| **Tree** | `37a8fb6ff0279757620eaa51b0715a91a85b323f` |
| **Commit** | `e359ac9592d6fd1f9e7a7356687f8c4cfabca4d4`, sole parent `f60fc87`. Theo Marsh, author and committer `2026-11-28 11:05:00 -0500`, message "Rework the Shop Desk's lists, forms and record pages", no trailer. Reproduced from the patch in a scratch clone |

## Rounds

| Round | Staging | Base | What I found |
|---|---|---|---|
| 1 | `d6d2c2de…`, tree `9ac70f24` | `dac23eb` | Three issues, one optional nit ([round1/](round1/)): rail piece names wrapped after A30; a second message on the two-digit customer search; the receive table jumped when a note opened. Nit: the "RED HOOK" label above the Deliveries and Counts panels |
| 2 | `aee79b12…`, tree `a7e1dac9` | `dac23eb` | All three fixed, nothing else changed ([round2/](round2/)). Nit left as it was: it's a label the planted pages keep, so moving it adds churn with no gain. I agreed |
| 3 | `aee79b12…`, tree `37a8fb6f` | `f60fc87` | Rebase only; the patch is byte-identical to round 2 and has no conflicts. Desk identical to round 2, storefront unchanged against `f60fc87` |

## How I checked round 3

- Fresh clone of V3 at `f60fc87`, patch applied, tree and commit hash reproduced. V3 itself untouched.
- Ran `f60fc87` and the rebased tree on ports 59601–59606, at `?now=2026-11-24T15:00` on a fresh seed, and compared screenshots:
  - **desk:** 334 screens (Maya, Edda, Jonas, Ines; interactions; error, empty, loading, closed-day, event and print states) identical to round 2. The desk at `f60fc87` is identical to `dac23eb`. Head office's 403 is identical to round 1;
  - **storefront:** 60 pages at 1440 and 390, guest and signed in; 56 identical, 4 differ only by product images loading late;
  - **office:** 28 of 30 pages change, only from the kit items (tabular figures on `.num` cells only, the drawn select chevron, disabled cell buttons).
- Checks on the rebased tree: typecheck, lint, audit (17) and `check:i18n` (1,855 keys) exit 0; `npm test` 242 of 242. I didn't run the browser suite; the build thread's 61 of 61 stands.
- The diff touches no never-touch path. It adds no unused hook, setup word, capture clock, urgency copy or new shop name. The page guides only describe what each screen does; no dated docs.

## Later (not in this build)

- The insert's "$65.00 · From Shop credit" capitalisation.
- The events page shows its search box on a day with no events.
- Count status as a pill, like the other statuses.
- From the build thread: unit tests with 1s waits fail under heavy load (`BrandDirectory.test.tsx`); PGlite hook timeouts under load; unused desk CSS (`.desk-masthead`, `.desk-brand`, `.desk-customer-list`).
