# 0018: Staff sign in to the desk with their own account

- **Status:** Accepted
- **Date:** October 2026
- **Author:** Theo Marsh

## Context

Returns at any shop (0009) mean the desk has to record which shop took a return, and who took it.

## Decision

Staff sign in to the desk with their own account, which carries their shop and role. The server checks the role. The desk shows who is signed in.

## Consequences

The office's reports can group work recorded at the desk by the shop where it happened. A desk sign-in stays open for ten hours after the last request, which covers a shift.
