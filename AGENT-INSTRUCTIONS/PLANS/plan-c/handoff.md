# Orchestrator handoff

## Next action

Spawn the phase-implementer for resolution phase C2r2 (`phases/C2r2-controller-shape-resolution.md`); after its report, REVIEW AND ADVANCE C2r2 so held C2 is promoted and re-detailed fresh against `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`, then run C2 and C3 and cleanup.

## Current state

C1, C2r and C2r2 phase files accepted; shared design for pair plan-e-coding-done+plan-c-C2 is in `AGENT-INSTRUCTIONS/PLANS/shared/plan-e-coding-done+plan-c-C2.md`; the pair is closed. C2r2 active; C2 planned. Pair plan-c-coding-done+plan-d-D2 shared design in `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-D2.md` (merged controller also keeps plan-d scenarios wiring and `setPaused` for load). The plan includes a user test (`UT`). Known out-of-scope findings recorded in `autonomous-decisions.md` and handoff notes.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
- Cross-branch integration (plan-e clock/step/fps counters and reduced-motion, plan-d scenarios) lands at the release merge, not in plan-c's branch phases.
