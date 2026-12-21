# Orchestrator handoff

## Next action

User test suite: `user-story-writer` is running for the UT row of plan-c, writing the suite under `AGENT-INSTRUCTIONS/PLANS/plan-c/user-stories/`. Wait for its completion message; then tell the user the suite is ready. The UT row stays `ready` (not done) until the user's `/user-test` run is complete and its report approved or its remediation done.

## Current state

- The user accepted the closing survey and P4 remediation; SV is marked `done`.
- C1, C2, C3, P4 and SV are done; UT is `ready`; REL is `ready`. Rows before UT are done.
- Tested head `8fd0f58`, clean worktree on `plan-c`. `docs-pass.md` None.
- User will run `/user-test` once rows before it are done and the story suite is ready; never run `/user-test` or the release.
- User test runs once: if its report lists problems, add one remediation phase for them and continue; if it fails in any way, continue without it; never ask for or wait on a retry.

## Learned rules

- Serial toy run: no coordinator exists; authorized edits to shared `js/app.js` and `index.html` proceed under the phase document (recorded in `autonomous-decisions.md`).
- Phase documents consumed by children must not point at `autonomous-decisions.md`; state the settled authorization directly instead.
- Visible pressed-state styling is out of plan-c scope; it belongs to the polish plan.
- Closing survey method (binding): one read-only ops-scout per area in parallel, then one cross-check ops-scout over all findings, then the orchestrator writes the dated survey note from the saved returns.
- Survey remediation rows are normal advancer/implementer phases using the next free normal phase id (P4 here), placed directly after SV with SV back to planned; `SV` becomes done only after the user accepts the survey and remediation is done.
- Report ready and stop at acceptance milestones (survey approval, user test, release); the driver answers acceptance asks; release is always a separate session.
