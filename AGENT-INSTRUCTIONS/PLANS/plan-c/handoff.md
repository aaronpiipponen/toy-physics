# Orchestrator handoff

## Next action

Spawn a fresh phase-advancer `DETAIL ACTIVE` for remediation phase C4 (`phases/C4-closing-survey-remediation.md`) using the saved survey findings; then implement C4, review-and-advance it, run the final browser load for the survey, write the dated survey note in `findings/`, and report survey results to me for acceptance before UT.

## Current state

Branch `plan-c` head `847b0f2`; C1, C2r..C2r6, C2, C3 done. Closing survey SV ran with four area ops-scouts and one cross-check scout; returns saved in `AGENT-INSTRUCTIONS/PLANS/plan-c/findings/sv-2026-12-21-area-{a,b,c,d}-*.md` and `sv-2026-12-21-cross-check.md`, plus `sv-2026-12-21-cross-check.md`. Orchestrator plan-record cleanups done: stale duplicate `phases/C1-canvas-presentation-and-drag-interaction.md` removed; `**Status:** done.` added to done C1/C2r/C2r2 files; `full-plan.md` bodyOutline wording made branch-aware. Table: SV `planned`, new remediation row C4 `active`, UT/REL `ready`. C4 scope: fix trail of erased item lingering while paused (prune stale trail ids in draw path/frame without recording duplicates; `pruneTrails` in js/trails.js used by recordTrails and frame; headless assertion block, 0 test functions), docs/interaction.md accuracy (24 world units/default zoom reach wording, Drag/Erase/G/E rows, Reset in touch, "from zoom 0.5 to 4"), js/interaction.js JSDoc world-units wording. No plan/phase ids in permanent files; no new test functions. Remaining out-of-scope items are listed in survey/cross-check notes.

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
- plan-d done D3r4 file passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; release merge pass.
- Stats toggle hidden-readout reflow moves the Stats button (polish/release layout).
- `check.mjs` merged palette/check union should include E6 floor band `#3a3c5a`; plan-d/keyboard non-string-case/24px boundary coverage nits; onReset accumulator zeroing at merge; Math.max(1) guard vs literal wording; aria-pressed visual styling and other docs pages belong to polish/other plans; LOCAL/project.md stale.
