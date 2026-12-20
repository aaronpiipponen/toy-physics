# Orchestrator handoff

## Next action

Spawn the phase-implementer for no-code resolution phase C2r6 (`phases/C2r6-shared-replay-tools-and-camera-contract.md`), then REVIEW AND ADVANCE it to promote and re-detail C2 fresh against `shared/plan-d-coding-done+plan-c-C2.md`, then implement C2, C3, SV, UT and stop at the user-test milestone.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5 done on branch plan-c (head `6515d5e`). Pair plan-d-coding-done+plan-c-C2 settled; shared design `shared/plan-d-coding-done+plan-c-C2.md`; C2r6 active (no-code contract/verification), C2 planned. Earlier shared designs with plan-a, plan-b, plan-d D2, plan-e remain in force. The plan includes a user test (`UT`).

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
