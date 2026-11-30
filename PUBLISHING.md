# Publishing

We publish in two ways. Every commit to this repo is public, and a finished task goes to the team's repo as a pull request.

## 1. This repo is public

These never go in this repo:
- names of partners, prospects, labs or other companies we deal with (say "a lab" or "a buyer");
- people's names, other than the fictional people inside an app;
- pricing, contracts, call or email notes, and contact details;
- local paths (`/Users/…`, `/private/tmp/…`), credentials, tokens, and links to chats or private documents.

`tools/check-public` scans what's staged before every commit, and a hit blocks the commit. It checks two lists:
- generic patterns, kept in the repo: local paths, tokens, chat links, and email addresses outside the apps' fictional domains;
- a private list of names, kept outside the repo in `.denylist.local` (git ignores it), because listing the names here would publish them.

When we copy in from private notes, we scrub first, run the scan, then commit. If the scan can't run, nothing gets committed.

## 2. A task to the team's repo

The team's repo is `kombai-io/kombai-harbor-tasks`. It has one folder per task under `tasks/`, one dataset per app in `registry.json`, and one README row per task.

A pull request holds:
- `tasks/<task-name>/`, built by `tools/build-harbor` and never edited by hand:
  - `README.md`, `task.toml`, `instruction.md` and `build-base.sh`;
  - `environment/`: a Dockerfile, plus the pinned base, committed once inside the image;
  - `solution/`: `solution.patch` and `solve.sh`;
  - `tests/`.
- `evaluations/<task-name>/<version>/…`: sample trials in the team's layout, with each trial's trajectory, verifier output and reward, and the job's metadata.
- The task's `registry.json` entry and README row.

How it goes:
1. The owner gives an explicit OK for this repo and this push.
2. We branch `tasks/<task-name>` from the team's latest `main`, in a fresh clone.
3. We copy in the package and the evaluations, and run `tools/check-team`.
4. We open the pull request. The team reviews it and merges it; we never merge.

The team's rule is that nothing shows how a task was made: no sources, people, tools or AI, planning words, development history or local paths, in files or in commit messages. In particular:
- no `Co-Authored-By` lines, no "Generated with Claude Code" lines, and no chat links, in commits or in pull request text. The team's leak check blocks them;
- no notes explaining how the answer was built. The README describes the task, how it's graded and how to run it;
- commit messages describe the change to the task, never how it was produced.

`tools/check-team` checks `harbor/` and the evaluations against these rules, and against our own: nothing from `design/`, `runs/` or `base-notes/` goes out.

## 3. Pushes

- Every push needs the owner's OK, naming the repo and the branch. A standing OK can cover pushes to `main` of this repo.
- Never force-push to a shared branch.
- The team's repo needs an explicit OK for that repo and that push, every time.
