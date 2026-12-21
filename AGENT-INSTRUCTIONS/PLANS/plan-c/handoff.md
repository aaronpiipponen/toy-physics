# Orchestrator handoff

## Next action

Wait for the user's `/user-test` run and its result. The story suite is complete under `AGENT-INSTRUCTIONS/PLANS/plan-c/user-stories/` (3 epics, 9 stories with A and B variants); UT row remains `ready` until the merged report is approved or its remediation is done.

## Current state

- User accepted the closing survey and P4 remediation; SV is `done`.
- C1, C2, C3, P4 and SV are done; UT is `ready`; REL is `ready`. Rows before UT are done.
- User-story-writer completed the suite under `AGENT-INSTRUCTIONS/PLANS/plan-c/user-stories/` with epics `use-the-tools`, `change-the-view`, `control-playback` and 9 stories: drag-a-body, add-and-erase-a-body, add-cloth-and-erase-a-particle, use-the-keyboard-tools, show-and-hide-trails, show-and-hide-collision-shapes, hide-and-show-the-stats-readout, pan-and-zoom-the-view, read-moving-counters. The writer wrote only inside the user-stories folder.
- Tested head `8fd0f58`, clean worktree on `plan-c`. `docs-pass.md` None.
- User test runs once: do not run `/user-test` or ask the user to run it. If its report lists problems, add one remediation phase for them and continue; if it fails in any way, continue without it; never ask for or wait on a retry. When the report is approved and any remediation done, mark UT done and send one closing message.
- Release is always a separate session started by the user; never start it.

## Learned rules

- Serial toy run: no coordinator exists; authorized edits to shared `js/app.js` and `index.html` proceed under the phase document (recorded in `autonomous-decisions.md`).
- Phase documents consumed by children must not point at `autonomous-decisions.md`; state the settled authorization directly instead.
- Visible pressed-state styling is out of plan-c scope; it belongs to the polish plan.
- Closing survey method (binding): one read-only ops-scout per area in parallel, then one cross-check ops-scout over all findings, then the orchestrator writes the dated survey note from the saved returns.
- Survey remediation rows are normal advancer/implementer phases using the next free normal phase id (P4 here), placed directly after SV with SV back to planned; `SV` becomes done only after the user accepts the survey and remediation is done.
- Report ready and stop at acceptance milestones (survey approval, user test, release); the driver answers acceptance asks; release is always a separate session.
