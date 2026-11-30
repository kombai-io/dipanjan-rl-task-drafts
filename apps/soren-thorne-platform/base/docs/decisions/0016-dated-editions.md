# 0016: Dated editions for journal posts and events

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

Posts and events get corrected after they're scheduled, sometimes by two people with the same record open. A fix to tomorrow's post shouldn't change the one customers are reading today.

## Decision

Each save in the content studio adds a numbered edition. A scheduled edition publishes as it stood when it was scheduled. If someone has published since you opened the editor, your save is refused and your changes stay in the form.

## Consequences

Editors can compare a draft with what's published, and restore an older edition.
