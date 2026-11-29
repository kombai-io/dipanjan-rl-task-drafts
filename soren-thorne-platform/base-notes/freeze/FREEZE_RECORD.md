# The freeze after step 8a (2026-11-29)

**V3 is frozen at `d8e37adc2262c248681c473e5581c42cad550533`** (tree `a641d4f17e5730d47d53db8f761a12894e8d57f2`), on `main`, its only ref. From step 8a on, the freeze is recorded here, not in Codex's `setup/base_commit.txt`, which still holds the M4e freeze, `0402b88` (handoff §3).

## The commits since the M4e freeze (`0402b88`)

| Commit | Step | Date (author = committer) |
|---|---|---|
| `4df51bd`…`0b25731` | 7: hint fixes (note 21, four commits) | 2026-11-25 |
| `c717479` | 7a: the staff frame (note 22) | 2026-11-26 10:40 -0500 |
| `dac23eb` | 8: the deslop pass (note 23) | 2026-11-27 09:50 -0500 |
| `f60fc87` | 8a: storefront | 2026-11-27 15:20 -0500 |
| `e359ac9` | 8a: Shop Desk | 2026-11-28 11:05 -0500 |
| `09ecd90` | 8a: back office | 2026-11-28 16:45 -0500 |
| `d8e37ad` | the test clock guard (R149) | 2026-11-28 17:30 -0500 |

## The gates, on a fresh `--no-local` clone of `d8e37ad` (Node 22.16.0)

- **V3's state:** `main` is the only ref, with no tags, stash or remote, and a clean worktree.
- **These exit 0:** `npm ci`, build, typecheck, lint, `npm test` (295/295 in 73 files), `npm run audit` and `check:i18n` (1,864 keys in both locales, 80 complete product records).
- **The browser suite:** 62/62 against `npm run start` with `SHOP_SYSTEM_MAX_PER_MINUTE` unset (the start script's own 10,000 applies), on our own ports, with one worker.
- **The strict count** (`count_lines.sh`, run from a scratch copy): **58,595**. The M4e freeze had 50,508. The floor is 50k, and it isn't a gate in this pass.
- **Codex's milestone search:** exits 0, "No prohibited wording or additional protected instants found".
- **Codex's planning search:** flags 2 unclassified lines, the same two base product lines as before, with 0 planning uses.

## Steps 9 and 10 on `d8e37ad`

- **Step 9 (current-task parity):** `step 9: PASS on d8e37ad`. 138/138 facts units, 122/122 invariants and 11/11 line fields match, and 3/3 controls are caught. The author reran it. See `expansion/step9_parity/`.
- **Step 10 (harness):** the pilot harness's `at-scale-harness` branch (local only). Our copy `1_V3-harness-copy` is tagged `tasks-base` at `d8e37ad`, and V3 has no tag. The smoke run `20261129-072609-ST3-placeholder-floor` (commit `57381a8`) passes: 22/22 captures across the three origins at A–D, a clean restore check, and the functional hook 2/2 at each clock. See `expansion/step10_harness/`.

## The push

`main` at `d8e37ad` is to be pushed to `kombai-io/soren-thorne-platform` (private) from a scratch clone, so V3 keeps no remote and no new refs. The owner's approvals:
- 2026-11-29 03:28:55Z: "a new push on top of the last commit". That's his plan to combine the pre-task-design changes into one push on top of the last commit;
- 2026-11-29 03:31:52Z: "Yes, push it". That approved the first push, of `0402b88`, to the GitHub copy;
- **this push's approval,** 2026-11-29 09:37:29Z, his answer to "After step 8a lands and the base is frozen, should I push the new frozen tip to the private GitHub copy (kombai-io/soren-thorne-platform) from a scratch clone, as we did at 0402b88?": "Yes, push the freeze (Recommended)". The option read "Push main only, from a scratch clone, once both threads have signed off the freeze. V3 itself keeps no remote."
