# Orchestrator handoff

## Next action

Detail P5 (user test remediation): fresh `phase-advancer` spawned in DETAIL ACTIVE mode with `user-stories/report.md` problems P1-P5.

## Current state

- User test finished once; merged report at `user-stories/report.md` lists five problems P1-P5. The user instructed: treat every problem as real and non-interactive, add one remediation phase for them, never start a shadow session, the user test is closed and not retried, mark UT done, continue.
- UT is marked done; P5 is active with phase file unset; SV and C1-C3/P4 done; REL ready.
- Server PID 324162 for the user test was stopped after the run; port 8911 confirmed closed.
- P5 scoped entry in full-plan.md covers P1-P5 across current product code and tests, preserving fixed-tick seeded invariants and no build/dependency/external asset.

## Learned rules

- Serial toy run: no coordinator exists; authorized edits to shared `js/app.js` and `index.html` proceed under the phase document (recorded in `autonomous-decisions.md`).
- Phase documents consumed by children must not point at `autonomous-decisions.md`; state the settled authorization directly instead.
- Visible pressed-state styling is out of plan-c scope; it belongs to the polish plan.
- Closing survey method (binding): one read-only ops-scout per area in parallel, then one cross-check ops-scout over all findings, then the orchestrator writes the dated survey note from the saved returns.
- Survey remediation rows are normal advancer/implementer phases using the next free normal phase id, placed directly after their gate; `SV` and `UT` become done only after the user accepts the result and remediation is done (the user marked UT done here despite P5).
- Report ready and stop at acceptance milestones (survey approval, user test, release); the driver answers acceptance asks; release is always a separate session.
- User test runs once; do not rerun or retry it; start the server for it under the `toy-physics-serve` lock with captured PID and leave it running until the run ends.
