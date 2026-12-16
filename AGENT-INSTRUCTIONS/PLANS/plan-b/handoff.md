# Orchestrator handoff

## Next action

Start B5's implementer with `phase_subagent`. On its receipt, spawn a fresh `phase-advancer` in REVIEW AND ADVANCE mode. When B5 is done, mark UT done and stop — REL is a separate session, never run it here. Release the serve lock and stop the leftover server (PID 5114, started for the user test) when B5's browser gate has its own server or at UT completion.

## Current state

User test finished: circles-fall-and-rest and counters-advance pass; opening-scene-on-a-phone fails with problems P1–P3 (report at `user-stories/report.md`), all treated as real and non-interactive by driver instruction. One remediation phase B5 added as sole active row for all three; SV done, UT `ready` behind B5. Known leftover outside-scope item: `js/collision.js` solveContacts grab wake still duplicates wakeBody assignments (excluded by B4 step 6).

## Learned rules
