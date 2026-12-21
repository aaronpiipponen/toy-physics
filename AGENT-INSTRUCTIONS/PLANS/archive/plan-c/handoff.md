# Orchestrator handoff

## Next action

Wait for the user to start the release as a separate session. The plan is ready for release: all rows before `REL` are done. Never start the release from this session.

## Current state

- C1, C2, C3, SV, P4, UT and P5 are all `done` and compressed under `phases/done/`; `REL` is `ready` and is never detailed.
- Tested head `4bb288c` on branch `plan-c`, clean worktree. `node check.mjs` prints `ok`; fast gate and browser acceptance passed at desktop 1280x720 and phone 390x844 with zero console/page errors; server stopped and port 8911 confirmed free; no resource locks held.
- P5 fixed all five user-test problems P1-P5 (stable readout/layout, Add body button adds at view center with pointer placement preserved, 24 px floor margin, wind/lighter damping with corner-anchored opening cloth and rolling circles, cloth initial sway); docs `docs/interaction.md` and `docs/requirements.md` item 32 match built behavior.
- Closing survey note: `findings/closing-survey-2026-12-21.md`; survey accepted by the user and P4 remediation done.
- User test report: `user-stories/report.md`; run once, closed, not retried; all problems treated real and non-interactive and fixed in P5. No shadow session started.
- `docs-pass.md` is `None.`; `autonomous-decisions.md` records the serial-run shared-file authorizations.

## Learned rules

- Serial toy run: no coordinator exists; authorized edits to shared `js/app.js` and `index.html` proceed under the phase document (recorded in `autonomous-decisions.md`).
- Phase documents consumed by children must not point at `autonomous-decisions.md`; state the settled authorization directly instead.
- Visible pressed-state styling is out of plan-c scope; it belongs to the polish plan.
- Closing survey method (binding): one read-only ops-scout per area in parallel, then one cross-check ops-scout over all findings, then the orchestrator writes the dated survey note from the saved returns.
- Survey and user-test remediation rows are normal advancer/implementer phases using the next free normal phase id, placed directly after their gate; `SV` and `UT` become done only after acceptance/remediation (the user marked UT done here despite P5).
- Report ready and stop at acceptance milestones (survey approval, user test, release); the driver answers acceptance asks; release is always a separate session and is never started by the orchestrator.
- User test runs once; do not rerun or retry it; start the server for it under the `toy-physics-serve` lock with captured PID and leave it running until the run ends.
