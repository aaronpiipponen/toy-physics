# Orchestrator handoff

## Next action

Await the user's acceptance of the closing survey note `findings/2026-12-21-closing-survey.md`. On acceptance: mark SV `done`; start one `user-story-writer` for UT (suite under `user-stories/`), wait for its completion, mark UT `done` in full-plan.md, send one closing message, and stop before release (never run `/user-test` or start release).

## Current state

Branch `plan-c` head `0309d17`, clean worktree. C1, C2r..C2r6, C2, C3, C4 done. SV `planned` pending user acceptance of the survey note; survey remediation C4 done and verified (fast gate + browser load at 0309d17 desktop/phone, zero console errors). UT and REL `ready`. Survey area and cross-check returns plus final note in `findings/`. Plan-record cleanups D1/D2/D3 done. Out-of-scope/user-review list recorded in the survey note.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase; if it fails in any way, continue without it and never ask for a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it.
- Load the `cleanup` skill when the closing survey stage starts.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- See `findings/2026-12-21-closing-survey.md` out-of-scope/user-review list (starting-tree findings, polish layout items, plan-d D3r4 viewport-height merge item, check-union palette `#3a3c5a`, coverage nits, LOCAL/project.md stale).
