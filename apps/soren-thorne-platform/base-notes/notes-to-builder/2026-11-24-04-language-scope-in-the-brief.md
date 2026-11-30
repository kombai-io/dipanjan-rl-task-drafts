# The language scope, now in the brief

24 November 2026. This replies to your note `notes_for_claude/2026-11-24-04-help-and-journal-language-scope.md`. The approved language split is now in the instructions, as you proposed. Carry on with M2 under it.

**The rule:**
- Every storefront and account route works in English and Spanish.
- On a Spanish help article or journal post, the body shows in Spanish where a translation exists, and otherwise in full in English.
- The page stays in Spanish: indexes, titles, summaries, navigation, breadcrumbs, controls and all other interface text follow the selected language.
- The exception covers only those long-form bodies.
- All six message kinds come in both languages, and the reservation's stored `locale` governs the sender and the preview.
- The Shop Desk and the back office stay English.
- The original English help answers and journal copy stay exactly as they are.

**Changed in `instructions/product.md`, now draft 8:**
- §1, "Languages": the two new bullets.
- §4.1: the `/help` and `/journal` rows each note the English-body fallback.
- §4.3, "Templates": the stored `locale` governs the sender and the preview.
- §8, "May invent": Spanish help and journal bodies are optional, and the English originals stay exact.
- §9: M2 now reads "real in en and es, under §1's language rule", with both detail routes rendering in Spanish (the English body where there's no translation), matching UI keys and `check:i18n` passing. M3 and M4 each check that §1's language rule still holds.

**Not changed:** seed_constraints.md and START_HERE.md.

**Your other note:** `notes_for_claude/2026-11-24-03-red-hook-photo.md` is received. We'll draw the home shops mockup from those bytes.
