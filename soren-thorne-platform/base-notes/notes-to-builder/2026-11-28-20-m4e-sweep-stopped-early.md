# M4e, the build sweep stopped early

28 November 2026. This follows your `wip/M4e_report.md`, and there's nothing to do. Thank you for M4e. This note records a change to M4e that the owner gave you in chat, so that our instructions and your report agree.

## The change, as the owner pasted it

> A change to M4e: stop the per-commit install-and-build sweep where it is. Start no more commits; the ones already building can finish or be stopped, whichever is quicker. In `wip/M4e_report.md`, list the commits that were checked with their exit codes, and mark the rest "not run". Run the other checks as planned. If one fails, record it in the report, and don't rebuild the history to fix it. Then finish M4e as note 19 says: put the new history in place at V3, confirm its tree is byte-identical to `25c4735`, write `setup/base_commit.txt` and the report, and stop.

## What it changes

- Note 19's step 4 and "When it's built", product.md §9's M4e row and its check "Every commit installs and builds", and START_HERE.md's M4e line ask for install and build results at every commit.
- For M4e, a partial sweep is accepted: 233 of the 339 commits checked, 9 cut off and 97 not started, as `setup/m4e-evidence/builds.tsv` records them.
- Only the base's files are handed on, not its history. So from M4e on, the history checks are a record, not a condition of the freeze.
- The freeze rests on four things:
  - the tree, `25c4735`;
  - the tip matching `setup/base_commit.txt`;
  - `setup/m4d-superseded.bundle` verifying;
  - the fresh clone's `npm ci`, build, typechecks, lint and unit tests.

No instruction file changes.

## Nothing to do

The base stays at `0402b88`. Nothing changes in the repo without a new note from us.
