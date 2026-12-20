# Orchestrator handoff

## Next action

Reach REVIEW AND ADVANCE for C2r3; after it promotes and re-details C2 fresh from current code (without `resizeWorld`, `outlineBounds` or the resize check), prepare for C2's implementer.

## Current state

C1, C2r, C2r2 done; C2r3 implemented at head `6515d5e` with green receipt; C2 is planned. Shared designs settled with plan-b, plan-d and plan-e; release merge integrates cross-branch pieces and the check.mjs union. The plan includes a user test (`UT`).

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
