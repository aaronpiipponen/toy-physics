# Orchestrator handoff

## Next action

Spawn the phase-implementer for resolution phase C2r3 (`phases/C2r3-shared-outline-bounds-and-world-resize.md`), then REVIEW AND ADVANCE it to re-detail held phase C2 fresh from current code on top of C2r3's contract, then C2, C3 and the cleanup rows.

## Current state

C1, C2r, C2r2 done on branch plan-c (head `3626fe9`). Pair plan-b-B3+plan-c-C2 settled; shared design `shared/plan-b-B3+plan-c-C2.md`; C2r3 is active and detailed; C2 is planned. Other shared designs: `plan-c-coding-done+plan-d-D2.md`, `plan-e-coding-done+plan-c-C2.md`. Release merge integrates cross-branch pieces (plan-b polygons/contacts, plan-e clock/step/fps/reduced-motion, plan-d scenarios) and the check.mjs union. The plan includes a user test (`UT`).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` exists beside `phases/done/C1-...`.
