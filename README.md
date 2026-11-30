# RL task drafts

Drafts of reinforcement-learning tasks for coding agents: realistic product repos, and design tasks set in them, graded by scripted checks and an LLM judge on a rubric. Finished tasks are packaged in [Harbor](https://docs.harborframework.com/) format and proposed to the team's task repo.

Everything is tracked here except run workspaces and screenshots (`_runs/`) and generated Harbor packages (`**/harbor/`).

## The rules

| File | What it settles |
|---|---|
| [STRUCTURE.md](STRUCTURE.md) | The folders, their names, and what ships versus what never does |
| [WORKFLOW.md](WORKFLOW.md) | The stages from base to pull request, who works where, and how changes land |
| [QUALITY.md](QUALITY.md) | The gate every task must pass, and how each run reports against it |
| [PUBLISHING.md](PUBLISHING.md) | What may go in this public repo, and how a task goes to the team's repo |

## What's here

| Folder | What | Stage |
|---|---|---|
| [`harness/`](harness/) | The pilot harness: runs a task against a model, captures the result, scores it | Tool |
| [`tools/`](tools/) | Build the Harbor package, check for leaks, count lines, write gate reports | Tool |
| [`apps/soren-thorne-platform/`](apps/soren-thorne-platform/) | A three-shop womenswear retail platform (storefront, Shop Desk, back office), and its tasks | Base frozen; first task in design |

## Add an app

1. Make `apps/<app>/` (kebab-case) with `base/`, `base-notes/` and `tasks/`, and a `CLAUDE.md` copied from an existing app and edited.
2. Build the base somewhere else if the builder must not see task design (see WORKFLOW.md, "Building a base"). Copy only the frozen tree into `apps/<app>/base/`, with no `.git`.
3. Commit, then tag it `<app>/base-1`.
4. Add the app to the table above.

## Add a task

1. Make `apps/<app>/tasks/<task-name>/`, named as the task will be in the team's repo.
2. Put what ships in `task/` (`instruction.md`, `task.toml`, `tests/`, `solution/`) and everything else in `design/`. Record the base version it uses in `design/README.md`.
3. Add the task to the harness config (see `harness/README.md`), then run it from a session opened in `harness/`.
4. Work through WORKFLOW.md's stages. Tag each rubric revision `<task-name>/rN`.
