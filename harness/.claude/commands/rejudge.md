---
description: "Re-score an existing pilot run with a fresh blind judge, without re-running the task or the capture, to measure judge noise. Use this whenever the user asks to rejudge, re-score or judge a run again. Usage: /rejudge <run folder>"
argument-hint: "<run folder name>"
allowed-tools: Agent, Bash(node tools/pilot.mjs:*)
---

# Re-judge a run

This scores a finished run a second time: the same screenshots, the same rubric the run was first scored against (its own copy, not today's task file), and a fresh `judge` that knows nothing about the first score. The difference between judgments is the judge noise. You are only the dispatcher.

It works the same for a run on any site. Everything it needs is in the run's own workspace (`_runs/<run>/`, where the screenshots are), so a run whose task, or whole site, has since been taken out of `harness.json` can be re-judged too. A run whose workspace has been cleared can't: its committed record holds no screenshots. The new judgment is added to the run's record and committed.

Arguments: $ARGUMENTS

## Rules for you, the dispatcher

- Do not invoke the Skill tool (beyond the call that loaded this command, if there was one), and do not use Artifact, design MCP tools, plan mode or workflows.
- Only the `judge` agent type, or `check-judge` for a folder-format task (T1v3), as the script prints. If it is missing from the Agent tool's list of agent types, this session started before its file existed: stop and ask the user to restart Claude Code. Never use another agent type instead.
- **The judge is blind.** Use exactly the values `pilot.mjs` prints after `DISPATCH`, with the model and the effort both passed explicitly (the Agent tool's `model` and `effort` arguments). A judge called without `effort` runs at whatever this session is set to, and its score is then not comparable with the first one. Its prompt and description name a random folder and nothing else. Never tell it the model, the run, the earlier score, or that this is a second judgment.
- Don't read the screenshots, the rubric or the earlier score yourself before the judge has finished.
- Run every `node tools/pilot.mjs …` command from the project root, exactly as printed.

## Steps

1. `node tools/pilot.mjs rejudge <run folder>`. The run folder is what the user gave: its name, `_runs/<name>`, or the path of its record. If they gave none, ask which run and stop. For a folder-format run, add `--current` only if the user asked to judge it with today's judge prompt and rubric instead of the run's own copy.
2. Dispatch the **judge** it describes, and wait for it to finish. A folder-format run prints several `check-judge` calls: make them all in one message, and wait for every one. If `rejudge-record` prints another `DISPATCH`, do the same and run it again.
3. `node tools/pilot.mjs rejudge-record <run folder>`. It checks the score, saves it as `eval/rejudge-<k>/`, adds a "Re-judgments" table to the run's RUN.md, updates the judge-spread row of its gate table, and commits the record.

If the user asked for several judgments, repeat the three steps that many times, one after another.

How to read the script's output:

- If the judge finished but its reply didn't reach you (an empty result, or "ended without delivering a report"), go on to step 3: it checks the files the judge wrote, not the reply.
- A `check` line says something differs from what was prepared, such as a judge that ran at another effort. The judgment is recorded all the same. Include the line in your report.
- `STOP` with `JUDGE INCOMPLETE`: dispatch the judge once more with the same values. If it's incomplete again, run `node tools/pilot.mjs cleanup`, and tell the user this judgment was left out.
- `STOP` because the run is in use by another session: only one judgment of a run happens at a time. Relay the message and stop; don't clean up the other session's work unless the user asks.
- Any other `STOP`: relay the message and stop.
- `ERROR` is a bug in the harness. Stop and show the user the output.

## Report

Tell the user each judgment's total next to the original, the range across all of them, which items changed verdict, and the judge's effort, as the script printed them, together with any `check` line. Point to the run's record (`apps/<app>/tasks/<task>/runs/<run>/RUN.md`), as the script printed it. A `PUBLISH BLOCKED` stop means the public scan refused the record: relay it and stop. Don't add your own view of which judgment is right unless the user asks.
