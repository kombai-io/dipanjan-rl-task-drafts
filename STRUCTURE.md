# Structure

## The layout

```text
.
├── README.md  STRUCTURE.md  WORKFLOW.md  QUALITY.md  PUBLISHING.md
├── .gitignore
├── tools/                         build-harbor, leak checks, count-lines, gate reports
├── harness/                       the pilot harness (its own README)
├── apps/                          every app, one folder each (no CLAUDE.md here)
│   └── <app>/                     one Harbor dataset each
│       ├── CLAUDE.md              for design sessions opened here
│       ├── base/                  SHIPS: the app's tree, exactly as the agent gets it
│       ├── base-notes/            never ships: how the base was built
│       └── tasks/
│           └── <task-name>/
│               ├── task/          SHIPS: instruction.md, task.toml, tests/, solution/
│               ├── design/        never ships: how the task was designed
│               ├── runs/<run>/    never ships: pilot records and gate reports
│               └── harbor/        generated, ignored: the Harbor package
└── _runs/                         ignored: run workspaces and screenshots
```

A folder only exists once its stage starts. For example, a task has no `harbor/` until we package it.

## One rule: a folder ships or it doesn't

Nothing that never ships sits inside a folder that ships. So the leak check is a rule about folders: only `base/` and `task/` can reach the agent or the team's repo.

## What goes in each folder

- **`apps/<app>/base/`** ships, into every task's package. It holds the app's source tree, exactly what the agent starts from. It's a plain folder: no `.git`, no `node_modules`, no build output and no local data. It has no `CLAUDE.md` or `AGENTS.md`, unless the app's own story needs one.
- **`apps/<app>/base-notes/`** never ships. It holds the spec, the notes to the builder, review logs, freeze records and size counts. Its README says where each file came from.
- **`apps/<app>/tasks/<task>/task/`** ships. It follows Harbor's task layout, and holds nothing else:
  - `instruction.md`, the brief;
  - `task.toml`;
  - `tests/`: the rubric, the judge prompt and schemas, capture, scripted checks, the scorer and fact sheets;
  - `solution/`, the reference solution.
- **`apps/<app>/tasks/<task>/design/`** never ships. It holds the authoring notes and the trap ledger, the update plan, drafts, reviews, decisions, and a gate record for each revision. `design/README.md` names the base version the task uses.
- **`apps/<app>/tasks/<task>/runs/<run>/`** never ships. Each one is a pilot run's record: RUN.md with its gate table, scores, judging, page text, the agent's patch, the task snapshot and the trajectory. No screenshots.
- **`apps/<app>/tasks/<task>/harbor/`** ships, as the pull request. `tools/build-harbor` builds it from `task/` and the pinned base. Nobody edits it by hand.
- **`harness/`** never ships. It's the pilot harness: code, agents, guard and config.
- **`tools/`** never ships. It holds scripts used across apps and tasks.
- **`_runs/`** never ships. It holds run workspaces and screenshots, on this machine only.

## Names

- Every folder and file we create is kebab-case: no spaces, dots or accents.
- An app is named for its product, for example `soren-thorne-platform`.
- A task is named the way it will be in the team's repo, usually the app's short name plus the change, like `soren-thorne-<change>`. That way the pull request maps one to one.
- The harness names runs `<YYYYMMDD-HHMMSS>-<task>-<model>`.

## Versions

We use git tags, not versioned folders:
- `<app>/base-N` for each frozen base;
- `<task-name>/rN` for each rubric revision that gets runs.

A task pins its base: `design/README.md` names the base tag, and the build script copies that version. A task that needs a different base gets a new base version, and older tasks stay pinned to theirs. Every run records the repo commit it ran, so we can reproduce any run from the repo.

## CLAUDE.md files

Claude Code loads every `CLAUDE.md` from the folder a session opens in, up to the filesystem root, and passes them all to subagents. That includes the harness's task-runner, the agent being measured. A `CLAUDE.md` above the harness would tell that agent about the rules it's measured by. So:
- There's no `CLAUDE.md` and no `.claude/` at the repo root, in `apps/`, or anywhere above `harness/`. The harness refuses to start if it finds one.
- Each app has its own `CLAUDE.md`, for design sessions opened in that app's folder. It holds pointers and how-tos only, with no trap reasoning, rubric items or scores.
- Harness sessions read task files with scripts, not with Claude's file tools, so an app's `CLAUDE.md` never loads into a run.
- Model runs start from a launcher folder outside this repo, so the folder the agent is told about says nothing about tests. `harness/README.md` explains it.

## What git ignores

`_runs/`, `**/harbor/`, `node_modules/`, `dist/`, `.data/`, `.local/`, `coverage/`, `*.tsbuildinfo`, `.DS_Store`, `__pycache__/` and `.denylist.local`.
