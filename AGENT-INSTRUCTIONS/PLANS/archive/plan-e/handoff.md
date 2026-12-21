# Orchestrator handoff

## Next action

Release is the next milestone. All implementation and cleanup rows are done; the user starts `/release` as a separate session. The orchestrator never starts, runs or archives the release.

## Current state

E1, E2, E4, E5, E3, SV, UT and E6 are done. Plan worktree branch `plan-e` clean at HEAD `d269778`; all gates green; port 8911 clear and no lock held. All phase files are compressed under `phases/done/`; `findings/closing-survey-2026-12-21.md` and `findings/tester-viewport-gap-2026-12-21.md` recorded. `docs-pass.md` has two release documentation items (`docs/requirements.md` line 5 absence list, line 84 semicolons) plus the E6 carry-over that requirements item 38 names Tools and Camera sections while empty named groups are hidden by selector until other plans add controls. Out-of-scope for final merge/plan-c: missing devicePixelRatio (req 41); workspace-owned `project.md` stale map.

## Learned rules

- Never use the question tool in this run; autonomous mode records decisions in `autonomous-decisions.md`.
- Out-of-scope pre-existing findings are carried, not pulled into an in-scope phase.
- Never run `/user-test` or the release; stop at those user milestones.
- The `base_url` server for `/user-test` is started from the plan worktree by the orchestrator with its own PID captured while holding the `toy-physics-serve` lock, and stays running until stopped by that PID after the test.
- User-test report problems are all treated as real; one remediation phase covers them; the user test is closed and never retried.
