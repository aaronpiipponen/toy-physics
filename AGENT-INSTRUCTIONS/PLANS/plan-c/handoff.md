# Orchestrator handoff

## Next action

Run the closing survey SV: parallel area scouts, cross-check scout, write the dated survey note, run the final browser load and report survey results to the user for acceptance; then UT milestone, then stop before release.

## Current state

C1, C2r, C2r2, C2r3, C2r4, C2r5, C2r6, C2 done; C3 implemented at head `847b0f2` (base `3c4159d`) with green receipt and browser evidence. C3 row already flipped done and phase compressed by implementer. Next row SV ready; UT ready; REL ready. No open hold. Implementer note: hiding readout via `.readout[hidden] { display: none; }` moves the Stats button during toggle because `.hud` wraps and `.readout` is `display: contents`, assigned to polish/release layout; outside-scope finding on `style.css:20-31`.

## Learned rules

- Never use the question tool or web tools in this run; at a user milestone (UT or release), report ready and stop.
- The plan includes a user test (`UT`): when the rows before UT are done and the story suite is ready, start the user-story writer, wait for its completion, mark UT done in full-plan.md and send one closing message; never run `/user-test` or ask the user to run it. If the user-test report lists problems, add one remediation phase; if it fails in any way, continue without it and never ask for a retry.
- Take the `toy-physics-serve` lock before starting `serve.py` and stop only the server PID you started. If another holder's listener still answers after release, never kill it.
- Load the `cleanup` skill when the closing survey stage starts.
- Cross-branch integration lands at the release merge, not in plan-c's branch phases.
- Never start a release or shadow session; stop at the UT milestone and later the release milestone.

## Out-of-scope findings noted for later

- `js/events.js` `recordEvent` appends before `applyEvent`, so rejected events stay logged (starting-tree behavior, recorded in `autonomous-decisions.md`).
- `js/bodies.js` `stepFallingBodies` ignores `sleeping` (belongs to rigid-body plan item 25).
- `js/world.js` `createOpeningState` literal positions vs seeded-scene comment (item 12).
- Stale `phases/C1-canvas-presentation-and-drag-interaction.md` duplicate beside `phases/done/C1-...`.
- plan-d done D3r4 file passes full viewport.height without C2r5's FLOOR_BAND_HEIGHT reduction; outside plan-c scope, noted for plan-d/release merge pass.
- Stats toggle hidden-readout reflow moves the Stats button (desktop dx 632.44/dy -41, phone dy -67) because `.hud` flex-wrap + `.readout { display: contents; }`; panel layout belongs to polish/release.
