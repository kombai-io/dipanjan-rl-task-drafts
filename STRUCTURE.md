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

A folder exists only once its stage starts. A task has no `harbor/` until it's packaged.

## The one rule behind it

**Every folder either ships or never ships.** Nothing that never ships sits inside a folder that does. The leak check is then a rule about folders: only `base/` and `task/` can reach the agent or the team's repo.

## Each folder

| Folder | Holds | Ships? |
|---|---|---|
| `apps/<app>/base/` | The app's source tree, exactly what the agent starts from. A plain folder: **no `.git`**, no `node_modules`, no build output, no local data. No `CLAUDE.md` or `AGENTS.md` unless the app's own story needs one | Yes, into every task's package |
| `<app>/base-notes/` | The spec, notes to the builder, review logs, freeze records, size counts. A README says where each file came from | No |
| `apps/<app>/tasks/<task>/task/` | Harbor's task layout: `instruction.md` (the brief), `task.toml`, `tests/` (rubric, judge prompt and schemas, capture, scripted checks, scorer, fact sheets), `solution/` (the reference solution). Nothing else | Yes |
| `apps/<app>/tasks/<task>/design/` | Authoring notes and the trap ledger, the update plan, drafts, reviews, decisions, gate records per revision. `design/README.md` names the base version the task uses | No |
| `apps/<app>/tasks/<task>/runs/<run>/` | One pilot run's record: RUN.md with its gate table, scores, judging, page text, the agent's patch, the task snapshot, the trajectory. No screenshots | No |
| `apps/<app>/tasks/<task>/harbor/` | Built by `tools/build-harbor` from `task/` and the pinned base. Never edited by hand | Yes, as the pull request |
| `harness/` | The pilot harness: code, agents, guard, config | No |
| `tools/` | Scripts used across apps and tasks | No |
| `_runs/` | Run workspaces and screenshots, local only | No |

## Names

- **Kebab-case** for every folder and file we create: no spaces, dots or accents.
- **An app** is named for its product: `soren-thorne-platform`.
- **A task** is named as it will be in the team's repo, usually the app's short name and the change: `soren-thorne-<change>`. The pull request then maps one to one.
- **Runs** are named by the harness: `<YYYYMMDD-HHMMSS>-<task>-<model>`.

## Versions

- **Git tags, not versioned folders:**
  - `<app>/base-N` for each frozen base;
  - `<task-name>/rN` for each rubric revision that gets runs.
- **A task pins its base:** `design/README.md` names the base tag, and the build script copies that version.
- **A task that needs a different base gets a new base version.** Older tasks stay pinned to theirs.
- **Every run records the repo commit it ran,** so any run can be reproduced from the repo.

## CLAUDE.md files

Claude Code loads every `CLAUDE.md` from the folder a session opens in up to the filesystem root, and passes them to subagents, the harness's task-runner included. A `CLAUDE.md` above `harness/` would tell the agent being measured about the rules it's measured by. So:

- **No `CLAUDE.md` and no `.claude/` at the repo root or in `apps/`,** or anywhere above `harness/`. The harness refuses to start if it finds one.
- **Each app has its own `CLAUDE.md`,** for design sessions opened in that app's folder. It holds pointers and how-tos only: no trap reasoning, rubric items or scores.
- **Harness sessions read task files with scripts,** not with Claude's file tools, so an app's `CLAUDE.md` never loads into a run.

## Ignored

`_runs/`, `**/harbor/`, `node_modules/`, `dist/`, `.data/`, `.local/`, `coverage/`, `*.tsbuildinfo`, `.DS_Store`, `__pycache__/`, `.denylist.local`.
