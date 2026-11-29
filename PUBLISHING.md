# Publishing

Two kinds of publishing happen from here. Every commit to this repo is public. A finished task goes to the team's repo as a pull request.

## 1. This repo is public

**Never in this repo:**
- names of partners, prospects, labs or other companies we deal with: say "a lab" or "a buyer";
- people's names, other than the fictional people inside an app;
- pricing, contracts, call or email notes, contact details;
- local paths (`/Users/…`, `/private/tmp/…`), credentials, tokens, and links to chats or private documents.

**The scan:** `tools/check-public` runs on staged changes before every commit, and a hit blocks the commit. It checks two lists:
- **generic patterns**, kept in the repo: local paths, tokens, email addresses outside the apps' fictional domains, chat links;
- **a private list of names**, kept outside the repo in `.denylist.local` (ignored), because listing the names here would publish them.

**Copying in from private notes:** scrub first, run the scan, then commit. If the scan can't run, nothing is committed.

## 2. A task to the team's repo

**The repo:** `kombai-io/kombai-harbor-tasks`. One folder per task under `tasks/`, one dataset per app in `registry.json`, one README row per task.

**What a pull request holds:**
- `tasks/<task-name>/`, built by `tools/build-harbor`, never edited by hand:
  - `README.md`, `task.toml`, `instruction.md`, `build-base.sh`;
  - `environment/`: a Dockerfile, plus the pinned base, committed once inside the image;
  - `solution/`: `solution.patch` and `solve.sh`;
  - `tests/`.
- `evaluations/<task-name>/<version>/…`: sample trials in the team's layout, with each trial's trajectory, verifier output and reward, and the job's metadata.
- The task's `registry.json` entry and README row.

**How:**
1. The owner gives an explicit OK for this repo and this push.
2. Branch `tasks/<task-name>` from the team's latest `main`, in a fresh clone.
3. Copy in the package and evaluations, and run `tools/check-team`.
4. Open the pull request. The team reviews and merges; we never merge.

**The team's rule: nothing shows how a task was made.** No sources, people, tools or AI, planning words, development history or local paths, in files or in commit messages. In particular:
- **no `Co-Authored-By` lines, no "Generated with Claude Code" lines, and no chat links** in commits or pull request text: the team's leak check blocks them;
- **no notes that explain how the answer was built:** the README describes the task, its grading and how to run it;
- **commit messages describe the change to the task,** never how it was produced.

`tools/check-team` checks `harbor/` and the evaluations against these rules, plus our own: nothing from `design/`, `runs/` or `base-notes/`.

## 3. Pushes

- **Every push needs the owner's OK,** naming the repo and the branch.
- **Never force-push** to a shared branch.
- **The team's repo** needs an explicit OK for that repo and that push, every time.
