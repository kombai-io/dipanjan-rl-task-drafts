# RL task drafts

This repo holds our drafts of RL tasks for coding agents. Each task is set in a realistic product repo, and graded by scripted checks plus an LLM judge on a rubric. When a task is ready, we package it in [Harbor](https://docs.harborframework.com/) format and propose it to the team's task repo.

Everything is tracked in git, except run workspaces and screenshots (`_runs/`) and generated Harbor packages (`**/harbor/`).

## The rules

- [STRUCTURE.md](STRUCTURE.md): the folders, how we name them, and what ships.
- [WORKFLOW.md](WORKFLOW.md): the stages from base to pull request, who works where, and how changes land.
- [QUALITY.md](QUALITY.md): the gate every task has to pass, and how runs report against it.
- [PUBLISHING.md](PUBLISHING.md): what can go in this public repo, and how a task goes to the team's repo.

## What's here

| Folder | What it is | Stage |
|---|---|---|
| [`harness/`](harness/) | The pilot harness. It runs a task against a model, captures the result and scores it | Tool |
| [`tools/`](tools/) | Scripts to build the Harbor package, check for leaks, count lines and write gate reports | Tool |
| [`apps/soren-thorne-platform/`](apps/soren-thorne-platform/) | A retail platform for a womenswear brand with three shops (storefront, Shop Desk, back office), and its tasks | Base frozen; first task in design |

## Adding an app

1. Make `apps/<app>/` (kebab-case) with `base/`, `base-notes/` and `tasks/`. Copy a `CLAUDE.md` from another app and edit it.
2. If the builder mustn't see the task design, build the base somewhere else (WORKFLOW.md, "Building a base"). Copy only the frozen tree into `apps/<app>/base/`, without `.git`.
3. Commit it, and tag it `<app>/base-1`.
4. Add the app to the table above.

## Adding a task

1. Make `apps/<app>/tasks/<task-name>/`, named the way the task will be named in the team's repo.
2. Put what ships in `task/` (`instruction.md`, `task.toml`, `tests/`, `solution/`), and everything else in `design/`. Write the base version the task uses in `design/README.md`.
3. Add the task to the harness config. `harness/README.md` explains how, and where model runs start from: a launcher folder outside this repo.
4. Work through the stages in WORKFLOW.md. Tag each rubric revision that gets runs `<task-name>/rN`.
