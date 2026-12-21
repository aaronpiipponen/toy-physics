# Orchestrator handoff

## Next action

E6's `REVIEW AND ADVANCE` advancer is running. On its completion, the next row is REL (release) — a user milestone the orchestrator never starts: report the user-test remediation outcome and stop for the user to run `/release`.

## Current state

E1, E2, E4, E5, E3, SV and UT are done. E6 is implemented at commit `d269778` (base `3734929`); receipt: fast gate green, browser load gate at 960x540 and 390x844 green with screenshots in `/tmp/opencode/e6/`, review 1 no real finding, 0 new test functions. P1 findings note at `findings/tester-viewport-gap-2026-12-21.md`; `js/world.js`, `js/main.js`, `js/render.js`, `style.css`, `README.md`, `check.mjs` changed.

## Learned rules

- Never use the question tool in this run; autonomous mode records decisions in `autonomous-decisions.md`.
- Out-of-scope pre-existing findings are carried, not pulled into an in-scope phase.
- Never run `/user-test` or the release; stop at those user milestones.
- The `base_url` server for `/user-test` is started from the plan worktree by the orchestrator with its own PID captured while holding the `toy-physics-serve` lock, and stays running until stopped by that PID after the test.
- User-test report problems are all treated as real; one remediation phase covers them; the user test is closed and never retried.
