# Orchestrator handoff

## Next action

Spawn REVIEW AND ADVANCE for C2r4; after it promotes and re-details C2 fresh from current code and the C2r4 contract (exact merged `drawWorld` doc wording and release-merge assignment), follow the armed hold for pair plan-e-coding-done+plan-c-coding-done when it stops the status change or C2 phase start.

## Current state

C1, C2r, C2r2, C2r3, C2r4 done on branch plan-c (head `6515d5e`, unchanged since C2r3). C2 is planned and needs fresh detail on top of C2r4. Armed hold pair plan-e-coding-done+plan-c-coding-done (plan-e leads, E6 overlaps C2 `drawWorld` floor/colors and main.js floor band/resize path). The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`; `full-plan.md` carry-over check.mjs list omits plan-a blocks (C2r4 contract has full five-plan union).
