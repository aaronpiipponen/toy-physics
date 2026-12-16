# Orchestrator handoff

## Next action

B5 REVIEW AND ADVANCE advancer is running. When B5 is done, mark UT done, stop the leftover UT server (PID 5114) and release the `toy-physics-serve` lock if still held, then stop — REL is a separate session, never run it here.

## Current state

User test finished: circles-fall-and-rest and counters-advance pass; opening-scene-on-a-phone fails with problems P1–P3 (report at `user-stories/report.md`), all treated as real and non-interactive by driver instruction. One remediation phase B5 added as sole active row for all three; SV done, UT `ready` behind B5. Known leftover outside-scope item: `js/collision.js` solveContacts grab wake still duplicates wakeBody assignments (excluded by B4 step 6).

## Learned rules
