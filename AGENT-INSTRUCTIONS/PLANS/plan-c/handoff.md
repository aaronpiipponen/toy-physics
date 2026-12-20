# Orchestrator handoff

## Next action

Spawn the phase-implementer for resolution phase C2r (`phases/C2r-controller-app-state-and-paused-transition.md`), review and advance it, then detail held phase C2 fresh from current code, then C3, then SV, UT and REL.

## Current state

C1 is done. The coordinator settlement pair plan-c-coding-done+plan-d-D2 is closed; shared design is in `AGENT-INSTRUCTIONS/PLANS/shared/plan-c-coding-done+plan-d-D2.md`. Resolution phase C2r is detailed and active; held phase C2 is planned and must be re-detailed fresh after C2r lands. The plan includes a user test (`UT`). C1's outside-scope finding (recordEvent logs rejected events before applyEvent) was left unfixed and recorded in `autonomous-decisions.md`.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started.
