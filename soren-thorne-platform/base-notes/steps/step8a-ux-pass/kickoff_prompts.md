# Step 8a kickoff prompts (for the owner to paste, one per new thread)

Start each in a fresh Claude Code session in `_RLProposalAndReachOuts_Claude`. They can run at the same time: phase 1 is read-only and each uses its own ports.

## 1. The storefront

```text
You're the storefront thread for step 8a of "Søren & Thorne at scale": a UX pass on the customer site (apps/web). Read the shared brief first and follow it: <workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/expansion/ux_pass/brief.md

Your app: apps/web, signed out and signed in (/account/dev-login with a seeded customer), in English and Spanish, at 1440×900 and 390 wide.
Your ports: WEB_PORT=59101 DESK_PORT=59102 OFFICE_PORT=59103 API_PORT=59104 SANDBOX_PORT=59105 MESSAGING_PORT=59106.
Your folder: expansion/ux_pass/web/ (screens/ and findings.md).

Do phase 1 only: run the app from your own scratch clone of V3 (main dac23eb), review every page in the browser, and write your findings. Don't edit V3. Then stop and message the author thread ("Søren & Thorne authoring step 7", local_978fa3de-18dd-4490-a319-9be88b243dce) with SendMessage: your counts, your top ten and anything you weren't sure about. Wait for the owner's picks before building anything.
```

## 2. The Shop Desk

```text
You're the Shop Desk thread for step 8a of "Søren & Thorne at scale": a UX pass on the staff counter app (apps/desk). Read the shared brief first and follow it: <workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/expansion/ux_pass/brief.md

Your app: apps/desk at 1440×900, signed in through /desk/dev-login as a manager and an associate at Red Hook, and as the managers at Fort Greene and Greenpoint. You also own the shared staff kit (packages/ui) for phase 2.
Your ports: WEB_PORT=59201 DESK_PORT=59202 OFFICE_PORT=59203 API_PORT=59204 SANDBOX_PORT=59205 MESSAGING_PORT=59206.
Your folder: expansion/ux_pass/desk/ (screens/ and findings.md).

Do phase 1 only: run the app from your own scratch clone of V3 (main dac23eb), review every page in the browser, and write your findings. Don't edit V3. Then stop and message the author thread ("Søren & Thorne authoring step 7", local_978fa3de-18dd-4490-a319-9be88b243dce) with SendMessage: your counts, your top ten and anything you weren't sure about. Wait for the owner's picks before building anything.
```

## 3. The back office

```text
You're the back office thread for step 8a of "Søren & Thorne at scale": a UX pass on the head-office app (apps/office). Read the shared brief first and follow it: <workspace>/_RLProposalAndReachOuts/_RLProposalAndReachOuts_Claude/20261123_SorenThorneAtScale/expansion/ux_pass/brief.md

Your app: apps/office at 1440×900, signed in through /office/dev-login as the owner, marketing and engineering.
Your ports: WEB_PORT=59301 DESK_PORT=59302 OFFICE_PORT=59303 API_PORT=59304 SANDBOX_PORT=59305 MESSAGING_PORT=59306.
Your folder: expansion/ux_pass/office/ (screens/ and findings.md).

Do phase 1 only: run the app from your own scratch clone of V3 (main dac23eb), review every page in the browser, and write your findings. Don't edit V3. Then stop and message the author thread ("Søren & Thorne authoring step 7", local_978fa3de-18dd-4490-a319-9be88b243dce) with SendMessage: your counts, your top ten and anything you weren't sure about. Wait for the owner's picks before building anything.
```
