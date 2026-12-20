# Orchestrator handoff

## Next action

Await the `/user-test` run and its merged report at `user-stories/report.md`. When the approved report is handed over: add one remediation phase for each approved non-interactive problem (UI-interactive problems belong to the user's separate shadow session, never started here), run those remediation phases, then mark UT done; if the report has no problems or fails, continue without it and never ask for a retry. Stop before REL (the user starts the release in a separate session).

## Current state

Branch `plan-c` head `0309d17`, clean worktree. C1, C2r..C2r6, C2, C3, C4, SV done. UT marked done; REL `ready`. User-story suite written under `user-stories/` (15 stories, A.md/B.md each, 5 epics). User-test server running from the plan-c worktree on port 8912 with captured PID 245656 (`/tmp/opencode/plan-c-user-test-server.pid`, log `/tmp/opencode/plan-c-user-test-serve.log`); this session holds `toy-physics-serve` until the user test finishes, then stop only PID 245656, confirm port closed and release the lock. Survey note and returns in `findings/`; plan-record cleanups done; docs-pass `None.`.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md, and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase for approved non-interactive problems; if it fails in any way, continue without it and never ask for or wait on a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it.
- Load the `cleanup` skill when the closing survey stage starts.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- See `findings/2026-12-21-closing-survey.md` out-of-scope/user-review list (starting-tree findings, polish layout items, plan-d D3r4 viewport-height merge item, check-union palette `#3a3c5a`, coverage nits, LOCAL/project.md stale).
