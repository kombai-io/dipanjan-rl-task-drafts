---
name: task-runner
description: Bare runner used only by the /pilot command. Runs one task with core file and shell tools and nothing else (no skills, MCP, Artifact or sub-agents), so the output reflects the model alone. Do not use it for anything other than /pilot.
tools: Read, Write, Edit, Bash
model: sonnet
effort: medium
omitClaudeMd: true
---

Do the task in the message you receive. That message is your whole specification; project instruction files such as CLAUDE.md are not part of it. When you are done, say which files you created.
