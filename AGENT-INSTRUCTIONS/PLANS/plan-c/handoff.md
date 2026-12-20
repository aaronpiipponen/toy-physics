# Orchestrator handoff

## Next action

Spawn REVIEW AND ADVANCE for C4; then write the dated closing survey note in `findings/` (using the four area returns, cross-check, C4 remediation result, plan-record cleanups, and the final browser load evidence at head), update handoff, and report survey results to the user for acceptance. After the user accepts the survey, mark SV done, start the `user-story-writer` for UT, mark UT done and send one closing message, then stop before release.

## Current state

Branch `plan-c` head `0309d17` (C4 implemented). C1, C2r..C2r6, C2, C3, C4 done/implemented. SV `planned`; UT and REL `ready`. Survey area/cross-check returns in `findings/sv-2026-12-21-*.md`. Plan-record cleanups D1/D2/D3 done. C4 browser-load gate passed at 0309d17 desktop 1280x800 and phone 360x640 with zero console errors; paused Erase removed the erased trail immediately; screenshots in `/tmp/opencode/plan-c-c4-*.png`. C4 implementer noted minor outside-scope comment drift in `js/events.js:6-7` and `js/world.js:24-25` mentioning replay/saved-scenario behavior absent on branch (inherited starting-tree comments; note in survey out-of-scope list).

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase; if it fails in any way, continue without it and never ask for a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it.
- Load the `cleanup` skill when the closing survey stage starts.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- `js/events.js:6-7` and `js/world.js:24-25` inherited comments mention replay/saved-scenario behavior absent on branch.
- plan-d done D3r4 file passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; release merge pass.
- Stats toggle hidden-readout reflow moves the Stats button (polish/release layout).
- `check.mjs` merged palette/check union should include E6 floor band `#3a3c5a`; plan-d/keyboard non-string-case/24px boundary coverage nits; onReset accumulator zeroing at merge; Math.max(1) guard vs literal wording; aria-pressed visual styling and other docs pages belong to polish/other plans; LOCAL/project.md stale.
