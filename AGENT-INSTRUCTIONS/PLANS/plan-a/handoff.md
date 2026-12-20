# Orchestrator handoff

## Next action

Wait for the phase-advancer's REVIEW AND ADVANCE of A4; when A4 is done, start the user-story writer for the UT row, wait for its completion, then report the suite ready and stop for the user test.

## Current state

A4 is implemented at commit `038a335` with green verification. A fresh phase-advancer is reviewing and advancing A4. After A4, SV is the accepted survey and the next row is UT (user test), a user milestone.

## Learned rules

- This is a serial toy run with no coordinator and no parallel plans; the shared step-core files are edited only inside this plan's authorized phases.
- The browser-load gate at phone width requires page load, moving counters, zero console errors and a screenshot look, not visibility of desktop-placed opening objects.
- At phone width the desktop-placed soft body and rope are wall-clamped and tear 10 constraints, reading 199 constraints; desktop and 960 by 540 headless keep 209.
- There is no documentation checker in this workspace; docs edits are checked by rereading against source and the style guide.
- Survey area returns live under `AGENT-INSTRUCTIONS/PLANS/plan-a/findings/`; the orchestrator writes the dated survey note from them.
- When cleanup reaches UT, start one `user-story-writer` child, wait for its completion message, then tell the user the suite is ready and `/user-test` is theirs to run.
