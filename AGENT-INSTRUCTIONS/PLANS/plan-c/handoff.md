# Orchestrator handoff

## Next action

Make the C2 phase-implementer start call; C2 is held by armed pair plan-d-coding-done+plan-c-C2 (plan-d leads), so the call is expected to be refused with COORDINATOR HOLD and I then report and stop until the channel opens.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5 done on branch plan-c (head `6515d5e`). C2 active and detailed in `phases/C2-tools-camera-and-touch.md` against C2r5; it awaits the plan-d shared design settlement on main.js/app.js/index.html/check.mjs/events.js overlap with D3. Earlier shared designs settled with plan-a, plan-b, plan-d D2, plan-e. The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`.
